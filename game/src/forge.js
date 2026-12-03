// forge.js — Hammerword game state and rules (One-Letter Forge + Second Hammer).
// Morph START into TARGET one letter at a time; every result must be a word in
// words.js. Step score = new letter's tile value (A=1..Z=26) x (4 + step index).
// TWIST — SECOND HAMMER: once per puzzle you may change TWO letters at once;
// that strike scores half. Solving at fewer steps than par earns a FORGED star.
import { ROUND_SECONDS, WRONG_SECONDS, SOLVE_BONUS, BONUS_PER_SECOND } from './config.js';
import { isWord, letterValue } from './words.js';
import { PAIRS4, PAIRS5, solveLadder } from './puzzles.js';
import { shuffle } from './random.js';
import * as FB from './feedback.js';
import { sfx } from './audio.js';

export function createGame(rng) {
  const four = shuffle(PAIRS4, rng);
  const five = shuffle(PAIRS5, rng);
  // Early puzzles are 4 letters; the bench moves to 5 letters as you progress.
  const order = [...four.slice(0, 2)];
  const rest = shuffle([...four.slice(2), ...five], rng);
  order.push(...rest, ...five); // long tail so a fast player never runs dry
  return {
    screen: 'title', score: 0, forged: 0, solved: 0, timeLeft: ROUND_SECONDS,
    paused: false, order, puzzleNo: 0, start: '', target: '', par: 0, solution: [],
    chain: [], steps: 0, selected: 0, draft: new Map(), hammerLeft: 1,
    feedback: FB.fbIdle(), bestChain: [], lastRating: '',
  };
}

export function startRun(game) {
  game.score = 0; game.forged = 0; game.solved = 0;
  game.timeLeft = ROUND_SECONDS; game.paused = false;
  game.bestChain = []; game.puzzleNo = 0;
  game.screen = 'play';
  loadPuzzle(game, 0);
}

export function loadPuzzle(game, idx) {
  const [start, target] = game.order[idx % game.order.length];
  game.start = start; game.target = target;
  game.solution = solveLadder(start, target) || [start, target];
  game.par = game.solution.length - 1;
  game.chain = [start];
  game.steps = 0; game.selected = 0;
  game.draft = new Map();
  game.hammerLeft = 1; // Second Hammer is re-forged for every puzzle
}

export function currentWord(game) { return game.chain[game.chain.length - 1]; }

export function draftWord(game) {
  const w = currentWord(game).split('');
  for (const [i, ch] of game.draft) w[i] = ch;
  return w.join('');
}

function diffPositions(a, b) {
  const out = [];
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) out.push(i);
  return out;
}

export function attemptForge(game) {
  if (game.screen !== 'play' || game.paused) return;
  const from = currentWord(game);
  const cand = draftWord(game);
  const diffs = diffPositions(from, cand);
  if (diffs.length === 0) { game.feedback = FB.fbNoChange(); return; }
  if (diffs.length > 2 || (diffs.length === 2 && game.hammerLeft <= 0)) {
    game.timeLeft = Math.max(0, game.timeLeft - WRONG_SECONDS);
    game.feedback = FB.fbTooMany(game.hammerLeft); sfx.error(); return;
  }
  if (!isWord(cand.toLowerCase())) {
    game.timeLeft = Math.max(0, game.timeLeft - WRONG_SECONDS);
    game.feedback = FB.fbNotWord(cand); sfx.error(); return;
  }
  const mult = 4 + game.steps;
  const changes = diffs.map((i) => `${from[i]}→${cand[i]}`).join(' ');
  let points;
  if (diffs.length === 2) {
    points = Math.floor(((letterValue(cand[diffs[0]]) + letterValue(cand[diffs[1]])) * mult) / 2);
    game.hammerLeft = 0;
    game.feedback = FB.fbHammer(points, changes, from, cand); sfx.hammer();
  } else {
    points = letterValue(cand[diffs[0]]) * mult;
    game.feedback = FB.fbStep(points, changes, from, cand); sfx.forge();
  }
  game.score += points;
  game.chain.push(cand);
  game.steps += 1;
  game.draft = new Map();
  game.selected = 0;
  if (cand === game.target) solvePuzzle(game);
}

function solvePuzzle(game) {
  const rating = game.steps < game.par ? 'FORGED ★' : game.steps === game.par ? 'CLEAN' : 'OVER PAR';
  const bonus = SOLVE_BONUS + Math.ceil(game.timeLeft) * BONUS_PER_SECOND;
  game.score += bonus;
  game.solved += 1;
  if (game.steps < game.par) game.forged += 1;
  game.lastRating = rating;
  if (game.chain.length >= game.bestChain.length) game.bestChain = [...game.chain];
  game.feedback = FB.fbSolved(rating, bonus, game.target);
  sfx.solved();
  game.puzzleNo += 1;
  const keepFeedback = game.feedback;
  loadPuzzle(game, game.puzzleNo);
  game.feedback = keepFeedback; // the verdict stays readable over the new puzzle
}

export function tick(game, dt) {
  if (game.screen !== 'play' || game.paused) return;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) { game.timeLeft = 0; game.screen = 'over'; }
}
