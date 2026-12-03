// puzzles.js — Hammerword's bench-and-tools puzzle pairs plus the BFS solver.
// Every pair below was proven connected over words.js by an authoring-time BFS
// check (see the wallet report): the shortest path length is the puzzle's par.
import { WORD_SET4, WORD_SET5 } from './words.js';

// Workshop & tools theme: fasteners, hand tools, bench materials, forge verbs.
export const PAIRS4 = [
  ['BOLT', 'NAIL'], ['VISE', 'FILE'], ['RASP', 'CAST'], ['TACK', 'SAND'],
  ['WOOD', 'BORE'], ['SAND', 'MOLD'], ['FILE', 'TAPE'], ['NAIL', 'GRIP'],
  ['SAND', 'HEAT'], ['WOOD', 'CHOP'], ['FILE', 'TURN'], ['NAIL', 'MILL'],
];
export const PAIRS5 = [
  ['BENCH', 'PLANE'], ['BENCH', 'PLATE'], ['BRACE', 'BRICK'],
  ['BRASS', 'CLAMP'], ['FORGE', 'GAUGE'],
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Breadth-first shortest ladder from start to target over the game's own
// word set; returns the word list including both ends, or null if none.
export function solveLadder(start, target) {
  const set = start.length === 4 ? WORD_SET4 : WORD_SET5;
  const a = start.toLowerCase(); const b = target.toLowerCase();
  if (!set.has(a) || !set.has(b)) return null;
  const prev = new Map([[a, null]]);
  const queue = [a];
  while (queue.length > 0) {
    const w = queue.shift();
    if (w === b) break;
    for (let i = 0; i < w.length; i++) {
      for (const ch of ALPHABET) {
        const n = w.slice(0, i) + ch.toLowerCase() + w.slice(i + 1);
        if (set.has(n) && !prev.has(n)) { prev.set(n, w); queue.push(n); }
      }
    }
  }
  if (!prev.has(b)) return null;
  const path = [];
  let cur = b;
  while (cur) { path.unshift(cur.toUpperCase()); cur = prev.get(cur); }
  return path;
}

export function parOf(pair) {
  const p = solveLadder(pair[0], pair[1]);
  return p ? p.length - 1 : 0;
}
