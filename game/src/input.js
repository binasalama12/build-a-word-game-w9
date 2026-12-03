// input.js — keyboard and mouse for Hammerword.
// Click a letter tile to choose its slot, type the replacement (or tap the
// on-screen A–Z strip), ENTER / FORGE button to strike. Setting a second tile
// before striking is how the Second Hammer is aimed.
import { currentTiles, azStrip, FORGE_BTN, HAMMER_BTN } from './render.js';
import { attemptForge, currentWord, startRun } from './forge.js';

function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

export function bindInput(canvas, game, toLogical) {
  canvas.addEventListener('pointerdown', (ev) => {
    const { x, y } = toLogical(ev);
    if (game.screen !== 'play') { if (game.screen !== 'play') startRun(game); return; }
    const tiles = currentTiles(game);
    for (let i = 0; i < tiles.length; i++) if (inRect(x, y, tiles[i])) { game.selected = i; return; }
    for (const r of azStrip(game)) if (inRect(x, y, r)) { setLetter(game, r.ch); return; }
    if (inRect(x, y, FORGE_BTN)) { attemptForge(game); return; }
    if (inRect(x, y, HAMMER_BTN)) {
      // Aim helper: jump selection to a second, untouched tile for the ×2 strike.
      const n = currentWord(game).length;
      for (let k = 1; k <= n; k++) {
        const i = (game.selected + k) % n;
        if (!game.draft.has(i)) { game.selected = i; return; }
      }
    }
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      if (game.screen === 'play') attemptForge(game); else startRun(game);
      ev.preventDefault(); return;
    }
    if (game.screen !== 'play') return;
    if (ev.key === 'P' && ev.shiftKey) { game.paused = !game.paused; ev.preventDefault(); return; }
    if (ev.key === 'Backspace') { game.draft.clear(); ev.preventDefault(); return; }
    if (/^[a-zA-Z]$/.test(ev.key)) setLetter(game, ev.key.toUpperCase());
  });
}

function setLetter(game, ch) {
  if (game.paused) return;
  game.draft.set(game.selected, ch);
  // Advance to the next untouched tile so a Second Hammer strike is one tap away.
  const n = currentWord(game).length;
  for (let k = 1; k <= n; k++) {
    const i = (game.selected + k) % n;
    if (!game.draft.has(i)) { game.selected = i; break; }
  }
}
