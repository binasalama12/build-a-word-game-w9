// render.js — all drawing for Hammerword: obsidian bench, bright brass accents.
// Exports the click geometry (tile rows, A–Z strip, FORGE button) for input.js.
import { VIEW_W, VIEW_H, PALETTE as P, FONT, ROUND_SECONDS } from './config.js';
import { letterValue } from './words.js';
import { currentWord, draftWord } from './forge.js';

export function currentTiles(game) {
  const n = currentWord(game).length;
  const size = 74; const gap = 10;
  const total = n * size + (n - 1) * gap;
  const x0 = 700 - total / 2; const y = 128;
  return [...Array(n)].map((_, i) => ({ x: x0 + i * (size + gap), y, w: size, h: size }));
}
export function targetTiles(game) {
  const n = game.target.length;
  const size = 54; const gap = 8;
  const total = n * size + (n - 1) * gap;
  const x0 = 700 - total / 2; const y = 268;
  return [...Array(n)].map((_, i) => ({ x: x0 + i * (size + gap), y, w: size, h: size }));
}
export function azStrip(game) {
  const out = [];
  const size = 40; const gap = 6;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 13; c++) {
    out.push({ ch: String.fromCharCode(65 + r * 13 + c), x: 452 + c * (size + gap), y: 424 + r * (size + gap), w: size, h: size });
  }
  return out;
}
export const FORGE_BTN = { x: 1052, y: 580, w: 190, h: 58 };
export const HAMMER_BTN = { x: 452, y: 580, w: 300, h: 58 };

