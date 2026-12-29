// WebAudio layer: playback, FFT analysis, band energies, beat detection.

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
    this.pulse = 0;         // beat envelope
    this.beatAge = 10;      // seconds since last beat (large = no recent beat)
    this.bassHist = [];
    this.lastBeatAt = -10;
    this.spectrumFade = 0;  // bars sink when paused
    this.spectrum = new Uint8Array(this.fftSize / 2);
    this._now = 0;

    // system audio (loopback capture) state
    this.systemActive = false;
    this.systemStream = null;
    this.systemSource = null;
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
      this.analyser.connect(this.mute);
      // audible file path + analysis tap
      this.gain.connect(this.ctx.destination);
      this.gain.connect(this.analyser);
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
      this.timeData = new Uint8Array(this.fftSize);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  async loadArrayBuffer(ab) {
    this.ensureContext();
    this.stopSource();
    this.buffer = await this.ctx.decodeAudioData(ab);
    this.offset = 0;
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

  get currentTime() {
    if (!this.ctx) return 0;
    return this.playing ? this.ctx.currentTime - this.startedAt : this.offset;
  }

  get duration() {
    return this.buffer ? this.buffer.duration : 0;
  }

  bandAvg(loHz, hiHz, binHz) {
    const lo = Math.max(1, Math.floor(loHz / binHz));
    const hi = Math.min(this.freqData.length - 1, Math.ceil(hiHz / binHz));
    let sum = 0;
    for (let i = lo; i <= hi; i++) sum += this.freqData[i];
    return sum / ((hi - lo + 1) * 255);
  }

  // Resample the linear FFT bins onto a log-frequency axis (30 Hz .. ~16 kHz)
  // so the visualizer spreads energy by perceived pitch instead of clustering
  // everything in the first few percent of the texture.
  resampleLog() {
    const N = this.spectrum.length;
    const binHz = this.ctx.sampleRate / this.fftSize;
    const fMin = 30;
    const fMax = Math.min(16000, this.ctx.sampleRate * 0.45);
    const ratio = fMax / fMin;
    const bins = this.freqData.length;
    for (let i = 0; i < N; i++) {
      const f0 = fMin * Math.pow(ratio, i / N);
      const f1 = fMin * Math.pow(ratio, (i + 1) / N);
      let b0 = Math.max(0, Math.min(bins - 1, Math.floor(f0 / binHz)));
      let b1 = Math.max(b0 + 1, Math.min(bins, Math.ceil(f1 / binHz)));
      let sum = 0;
      for (let b = b0; b < b1; b++) sum += this.freqData[b];
      this.spectrum[i] = (sum / (b1 - b0)) * this.spectrumFade;
    }
  }

  // Called once per animation frame. Returns the feature object for the renderer.
  update(dt) {
    this._now += dt;
    const now = this._now;

    if (this.analyser && (this.playing || this.systemActive)) {
      this.analyser.getByteFrequencyData(this.freqData);
      this.analyser.getByteTimeDomainData(this.timeData);

      const binHz = this.ctx.sampleRate / this.fftSize;
      const bassRaw = this.bandAvg(20, 250, binHz);
      const midRaw = this.bandAvg(250, 2000, binHz);
      const trebRaw = this.bandAvg(2000, 10000, binHz);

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

      // spectrum with fade-in/out, log-frequency resampled
      this.spectrumFade += (1 - this.spectrumFade) * (1 - Math.exp(-dt * 6));
      this.resampleLog();

      // beat detection: bass energy spike over its moving average
      this.bassHist.push(bassRaw);
      if (this.bassHist.length > 60) this.bassHist.shift();
      const mean = this.bassHist.reduce((a, b) => a + b, 0) / this.bassHist.length;
      if (bassRaw > mean * 1.35 && bassRaw > 0.10 && now - this.lastBeatAt > 0.24) {
        this.lastBeatAt = now;
        this.pulse = 1;
        this.beatAge = 0;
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
      this.bassHist.length = 0;
    }

    this.pulse *= Math.exp(-dt * 4.5);
    this.beatAge += dt;

    return {
      spectrum: this.spectrum,
      bass: this.bass,
      mid: this.mid,
      treble: this.treble,
      level: this.level,
      pulse: this.pulse,
      beatAge: this.beatAge,
    };
  }
}