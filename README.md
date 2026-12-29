# SOUNDING

A WebGL2 + WebAudio electronic music visualizer. Zero dependencies, no build step.

## Run

Any static file server works (ES modules need `http://`, not `file://`):

```sh
python3 -m http.server 8080
```

Then open <http://localhost:8080>.

## Usage

- Drop an audio file anywhere on the page, or click **file**
- **demo** loads the bundled synthetic test track (`test_track.wav`)
- **system** visualizes whatever is playing on your computer (see [System audio](#system-audio))
- `space` play/pause · `p` cycle palette · `f` fullscreen
- loop toggle, seek bar, volume slider in the bottom bar

## System audio

To react to audio from other tabs or applications (system-wide output), first
expose it as a capture device:

```sh
tools/system_audio.sh
```

This PipeWire/PulseAudio helper (no root needed) mixes the monitor of every
sink into a null sink and remaps it to a source named `SystemAudioLoopback`.
Browsers hide `.monitor` sources from `enumerateDevices()`, so the remap is
what makes the signal visible to `getUserMedia()`.

Then click **system** in the visualizer and allow the microphone prompt. The
script is idempotent — re-run it after changing your output devices.

> Gotcha: `parec` cannot reliably record these loopback sources (it returns
> silence). Verify the signal with `pw-cat --record --target=system_audio` instead.

## Test track

Regenerate the demo track with:

```sh
python3 tools/make_test_track.py
```

## Structure

| File | Role |
|---|---|
| `src/audio.js` | WebAudio graph (file + system capture feeding a silent analyser tap), log-frequency FFT analysis, band energies (bass/mid/treble), RMS level, bass-spike beat detection with pulse envelope |
| `src/gl.js` | WebGL2 renderer: fullscreen triangle via `gl_VertexID`, 1024×1 R8 spectrum texture uploaded per frame |
| `src/shaders.js` | GLSL ES 3.0: domain-warped fbm plasma background, 48-segment mirrored radial spectrum ring, bass core, beat shockwave, 4 cosine palettes |
| `src/main.js` | UI wiring (drag & drop, transport, system capture, keys) + `requestAnimationFrame` loop |
| `tools/system_audio.sh` | PipeWire/PulseAudio loopback exposing system audio as a browser-capturable device |

## Data flow

```
AudioBufferSource ──→ Gain ──┬────────────────────────────→ destination (audible)
                             │
SystemAudioLoopback ─────────┼──→ AnalyserNode ─→ Gain(0) ─→ destination (silent tap)
                             │
                per frame: log-resampled FFT → spectrum texture
                           band averages     → u_bass/u_mid/u_treble
                           RMS               → u_level
                           bass spike        → u_beat / u_beatAge
                             │
                fragment shader → pixels
```