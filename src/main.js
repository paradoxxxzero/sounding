import { AudioEngine } from './audio.js';
import { Renderer } from './gl.js';

const canvas = document.getElementById('glcanvas');
const renderer = new Renderer(canvas);
const audio = new AudioEngine();

// debug handle for automated checks
window.__sounding = { audio, renderer };

const playBtn = document.getElementById('play');
const seekEl = document.getElementById('seek');
const timeEl = document.getElementById('time');
const volEl = document.getElementById('vol');
const loopBtn = document.getElementById('loop');
const paletteBtn = document.getElementById('palette');
const demoBtn = document.getElementById('demo');
const fileBtn = document.getElementById('file');
const fileInput = document.getElementById('file-input');
const systemBtn = document.getElementById('system');
const micBtn = document.getElementById('mic');
const beatBtn = document.getElementById('beat');
const sectionEl = document.getElementById('section');
const fsBtn = document.getElementById('fs');
const hint = document.getElementById('hint');
const dropOverlay = document.getElementById('drop-overlay');
const controls = document.getElementById('controls');

const PALETTE_COUNT = 4;
let palette = 0;

function fmt(t) {
  if (!isFinite(t) || t < 0) return '0:00';
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

async function loadFile(file) {
  const ab = await file.arrayBuffer();
  await audio.loadArrayBuffer(ab);
  hint.hidden = true;
}

// --- file loading ---
fileBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) loadFile(fileInput.files[0]);
});

demoBtn.addEventListener('click', async () => {
  demoBtn.disabled = true;
  demoBtn.textContent = '…';
  try {
    const res = await fetch('test_track.wav');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await audio.loadArrayBuffer(await res.arrayBuffer());
    hint.hidden = true;
  } catch (err) {
    console.error('demo track failed to load:', err);
    demoBtn.textContent = 'demo ✗';
  } finally {
    demoBtn.disabled = false;
    if (demoBtn.textContent === '…') demoBtn.textContent = 'demo';
  }
});

// --- system audio capture ---
systemBtn.addEventListener('click', async () => {
  if (audio.systemActive) {
    audio.stopSystemAudio();
    return;
  }
  try {
    const device = await audio.findSystemDevice();
    if (!device) {
      alert('System audio loopback not found.\n\nRun tools/system_audio.sh first, then try again.');
      return;
    }
    await audio.startSystemAudio(device.deviceId);
    hint.hidden = true;
  } catch (err) {
    console.error('system audio capture failed:', err);
    alert('Could not capture system audio: ' + err.message);
  }
});

// --- microphone capture ---
micBtn.addEventListener('click', async () => {
  if (audio.micActive) {
    audio.stopMic();
    return;
  }
  try {
    await audio.startMic();
    hint.hidden = true;
  } catch (err) {
    console.error('microphone capture failed:', err);
    alert('Could not access microphone: ' + err.message);
  }
});

// --- beat sensitivity ---
const SENS_LEVELS = [
  { label: 'beat off', k: null },
  { label: 'beat lo', k: 3.0 },
  { label: 'beat med', k: 2.2 },
  { label: 'beat hi', k: 1.4 },
];
let sensIdx = 2;
function applySens() {
  const s = SENS_LEVELS[sensIdx];
  audio.setSensitivity(s.k);
  beatBtn.textContent = s.label;
}
beatBtn.addEventListener('click', () => {
  sensIdx = (sensIdx + 1) % SENS_LEVELS.length;
  applySens();
});
applySens();

// --- drag & drop ---
let dragDepth = 0;
window.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragDepth++;
  dropOverlay.classList.add('active');
});
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('dragleave', () => {
  if (--dragDepth <= 0) {
    dragDepth = 0;
    dropOverlay.classList.remove('active');
  }
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  dragDepth = 0;
  dropOverlay.classList.remove('active');
  const file = e.dataTransfer.files[0];
  if (file) loadFile(file);
});

// --- transport ---
playBtn.addEventListener('click', () => audio.toggle());

loopBtn.addEventListener('click', () => {
  audio.setLoop(!audio.loop);
  loopBtn.classList.toggle('active', audio.loop);
});

volEl.addEventListener('input', () => audio.setVolume(parseFloat(volEl.value)));

let seeking = false;
seekEl.addEventListener('pointerdown', () => { seeking = true; });
window.addEventListener('pointerup', () => { seeking = false; });
seekEl.addEventListener('input', () => {
  if (audio.duration) audio.seek(parseFloat(seekEl.value));
});

// --- palette / fullscreen / keys ---
function cyclePalette() {
  palette = (palette + 1) % PALETTE_COUNT;
}
paletteBtn.addEventListener('click', cyclePalette);

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}
fsBtn.addEventListener('click', toggleFullscreen);

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement) return;
  if (e.code === 'Space') {
    e.preventDefault();
    audio.toggle();
  } else if (e.key === 'f') {
    toggleFullscreen();
  } else if (e.key === 'p') {
    cyclePalette();
  } else if (e.key === 'b') {
    sensIdx = (sensIdx + 1) % SENS_LEVELS.length;
    applySens();
  }
});

// --- controls fade out when idle ---
let idleTimer;
function poke() {
  controls.classList.remove('idle');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => controls.classList.add('idle'), 3000);
}
window.addEventListener('mousemove', poke);
window.addEventListener('keydown', poke);
poke();

// --- main loop ---
let last = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;

  const features = audio.update(dt);
  renderer.render(features, now, palette);

  playBtn.textContent = audio.playing ? '⏸' : '⏵';
  systemBtn.classList.toggle('active', audio.systemActive);
  micBtn.classList.toggle('active', audio.micActive);
  if (audio.duration > 0) {
    if (Math.abs(parseFloat(seekEl.max) - audio.duration) > 0.5) seekEl.max = audio.duration;
    if (!seeking) seekEl.value = audio.currentTime;
    const bpm = audio.tempo !== null ? ` · ${Math.round(60 / audio.tempo)}` : '';
    timeEl.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}${bpm}`;
  }
  sectionEl.textContent = audio.section;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);