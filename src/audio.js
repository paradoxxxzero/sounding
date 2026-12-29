// WebAudio layer: playback, FFT analysis, band energies, beat detection.

// Tempo estimation: inter-onset intervals are folded by octaves into the
// felt-beat range (80–200 BPM), histogrammed, and the dominant period wins.
const IOI_LO = 0.30;
const IOI_HI = 0.75;
const IOI_BIN = 0.015;
const IOI_BINS = Math.round((IOI_HI - IOI_LO) / IOI_BIN);
const GRID_CONF = 0.35;  // min histogram-peak confidence to run the grid
const SNAP_TOL = 0.10;   // max onset-to-grid distance that snaps the phase
// Period refinement: average the actual (folded) IOI values within this
// window of the histogram peak. Real values beat bin centers — the peak bin
// plus parabolic interpolation is biased 2–3% by quantization + onset jitter,
// which is what left the BPM readout off.
const IOI_WINDOW = 0.05;

// Section detection: a fast energy EMA (eShort) vs a slow baseline (eSlow).
// A drop is a *sudden* jump — detected as a fast rise in the gap (gapRate
// spiking above DROP_RATE). Detecting the rise rate is more robust than a
// level-crossing edge, which only fires if the gap dips below the threshold
// first (a dip-then-spike pattern that isn't guaranteed). Builds and
// breakdowns are *gradual* gaps. The slow EMA needs ~10 s to establish a
// baseline, hence the warm-up gate: track start would otherwise fake a drop
// as eShort races ahead of a cold eSlow.
const SEC_TAU_SHORT = 1.5;   // fast energy EMA time constant (s)
const SEC_TAU_SLOW = 12;     // slow baseline EMA time constant (s)
const SEC_WARMUP = 8;        // s of playback before sections are trusted
// (covers the start transient: eShort races ahead of a cold eSlow, then the
//  gap decays as eSlow converges — the slow rate crosses zero around t≈6.5,
//  so detection must start after that or it catches a false build blip)
const DROP_RATE = 0.02;      // gap rise rate (gap/s) marking a sudden drop
const BUILD_GAP = 0.045;     // sustained moderate gap = build-up
const BREAK_GAP = -0.06;     // negative gap = breakdown
const DROP_FLOOR = 0.07;     // min absolute energy to call a drop/build
const DROP_REFRACTORY = 4;   // s between drop triggers
const DROP_HOLD = 3;         // s the 'drop' section persists after the impact
const DROP_DECAY = 0.9;      // drop impact envelope decay time constant (s)

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.buffer = null;
    this.source = null;
    this.playing = false;
    this.loop = false;
    this.offset = 0;        // playback position when paused
    this.startedAt = 0;     // ctx.currentTime corresponding to offset 0 of current play
    this.volume = 0.8;

    this.fftSize = 2048;
    this.freqData = null;
    this.timeData = null;

    // smoothed feature state
    this.bass = 0;
    this.mid = 0;
    this.treble = 0;
    this.level = 0;
    this.spectrumFade = 0;  // bars sink when paused
    this.spectrum = new Uint8Array(this.fftSize / 2);
    this.rawRender = new Uint8Array(this.fftSize / 2);
    this._now = 0;

    // beat detection state
    this.sensitivityK = 2.2;    // std-dev multiplier for the adaptive threshold; null = off
    this.beatStrength = 0;      // strength of the last beat (0..1)
    this.beatAge = 10;          // seconds since last beat (large = no recent beat)
    this.beatCount = 0;
    this.lastBeatAt = -10;
    this.fluxHist = [];
    this.prevSpectrum = new Uint8Array(this.fftSize / 2);
    this.rawSpectrum = new Uint8Array(this.fftSize / 2);
    this.fluxWeights = null;  // per-log-bin low-pass weighting (kick-focused flux)

    // tempo / grid state
    this.onsetTimes = [];      // engine times of recent onsets (tempo estimation)
    this.beatTimes = [];       // engine times of recent beat firings (debug/analysis)
    this.ioiHist = new Float32Array(IOI_BINS);
    this._ioiSmooth = new Float32Array(IOI_BINS);
    this._foldedIOIs = [];     // folded inter-onset intervals (period refinement)
    this.tempo = null;         // estimated beat period (seconds)
    this.tempoConf = 0;        // 0..1 histogram-peak confidence
    this.gridNext = null;      // predicted time of the next grid beat

    // section / drop detection state
    this.eShort = 0;           // fast energy EMA
    this.eSlow = 0;            // slow baseline EMA
    this.prevGap = 0;          // previous fast−slow gap (for the rate estimate)
    this.gapRate = 0;          // fast d(gap)/dt — drop trigger (sudden rise)
    this.gapRateSlow = 0;      // slow d(gap)/dt — build gate (sustained trend)
    this.sectionTime = 0;      // s of playback since last reset (warm-up gate)
    this.dropEnv = 0;          // decaying drop-impact envelope (0..1)
    this.dropHold = 0;         // s remaining of the 'drop' section hold
    this.buildTension = 0;     // rising tension during build-ups (0..1)
    this.calm = 0;             // breakdown calm (0..1)
    this.lastDropAt = -10;
    this.section = 'groove';   // groove | build | drop | breakdown

    // system audio (loopback capture) state
    this.systemActive = false;
    this.systemStream = null;
    this.systemSource = null;

    // microphone capture state
    this.micActive = false;
    this.micStream = null;
    this.micSource = null;
  }

  ensureContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.gain = this.ctx.createGain();
      this.gain.gain.value = this.volume;
      // Silent analysis tap: analyser -> mute(0) -> destination. Keeping the
      // analyser in a chain that reaches destination ensures its inputs (file
      // gain and/or the system stream) keep being processed, inaudibly.
      this.mute = this.ctx.createGain();
      this.mute.gain.value = 0;
      this.mute.connect(this.ctx.destination);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = this.fftSize;
      this.analyser.smoothingTimeConstant = 0.78;
      // Full-scale headroom instead of the default -100..-30 dBFS window:
      // electronic bass routinely exceeds -30 dB and clipped to 255, pinning
      // the bottom bars at max length (a solid, dynamics-free skirt). Mapping
      // up to 0 dBFS keeps the bass bars responsive. Render analyser only —
      // the detection analyser keeps its tuned range.
      this.analyser.minDecibels = -100;
      this.analyser.maxDecibels = 0;
      this.analyser.connect(this.mute);
      // Second, lightly smoothed analyser dedicated to onset detection: sharp
      // spectral flux needs fast magnitude changes the render analyser smears.
      this.analyserFast = this.ctx.createAnalyser();
      this.analyserFast.fftSize = this.fftSize;
      this.analyserFast.smoothingTimeConstant = 0.25;
      this.analyserFast.connect(this.mute);
      // audible file path + analysis taps
      this.gain.connect(this.ctx.destination);
      this.gain.connect(this.analyser);
      this.gain.connect(this.analyserFast);
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.freqDataFast = new Uint8Array(this.analyserFast.frequencyBinCount);
      this.timeData = new Uint8Array(this.fftSize);
      this.computeFluxWeights();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  // Per-bin weights for spectral flux: full weight on kick/bass fundamentals,
  // suppressed treble so hi-hat chatter doesn't register as beats.
  computeFluxWeights() {
    const N = this.fftSize / 2;
    const fMin = 30;
    const fMax = Math.min(16000, this.ctx.sampleRate * 0.45);
    const ratio = fMax / fMin;
    this.fluxWeights = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const fc = fMin * Math.pow(ratio, (i + 0.5) / N);
      this.fluxWeights[i] = 1 / (1 + Math.pow(fc / 550, 2));
    }
  }

  async loadArrayBuffer(ab) {
    this.ensureContext();
    this.stopSource();
    this.buffer = await this.ctx.decodeAudioData(ab);
    this.offset = 0;
    this.resetBeatState();
    this.play();
  }

  play() {
    if (!this.buffer) return;
    this.ensureContext();
    this.stopSource();
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer;
    src.loop = this.loop;
    src.connect(this.gain);
    src.onended = () => {
      if (this.source === src && !this.loop) {
        this.playing = false;
        this.offset = 0;
        this.source = null;
      }
    };
    const off = Math.min(this.offset, this.buffer.duration);
    src.start(0, off);
    this.source = src;
    this.startedAt = this.ctx.currentTime - off;
    this.playing = true;
  }

  pause() {
    if (!this.playing) return;
    this.offset = this.currentTime;
    this.stopSource();
    this.playing = false;
  }

  stopSource() {
    if (this.source) {
      this.source.onended = null;
      try { this.source.stop(); } catch { /* already stopped */ }
      this.source.disconnect();
      this.source = null;
    }
  }

  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }

  seek(t) {
    if (!this.buffer) return;
    this.resetBeatState();
    t = Math.max(0, Math.min(t, this.buffer.duration - 0.01));
    if (this.playing) {
      this.offset = t;
      this.play();
    } else {
      this.offset = t;
    }
  }

  setVolume(v) {
    this.volume = v;
    if (this.gain) this.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
  }

  setLoop(b) {
    this.loop = b;
    if (this.source) this.source.loop = b;
  }

  setSensitivity(k) {
    this.sensitivityK = k;
  }

  resetBeatState() {
    this.onsetTimes.length = 0;
    this.beatTimes.length = 0;
    this.ioiHist.fill(0);
    this.tempo = null;
    this.tempoConf = 0;
    this.gridNext = null;
    // section state
    this.eShort = 0;
    this.eSlow = 0;
    this.prevGap = 0;
    this.gapRate = 0;
    this.gapRateSlow = 0;
    this.sectionTime = 0;
    this.dropEnv = 0;
    this.dropHold = 0;
    this.buildTension = 0;
    this.calm = 0;
    this.lastDropAt = -10;
    this.section = 'groove';
  }

  // Estimate the beat period from recent onsets and maintain the beat grid.
  // Inter-onset intervals are folded by octaves into [IOI_LO, IOI_HI) so
  // eighth notes and half notes land in the same bucket as the felt quarter;
  // the smoothed histogram peak localizes the dominant region, then the
  // period is refined by averaging the actual IOI values near that peak.
  // The grid re-anchors on tempo changes and dies when confidence drops or
  // onsets go stale (breakdowns).
  updateTempo() {
    const t = this.onsetTimes;
    this.tempoConf = 0;
    if (t.length < 6) { this.gridNext = null; return; }

    const hist = this.ioiHist;
    hist.fill(0);
    const folded = this._foldedIOIs;
    folded.length = 0;
    let pairs = 0;
    for (let i = 1; i < t.length; i++) {
      let d = t[i] - t[i - 1];
      while (d > IOI_HI) d /= 2;
      while (d < IOI_LO) d *= 2;
      const b = Math.floor((d - IOI_LO) / IOI_BIN);
      if (b >= 0 && b < IOI_BINS) { hist[b]++; pairs++; folded.push(d); }
    }
    if (pairs < 5) { this.gridNext = null; return; }

    // [1,2,3,2,1] smoothing; peak bin = dominant inter-onset interval
    const sm = this._ioiSmooth;
    let best = 0, bestVal = -1;
    for (let b = 0; b < IOI_BINS; b++) {
      const h = (i) => (i < 0 || i >= IOI_BINS) ? 0 : hist[i];
      sm[b] = h(b - 2) + 2 * h(b - 1) + 3 * h(b) + 2 * h(b + 1) + h(b + 2);
      if (sm[b] > bestVal) { bestVal = sm[b]; best = b; }
    }
    // normalized so a perfectly periodic onset stream scores 1.0
    this.tempoConf = bestVal / (3 * pairs);
    if (this.tempoConf < GRID_CONF) { this.gridNext = null; return; }

    // Refine the period: average the actual IOI values near the peak bin.
    // The histogram only localizes the dominant region; averaging real values
    // cancels onset jitter and avoids the bin-quantization bias (±IOI_BIN/2).
    const peakCenter = IOI_LO + (best + 0.5) * IOI_BIN;
    let sum = 0, count = 0;
    for (const d of folded) {
      if (Math.abs(d - peakCenter) <= IOI_WINDOW) { sum += d; count++; }
    }
    const period = count >= 3 ? sum / count : peakCenter;

    const changed = this.tempo === null || Math.abs(period - this.tempo) / this.tempo > 0.12;
    if (changed) this.tempo = period;
    if (changed || this.gridNext === null) {
      this.gridNext = t[t.length - 1] + this.tempo;
    }
  }

  // --- system audio (loopback capture) ---

  // Find the loopback device created by tools/system_audio.sh. Device labels
  // are only exposed after mic permission is granted, so if labels are empty
  // we request permission with a throwaway capture first.
  async findSystemDevice() {
    const find = (devices) =>
      devices.find((d) => d.kind === 'audioinput' && /loopback/i.test(d.label));
    let devices = await navigator.mediaDevices.enumerateDevices();
    let loopback = find(devices);
    if (!loopback && devices.some((d) => d.kind === 'audioinput' && d.label === '')) {
      try {
        const tmp = await navigator.mediaDevices.getUserMedia({ audio: true });
        tmp.getTracks().forEach((t) => t.stop());
      } catch {
        return null; // user denied permission
      }
      devices = await navigator.mediaDevices.enumerateDevices();
      loopback = find(devices);
    }
    return loopback || null;
  }

  async startSystemAudio(deviceId) {
    this.ensureContext();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });
    this.systemStream = stream;
    this.systemSource = this.ctx.createMediaStreamSource(stream);
    this.systemSource.connect(this.analyser);
    this.systemSource.connect(this.analyserFast);
    this.systemActive = true;
    return stream;
  }

  stopSystemAudio() {
    if (this.systemSource) {
      this.systemSource.disconnect();
      this.systemSource = null;
    }
    if (this.systemStream) {
      this.systemStream.getTracks().forEach((t) => t.stop());
      this.systemStream = null;
    }
    this.systemActive = false;
  }

  // --- microphone capture ---

  async startMic() {
    this.ensureContext();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });
    this.micStream = stream;
    this.micSource = this.ctx.createMediaStreamSource(stream);
    this.micSource.connect(this.analyser);
    this.micSource.connect(this.analyserFast);
    this.micActive = true;
    return stream;
  }

  stopMic() {
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    this.micActive = false;
  }

  get currentTime() {
    if (!this.ctx) return 0;
    return this.playing ? this.ctx.currentTime - this.startedAt : this.offset;
  }

  get duration() {
    return this.buffer ? this.buffer.duration : 0;
  }

  bandAvg(src, loHz, hiHz, binHz) {
    const lo = Math.max(1, Math.floor(loHz / binHz));
    const hi = Math.min(src.length - 1, Math.ceil(hiHz / binHz));
    let sum = 0;
    for (let i = lo; i <= hi; i++) sum += src[i];
    return sum / ((hi - lo + 1) * 255);
  }

  // Resample linear FFT bins onto a log-frequency axis (30 Hz .. ~16 kHz) so
  // the visualizer spreads energy by perceived pitch instead of clustering
  // everything in the first few percent of the texture. Writes raw magnitudes
  // (no fade) into dst; callers apply the fade or use it for onset detection.
  resampleLog(src, dst) {
    const N = dst.length;
    const binHz = this.ctx.sampleRate / this.fftSize;
    const fMin = 30;
    const fMax = Math.min(16000, this.ctx.sampleRate * 0.45);
    const ratio = fMax / fMin;
    const bins = src.length;
    for (let i = 0; i < N; i++) {
      const f0 = fMin * Math.pow(ratio, i / N);
      const f1 = fMin * Math.pow(ratio, (i + 1) / N);
      let b0 = Math.max(0, Math.min(bins - 1, Math.floor(f0 / binHz)));
      let b1 = Math.max(b0 + 1, Math.min(bins, Math.ceil(f1 / binHz)));
      let sum = 0;
      for (let b = b0; b < b1; b++) sum += src[b];
      dst[i] = sum / (b1 - b0);
    }
  }

  // Called once per animation frame. Returns the feature object for the renderer.
  update(dt) {
    this._now += dt;
    const now = this._now;

    if (this.analyser && (this.playing || this.systemActive || this.micActive)) {
      this.analyser.getByteFrequencyData(this.freqData);
      this.analyser.getByteTimeDomainData(this.timeData);

      const binHz = this.ctx.sampleRate / this.fftSize;
      const bassRaw = this.bandAvg(this.freqData, 20, 250, binHz);
      const midRaw = this.bandAvg(this.freqData, 250, 2000, binHz);
      const trebRaw = this.bandAvg(this.freqData, 2000, 10000, binHz);

      let sum = 0;
      for (let i = 0; i < this.timeData.length; i++) {
        const v = (this.timeData[i] - 128) / 128;
        sum += v * v;
      }
      const levelRaw = Math.min(1, Math.sqrt(sum / this.timeData.length) * 1.4);

      const k = 1 - Math.exp(-dt * 14);
      this.bass += (bassRaw - this.bass) * k;
      this.mid += (midRaw - this.mid) * k;
      this.treble += (trebRaw - this.treble) * k;
      this.level += (levelRaw - this.level) * (1 - Math.exp(-dt * 8));

      // spectrum with fade-in/out, log-frequency resampled (render analyser)
      this.spectrumFade += (1 - this.spectrumFade) * (1 - Math.exp(-dt * 6));
      this.resampleLog(this.freqData, this.rawRender);
      for (let i = 0; i < this.spectrum.length; i++) {
        this.spectrum[i] = this.rawRender[i] * this.spectrumFade;
      }

      // ---- beat detection (fast analyser: sharp onsets) ----
      this.analyserFast.getByteFrequencyData(this.freqDataFast);
      this.resampleLog(this.freqDataFast, this.rawSpectrum);

      // spectral flux: low-pass-weighted positive magnitude change on the log
      // axis (kick-focused; hi-hat chatter is suppressed by the weights)
      let flux = 0;
      for (let i = 0; i < this.rawSpectrum.length; i++) {
        const d = this.rawSpectrum[i] - this.prevSpectrum[i];
        if (d > 0) flux += this.fluxWeights[i] * d;
      }
      flux /= this.rawSpectrum.length * 255;
      this.prevSpectrum.set(this.rawSpectrum);

      this.fluxHist.push(flux);
      if (this.fluxHist.length > 90) this.fluxHist.shift();

      if (this.sensitivityK !== null && now - this.lastBeatAt > 0.30) {
        // Robust adaptive threshold: median + K·robust-std over ~1.5 s of
        // history. Median/MAD resist contamination by the beat spikes
        // themselves — mean+std gets pulled up by past kicks and then misses
        // the next ones. The 0.30 s refractory also gates out eighth-note
        // intervals (~0.23 s at 128 BPM), biasing toward the quarter grid.
        const fLen = this.fluxHist.length;
        const sorted = Array.from(this.fluxHist).sort((a, b) => a - b);
        const fMed = sorted[fLen >> 1];
        const devs = Array.from(this.fluxHist, (v) => Math.abs(v - fMed)).sort((a, b) => a - b);
        const fSigma = 1.4826 * devs[fLen >> 1] + 0.002;
        const fThresh = fMed + this.sensitivityK * fSigma + 0.003;

        // Flux-only detection: the log-resampled spectrum spreads each low FFT
        // bin across many log bins, so even pure sub kicks produce strong flux.
        // A separate bass-energy trigger was removed — on bass-driven tracks it
        // fired on bass-note attacks between the kicks (off-grid noise).
        const fluxHit = fLen >= 20 && flux > fThresh && flux > 0.01;

        if (fluxHit) {
          this.lastBeatAt = now;
          // strength: how far the onset exceeds the threshold, relative to it
          const fRatio = Math.max(0, (flux - fThresh) / (fThresh + 0.01));
          this.beatStrength = Math.min(1, 0.30 + 0.70 * fRatio);
          this.beatAge = 0;
          this.beatCount++;
          this.beatTimes.push(now);
          if (this.beatTimes.length > 64) this.beatTimes.shift();

          // tempo estimation + grid phase snap
          this.onsetTimes.push(now);
          if (this.onsetTimes.length > 24) this.onsetTimes.shift();
          this.updateTempo();
          if (this.gridNext !== null) {
            const k = Math.round((now - this.gridNext) / this.tempo);
            const g = this.gridNext + k * this.tempo;
            if (Math.abs(now - g) < SNAP_TOL) this.gridNext = g + this.tempo;
          }
        }
      }

      // Grid ghost: a predicted grid beat passed without a detected onset —
      // fire a reduced-strength pulse. Recovers kicks the flux threshold
      // missed. Gated by confidence, a level floor, and the refractory.
      if (this.gridNext !== null && this.tempoConf >= GRID_CONF && this.level > 0.04) {
        if (now - this.gridNext > 2 * this.tempo) {
          this.gridNext = now + this.tempo; // badly stale: resync
        } else if (now >= this.gridNext) {
          if (now - this.lastBeatAt > 0.30) {
            this.lastBeatAt = this.gridNext;
            this.beatStrength = 0.25 + 0.35 * this.tempoConf;
            this.beatAge = 0;
            this.beatCount++;
            this.beatTimes.push(this.gridNext);
            if (this.beatTimes.length > 64) this.beatTimes.shift();
          }
          this.gridNext += this.tempo;
        }
      }

      // stale grid: no onset for a while (breakdown) — drop it
      if (this.gridNext !== null && this.onsetTimes.length &&
          now - this.onsetTimes[this.onsetTimes.length - 1] > 4) {
        this.gridNext = null;
        this.tempoConf = 0;
      }

      // ---- section / drop detection ----
      this.sectionTime += dt;
      this.eShort += (this.level - this.eShort) * (1 - Math.exp(-dt / SEC_TAU_SHORT));
      this.eSlow += (this.level - this.eSlow) * (1 - Math.exp(-dt / SEC_TAU_SLOW));
      const gap = this.eShort - this.eSlow;
      // Two rates of the same d(gap)/dt signal. The fast rate (tau 0.5 s)
      // catches a drop's sudden rise; the slow rate tracks the multi-second
      // trend for the build gate. The slow rate needs a long tau (3.5 s): the
      // sidechain ducking makes d(gap)/dt oscillate at beat rate, and at a
      // short tau that ripple (~±0.009) is big enough to push gapRateSlow over
      // the build gate during a steady groove's transient decay — a false
      // build. At tau 3.5 s the ripple (~±0.005) stays under the decay trend,
      // so only a genuine sustained rise charges the build envelope.
      const rawRate = dt > 0 ? (gap - this.prevGap) / dt : 0;
      this.gapRate += (rawRate - this.gapRate) * (1 - Math.exp(-dt / 0.5));
      this.gapRateSlow += (rawRate - this.gapRateSlow) * (1 - Math.exp(-dt / 3.5));
      this.prevGap = gap;
      this.dropEnv *= Math.exp(-dt / DROP_DECAY);
      if (this.dropHold > 0) this.dropHold -= dt;

      if (this.sectionTime > SEC_WARMUP) {
        // Drop: a sudden energy jump. Requires real energy (eShort above the
        // floor) so silence/quiet passages can't register as a drop. The rate
        // spike itself lasts ~1 frame, so the impact envelope (dropEnv) carries
        // the visual and the 'drop' section is held for DROP_HOLD seconds.
        if (this.eShort > DROP_FLOOR && this.gapRate > DROP_RATE &&
            now - this.lastDropAt > DROP_REFRACTORY) {
          this.lastDropAt = now;
          this.dropEnv = 1;
          this.dropHold = DROP_HOLD;
          this.buildTension = 0;
          this.calm = 0;
        }

        if (this.dropHold > 0) {
          this.section = 'drop';
        } else if (gap < BREAK_GAP) {
          // Breakdown: energy below the slow baseline. Breakdowns are quiet by
          // definition, so this is keyed on the gap alone — NOT gated by
          // eShort > DROP_FLOOR, which would swallow a deep breakdown (the
          // old gate reverted it to 'groove' and froze `calm` mid-dip).
          this.section = 'breakdown';
          this.calm = Math.min(1, this.calm + dt * 0.3);
          this.buildTension = Math.max(0, this.buildTension - dt * 0.7);
        } else if (this.eShort > DROP_FLOOR) {
          // Build-up tension. The raw condition (gap elevated and rising) is
          // noisy on its own: a steady groove's sidechain blips it on ~30% of
          // the time, and its cold-start transient even holds a ~1-2 s
          // *plateau* (gap steady while eSlow converges) that looks like a weak
          // build. So charge a tension envelope while the condition holds and
          // let it decay otherwise, then gate the section on the envelope —
          // this makes detection duration-selective. Rise 0.4/s vs decay 0.7/s
          // (64% duty break-even): a steady groove net-discharges, and a short
          // transient plateau (~1.5 s) only charges to ~0.3, below the 0.45
          // entry. A real build holds the condition >80% for many seconds and
          // charges to 1.0. Hysteresis (enter 0.45 / stay 0.15) prevents
          // flicker. The rate floor (-0.002) rejects the cold-start transient's
          // slow decay (~-0.004) while passing a real build's rising trend
          // (~+0.002).
          const refractoryOk = now - this.lastDropAt > DROP_REFRACTORY;
          const buildCond = gap > BUILD_GAP && this.gapRateSlow > -0.002 && refractoryOk;
          this.buildTension = buildCond
            ? Math.min(1, this.buildTension + dt * 0.4)
            : Math.max(0, this.buildTension - dt * 0.7);
          if (this.buildTension > (this.section === 'build' ? 0.15 : 0.45)) {
            this.section = 'build';
            this.calm = Math.max(0, this.calm - dt * 0.7);
          } else {
            this.section = 'groove';
            this.calm = Math.max(0, this.calm - dt * 0.7);
          }
        } else {
          // Quiet but not below baseline (quiet intro / lull): groove, and let
          // the tension envelopes decay rather than freezing.
          this.section = 'groove';
          this.buildTension = Math.max(0, this.buildTension - dt * 0.7);
          this.calm = Math.max(0, this.calm - dt * 0.7);
        }
      } else {
        this.section = 'groove';
      }
    } else {
      // idle: everything decays, bars sink
      const decay = Math.exp(-dt * 3);
      this.bass *= decay;
      this.mid *= decay;
      this.treble *= decay;
      this.level *= decay;
      this.spectrumFade *= Math.exp(-dt * 2);
      for (let i = 0; i < this.spectrum.length; i++) {
        this.spectrum[i] *= this.spectrumFade;
      }
      this.fluxHist.length = 0;
      this.prevSpectrum.fill(0);
      this.resetBeatState();
      this.beatStrength *= Math.exp(-dt * 4);
    }

    this.beatAge = Math.min(this.beatAge + dt, 10);

    return {
      spectrum: this.spectrum,
      bass: this.bass,
      mid: this.mid,
      treble: this.treble,
      level: this.level,
      beatStrength: this.beatStrength,
      beatAge: this.beatAge,
      dropEnv: this.dropEnv,
      buildTension: this.buildTension,
      calm: this.calm,
      section: this.section,
    };
  }
}