function tile(ctx, x, y, size, ch, opts = {}) {
  ctx.fillStyle = opts.fill || P.tile;
  ctx.strokeStyle = opts.edge || P.tileEdge;
  ctx.lineWidth = opts.selected ? 4 : 2;
  ctx.beginPath(); ctx.roundRect(x, y, size, size, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = opts.color || P.cream;
  ctx.font = `bold ${Math.round(size * 0.52)}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ch, x + size / 2, y + size / 2 - size * 0.06);
  ctx.fillStyle = opts.hot ? P.brassHi : P.faint;
  ctx.font = `${Math.round(size * 0.24)}px ${FONT}`;
  ctx.fillText(String(letterValue(ch)), x + size / 2, y + size - size * 0.16);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = P.bgPanel; ctx.strokeStyle = P.brassDim; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
}
function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color; ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawHud(ctx, game) {
  ctx.fillStyle = P.bgPanel2; ctx.fillRect(0, 0, VIEW_W, 58);
  ctx.fillStyle = P.brass; ctx.fillRect(0, 58, VIEW_W, 3);
  text(ctx, `SCORE ${game.score}`, 26, 30, 26, P.brassHi, 'left', true);
  text(ctx, `FORGED ★ ${game.forged}   ·   SOLVED ${game.solved}`, 640, 30, 24, P.cream, 'center', true);
  const frac = Math.max(0, game.timeLeft / ROUND_SECONDS);
  const urgent = game.timeLeft <= 10;
  ctx.fillStyle = P.tile; ctx.fillRect(950, 16, 220, 26);
  ctx.fillStyle = urgent ? P.red : P.brass;
  ctx.fillRect(950, 16, 220 * frac, 26);
  text(ctx, `${Math.ceil(game.timeLeft)}s`, 1184, 30, 26, urgent ? P.red : P.cream, 'left', true);
  if (game.paused) text(ctx, '❚❚ PAUSED — SHIFT+P to resume', 640, 84, 22, P.red, 'center', true);
}

function drawChain(ctx, game) {
  panel(ctx, 24, 84, 380, 612);
  text(ctx, 'THE CHAIN', 44, 112, 22, P.brass, 'left', true);
  const words = game.chain;
  const rows = Math.min(words.length, 11);
  const size = rows > 8 ? 38 : 44;
  const stepY = size + 16;
  for (let r = 0; r < rows; r++) {
    const w = words[words.length - rows + r];
    const prev = r > 0 || words.length > rows ? words[words.length - rows + r - 1] : null;
    const y = 138 + r * stepY;
    for (let i = 0; i < w.length; i++) {
      const hot = prev && prev[i] !== w[i];
      tile(ctx, 48 + i * (size + 6), y, size, w[i], { hot, fill: hot ? '#3A2A10' : P.tile, edge: hot ? P.brass : P.tileEdge });
    }
    if (r < rows - 1) text(ctx, '▼', 66, y + size + 8, 13, P.brassDim, 'center');
  }
  text(ctx, `step ${game.steps} · par ${game.par}`, 44, 672, 19, P.dim);
}

function drawPlay(ctx, game) {
  drawHud(ctx, game);
  drawChain(ctx, game);
  const cur = draftWord(game);
  const orig = currentWord(game);
  text(ctx, 'NOW ON THE ANVIL', 700, 100, 21, P.dim, 'center', true);
  currentTiles(game).forEach((r, i) => {
    const changed = game.draft.has(i);
    tile(ctx, r.x, r.y, r.w, cur[i], {
      selected: game.selected === i, hot: changed,
      fill: changed ? '#4A3410' : P.tile, edge: changed ? P.brassHi : P.tileEdge,
      color: changed ? P.brassHi : P.cream,
    });
  });
  text(ctx, '▼  forge toward  ▼', 700, 240, 20, P.brass, 'center', true);
  targetTiles(game).forEach((r, i) => tile(ctx, r.x, r.y, r.w, game.target[i], { fill: '#2A2110', edge: P.brass, color: P.brassHi }));
  text(ctx, `TARGET — par ${game.par} steps`, 700, 344, 23, P.cream, 'center', true);
  // Second Hammer badge: the twist, always on screen during play.
  const ready = game.hammerLeft > 0;
  ctx.fillStyle = ready ? '#4A3410' : P.tile;
  ctx.strokeStyle = ready ? P.brassHi : P.faint; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(360, 366, 680, 44, 10); ctx.fill(); ctx.stroke();
  text(ctx, ready ? '⚒ SECOND HAMMER: READY — one 2-letter strike, half score' : '⚒ SECOND HAMMER: SPENT for this puzzle',
    700, 389, 17, ready ? P.brassHi : P.faint, 'center', true);
  azStrip(game).forEach((r) => {
    ctx.fillStyle = P.bgPanel2; ctx.strokeStyle = P.tileEdge; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 6); ctx.fill(); ctx.stroke();
    text(ctx, r.ch, r.x + r.w / 2, r.y + r.h / 2, 20, P.cream, 'center', true);
  });
  // Feedback box
  const fb = game.feedback;
  panel(ctx, 452, 522, 790, 44);
  const colors = { ok: P.green, hammer: P.brassHi, solved: P.brassHi, error: P.red, idle: P.dim };
  text(ctx, fb.text, 470, 545, 20, colors[fb.kind] || P.cream);
  // Buttons
  ctx.fillStyle = '#3A2A10'; ctx.strokeStyle = P.brassHi; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(HAMMER_BTN.x, HAMMER_BTN.y, HAMMER_BTN.w, HAMMER_BTN.h, 10); ctx.fill(); ctx.stroke();
  text(ctx, '⚒ HAMMER ×2', 602, 609, 23, P.brassHi, 'center', true);
  ctx.fillStyle = P.brass; ctx.beginPath(); ctx.roundRect(FORGE_BTN.x, FORGE_BTN.y, FORGE_BTN.w, FORGE_BTN.h, 10); ctx.fill();
  text(ctx, 'FORGE ⏎', 1147, 609, 25, P.ink, 'center', true);
  text(ctx, 'Set TWO tiles before striking to spend the Second Hammer.',
    847, 660, 17, P.faint, 'center');
  text(ctx, `Puzzle ${game.puzzleNo + 1} · ${game.start} → ${game.target}`, 847, 686, 17, P.dim, 'center');
}

function drawTitle(ctx, game) {
  text(ctx, 'HAMMERWORD', 640, 92, 84, P.brassHi, 'center', true);
  text(ctx, 'One-Letter Forge · the SECOND HAMMER edition', 640, 148, 27, P.brass, 'center', true);
  text(ctx, '⚒  obsidian bench · bright brass · workshop words  ⚒', 640, 182, 20, P.dim, 'center');
  panel(ctx, 240, 208, 800, 356);
  text(ctx, 'HOW TO PLAY', 640, 240, 30, P.brassHi, 'center', true);
  const lines = [
    'Morph the START word into the TARGET word, one strike at a time.',
    'Each strike changes exactly ONE letter and must land on a real word.',
    'Step score = new letter value (A=1 … Z=26) × (4 + step number).',
    'Reach the TARGET to bank +100 plus +5 per second left, then the next',
    'workpiece arrives. Beat par and the piece is FORGED ★.',
    '⚒ SECOND HAMMER: once per puzzle you may change TWO letters at',
    'once — that strike scores HALF. Spend it to shortcut a long ladder!',
    'A bad strike (not a word / wrong letter count) costs −3 seconds.',
    'The round lasts 75 seconds. How many pieces can you forge?',
  ];
  lines.forEach((s, i) => text(ctx, s, 640, 282 + i * 31, 21, P.cream, 'center'));
  panel(ctx, 240, 578, 800, 62);
  text(ctx, 'CONTROLS — click a tile, type a letter or tap A–Z · ENTER forge · ⌫ clear · SHIFT+P pause', 640, 609, 19, P.dim, 'center');
  text(ctx, 'ENTER — START FORGING', 640, 682, 30, P.brassHi, 'center', true);
}

function drawOver(ctx, game) {
  text(ctx, 'TIME! THE FORGE COOLS', 640, 110, 54, P.brassHi, 'center', true);
  text(ctx, `FINAL SCORE  ${game.score}`, 640, 196, 64, P.cream, 'center', true);
  text(ctx, `FORGED ★ ${game.forged}   ·   SOLVED ${game.solved}   ·   last piece: ${game.lastRating || '—'}`, 640, 262, 27, P.brass, 'center', true);
  panel(ctx, 190, 310, 900, 150);
  text(ctx, 'BEST CHAIN', 640, 344, 24, P.brass, 'center', true);
  const chain = game.bestChain.length ? game.bestChain : game.chain;
  text(ctx, chain.join('  →  '), 640, 402, chain.length > 6 ? 24 : 30, P.cream, 'center', true);
  text(ctx, 'Every link differs by one letter — a ladder struck true.', 640, 434, 19, P.dim, 'center');
  text(ctx, 'ENTER — PLAY AGAIN', 640, 560, 32, P.brassHi, 'center', true);
  text(ctx, 'Tip: the Second Hammer refreshes every puzzle — a 2-letter strike at half score beats a long ladder.', 640, 624, 20, P.dim, 'center');
}

export function draw(ctx, game) {
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // faint bench rivets in the corners for the obsidian workshop feel
  ctx.fillStyle = '#241C10';
  for (const [x, y] of [[18, 18], [1246, 18], [18, 686], [1246, 686]]) {
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  }
  if (game.screen === 'title') drawTitle(ctx, game);
  else if (game.screen === 'over') drawOver(ctx, game);
  else drawPlay(ctx, game);
}
