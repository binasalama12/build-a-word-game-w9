// main.js — Hammerword entry point: canvas setup, fixed-step 60 Hz loop,
// screenshot staging hook. No libraries, no network.
import { VIEW_W, VIEW_H } from './config.js';
import { createGame, tick } from './forge.js';
import { mulberry32 } from './random.js';
import { draw } from './render.js';
import { bindInput } from './input.js';
import { stageScene } from './shots.js';

window.__errs = [];
window.addEventListener('error', (e) => window.__errs.push(String(e.message)));

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W; canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 39);
const game = shot ? stageScene(shot, seed) : createGame(mulberry32(seed));

function toLogical(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * (VIEW_W / r.width), y: (ev.clientY - r.top) * (VIEW_H / r.height) };
}
bindInput(canvas, game, toLogical);

const status = document.getElementById('status');
let last = performance.now(); let acc = 0;
const STEP = 1000 / 60;
function frame(now) {
  acc += now - last; last = now;
  while (acc >= STEP) {
    if (!shot) tick(game, STEP / 1000); // staged scenes stay frozen for the camera
    acc -= STEP;
  }
  draw(ctx, game);
  if (status) status.textContent = game.screen === 'play'
    ? `Score ${game.score}, ${Math.ceil(game.timeLeft)} seconds left, ${game.start} to ${game.target}`
    : `Hammerword — ${game.screen}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
