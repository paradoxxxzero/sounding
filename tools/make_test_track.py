#!/usr/bin/env python3
"""Generate a synthetic electronic test track for the visualizer.

128 BPM, 16 bars, four-on-the-floor kick, driving bass, offbeat hats,
arp lead and a soft pad. Sidechain-style ducking on every beat.
Writes test_track.wav (44.1 kHz, 16-bit stereo) next to the repo root.
"""
import wave

import numpy as np

SR = 44100
BPM = 128
BEAT = 60.0 / BPM
BARS = 16
TOTAL = BARS * 4 * BEAT
N = int(SR * TOTAL)

rng = np.random.default_rng(42)


def kick():
    dur = 0.4
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 45 + 130 * np.exp(-t * 35)
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t * 8)
    click = rng.standard_normal(n) * np.exp(-t * 90) * 0.3
    return body + click


def hat(dur=0.05, amp=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = np.diff(noise, prepend=0)  # crude highpass
    return noise * np.exp(-t * 60) * amp


def bass_note(freq, dur):
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for k in range(1, 7):
        sig += np.sin(2 * np.pi * freq * k * t + rng.uniform(0, 6.28)) / (k ** 1.2)
    env = np.minimum(1, t * 200) * np.exp(-t * 3)
    return np.tanh(sig * 1.5) * env * 0.5


def lead_note(freq, dur):
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for detune in (0.997, 1.003):
        for k in range(1, 6):
            sig += np.sin(2 * np.pi * freq * detune * k * t) / k
    env = np.minimum(1, t * 300) * np.exp(-t * 5)
    return sig * env * 0.18


def pad_chord(freqs, dur):
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for freq in freqs:
        for detune in (0.9985, 1.0015):
            for k in range(1, 5):
                sig += np.sin(2 * np.pi * freq * detune * k * t) / (k * 2)
    env = np.minimum(1, t * 2) * np.minimum(1, (dur - t) * 2)
    return sig * env * 0.06


mix = np.zeros(N)


def add(sig, start_s, gain=1.0):
    i = int(start_s * SR)
    if i >= N:
        return
    j = min(N, i + len(sig))
    mix[i:j] += sig[: j - i] * gain


# Am - F - C - G
progression = [
    (55.00, [0, 3, 7]),  # Am
    (43.65, [0, 4, 7]),  # F
    (65.41, [0, 4, 7]),  # C
    (49.00, [0, 4, 7]),  # G
]

k = kick()
for b in range(BARS * 4):
    t0 = b * BEAT
    bar = b // 4
    root, tones = progression[bar % 4]

    add(k, t0, 0.9)

    # hats: offbeat + 16th ghosts
    add(hat(0.04, 0.5), t0 + BEAT / 2, 0.35)
    add(hat(0.03, 0.3), t0 + BEAT * 0.25, 0.15)
    add(hat(0.03, 0.3), t0 + BEAT * 0.75, 0.15)

    # bass: driving 8ths, octave jump on the last 8th of the bar
    for e in range(2):
        f = root * 2 if (b * 2 + e) % 8 == 7 else root
        add(bass_note(f, BEAT / 2 * 0.9), t0 + e * BEAT / 2, 0.8)

    # arp lead on odd bars
    if bar % 2 == 1:
        for s in range(8):
            semi = tones[s % 3] + 12 * ((s // 3) % 2)
            f = root * 4 * 2 ** (semi / 12)
            add(lead_note(f, BEAT / 4 * 0.8), t0 + s * BEAT / 8, 0.5)

    # pad: sustained chord on the first beat of each bar
    if b % 4 == 0:
        chord = [root * 2 * 2 ** (s / 12) for s in tones] + [root * 4]
        add(pad_chord(chord, BEAT * 4 * 0.95), t0, 1.0)

# sidechain duck on every beat
t = np.arange(N) / SR
phase = t % BEAT
duck = 1 - 0.35 * np.exp(-phase * 18)
mix *= duck

# soft clip + normalize
mix = np.tanh(mix * 1.2)
mix *= 0.9 / np.max(np.abs(mix))

# stereo: slight haas widening
d = int(0.0004 * SR)
right = np.concatenate([np.zeros(d), mix[:-d]])
stereo = np.stack([mix, right * 0.9 + mix * 0.1], axis=1)

data = (stereo * 32767).astype("<i2")
with wave.open("test_track.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(data.tobytes())

print(f"wrote test_track.wav ({TOTAL:.1f}s, {BPM} BPM, {BARS} bars)")