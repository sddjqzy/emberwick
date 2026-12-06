// Emberwick — bootstrap. Size the canvas, wire input, run the loop, and surface errors.
// One job: start the game and keep it ticking.

import { VIEW } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { newState, update } from './world.js';
import { ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const state = newState();
window.__emberwick = state;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
}

window.addEventListener('resize', fitCanvas);
fitCanvas();
attachInput(canvas, state);
canvas.addEventListener('pointerdown', ensureAudio, { once: true });

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, state);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(state, dt);
  render(ctx, state);
  const line = state.dialogue.active
    ? `${state.dialogue.current.who}: ${state.dialogue.current.text}`
    : state.flags.won
      ? 'The Grand Lantern burns again.'
      : `Emberwick — ${state.goal}`;
  if (status.textContent !== line) status.textContent = line;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
