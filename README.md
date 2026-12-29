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
- `space` play/pause · `p` cycle palette · `f` fullscreen
- loop toggle, seek bar, volume slider in the bottom bar

## Test track

Regenerate the demo track with:

```sh
python3 tools/make_test_track.py
```

## Structure

| File | Role |
|---|---|
| `src/audio.js` | WebAudio graph (source → gain → analyser → out), FFT analysis, band energies (bass/mid/treble), RMS level, bass-spike beat detection with pulse envelope |
| `src/gl.js` | WebGL2 renderer: fullscreen triangle via `gl_VertexID`, 1024×1 R8 spectrum texture uploaded per frame |
| `src/shaders.js` | GLSL ES 3.0: domain-warped fbm plasma background, 128-segment radial spectrum bars, bass core, beat shockwave ring, 4 cosine palettes |
| `src/main.js` | UI wiring (drag & drop, transport, keys) + `requestAnimationFrame` loop |

## Data flow

```
AudioBufferSource → Gain → AnalyserNode → destination
                              │
                 per frame: getByteFrequencyData → spectrum texture
                            band averages        → u_bass/u_mid/u_treble
                            RMS                  → u_level
                            bass spike detector  → u_beat / u_beatAge
                              │
                 fragment shader → pixels
```