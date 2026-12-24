import { LEVELS } from './levels.js';
import { EXPLAINERS } from './explainers.js';
import { initInput } from './input.js';
import { initChart } from './chart.js';
import { drawFrame, setLowMotion } from './fx.js';
import { scheduleCaptions } from './ui.js';
import { bindAudioDegradation } from './audiofx.js';

const el = (id) => document.getElementById(id);
const screens = { gate: el('gate'), intro: el('intro'), play: el('play'), explainer: el('explainer') };

const state = { lowMotion:false, running:false, levelIdx:0, score:0 };

function show(id){ Object.values(screens).forEach(s=>s.classList.add('hidden')); screens[id].classList.remove('hidden'); }

async function main() {
  el('startIntro').onclick = () => {
    state.lowMotion = el('lowMotion').checked; setLowMotion(state.lowMotion);
    show('intro');
  };

  el('playLevel').onclick = () => startLevel(state.levelIdx);
  el('nextLevel').onclick = () => { show('intro'); };
}
main();

async function startLevel(idx) {
  const level = LEVELS[idx];
  show('play');

  const canvas = el('overlay');
  const ctx = canvas.getContext('2d');
  resizeCanvas(canvas);

  const audio = el('track');
  // Ensure we point to level's track
  const source = audio.querySelector('source');
  if (source) source.src = level.track; else audio.src = level.track;
  audio.load();

  const { setScore: setAudioScore } = bindAudioDegradation(audio);

  // Input (keyboard + touch)
  const touchRoot = el('touchControls');
  const input = initInput(touchRoot, el('showTouch'));

  // Chart/scoring based on audio time
  const chart = initChart(level, audio, input.isHeld, (s)=> {
    state.score = s;
    el('scoreValue').textContent = Math.round(state.score);
    setAudioScore(state.score);
  });

  // Captions/overlays
  scheduleCaptions(level, audio, el('captionLayer'));

  el('pauseBtn').onclick = () => {
    state.running = !state.running;
    if (state.running) audio.play(); else audio.pause();
  };
  el('endBtn').onclick = () => endLevel(idx, input, chart);

  state.running = true; state.score = 0; chart.reset();
  audio.currentTime = 0; await audio.play();

  requestAnimationFrame(loop);

  function loop() {
    if (!state.running) return;
    drawFrame(ctx, state.score);
    requestAnimationFrame(loop);
  }
}

function endLevel(idx, input, chart) {
  state.running = false;
  input?.cleanup?.();
  chart?.reset?.();
  const explainer = EXPLAINERS[idx];
  document.getElementById('explainerText').innerHTML = explainer.html;
  show('explainer');
}

function resizeCanvas(canvas) {
  const resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.max(640, Math.floor(rect.width * devicePixelRatio));
    canvas.height = Math.max(360, Math.floor(rect.height * devicePixelRatio));
  };
  new ResizeObserver(resize).observe(canvas.parentElement); resize();
}
