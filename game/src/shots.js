// shots.js — deterministic screenshot staging (?shot=howto|play|rush|over&seed=39).
// Every scene is built by playing the game's real rules (draft + attemptForge)
// along BFS solution ladders, never by painting a fake board.
import { createGame, startRun, attemptForge, currentWord } from './forge.js';
import { mulberry32 } from './random.js';

// Forge one real step: aim the draft at `word` (1 or 2 changed tiles) and strike.
export function applyWord(game, word) {
  const from = currentWord(game);
  game.draft.clear();
  for (let i = 0; i < from.length; i++) if (from[i] !== word[i]) game.draft.set(i, word[i]);
  attemptForge(game);
}

// Where the current word sits on its BFS ladder. (Chain length is NOT the
// ladder index: a Second Hammer jump adds one chain word but skips a rung.)
function rung(game) { return game.solution.indexOf(currentWord(game)); }

function applyPath(game, count) {
  for (let s = 0; s < count; s++) {
    const idx = rung(game);
    if (idx < 0 || idx + 1 >= game.solution.length) break;
    applyWord(game, game.solution[idx + 1]);
  }
}

// Apply up to `count` ladder steps but never cross into the next puzzle.
function applyStepsPartial(game, count) {
  const before = game.puzzleNo;
  for (let s = 0; s < count && game.puzzleNo === before; s++) {
    const idx = rung(game);
    if (idx < 0 || idx + 1 >= game.solution.length) break;
    applyWord(game, game.solution[idx + 1]);
  }
}

function solveCurrent(game) {
  const before = game.puzzleNo;
  let guard = 0;
  while (game.puzzleNo === before && currentWord(game) !== game.target && guard++ < 12) applyPath(game, 1);
}

// Solve the current puzzle under par: walk the ladder but take one Second
// Hammer shortcut (jump two rungs at once) when the jump changes 2 tiles.
// Returns true when the piece came out FORGED (steps < par).
function solveUnderPar(game) {
  const before = game.puzzleNo;
  let guard = 0;
  while (game.puzzleNo === before && currentWord(game) !== game.target && guard++ < 12) {
    const idx = rung(game);
    const jump = game.solution[idx + 2];
    if (jump && game.hammerLeft > 0) {
      const from = currentWord(game);
      let diff = 0; for (let i = 0; i < from.length; i++) if (from[i] !== jump[i]) diff++;
      if (diff === 2) { applyWord(game, jump); continue; }
    }
    applyPath(game, 1);
  }
  return game.lastRating.startsWith('FORGED');
}

export function stageScene(name, seed) {
  const game = createGame(mulberry32(seed));
  if (name === 'howto' || !name) { game.screen = 'title'; return game; }
  startRun(game);
  if (name === 'play') {
    applyPath(game, 3); // first puzzle, three rungs already struck, feedback showing
    return game;
  }
  if (name === 'rush') {
    // Forge two pieces under par (hammer shortcuts), trying further puzzles
    // if one ladder offers no 2-tile jump; then a third workpiece mid-ladder.
    let tries = 0;
    while (game.forged < 2 && tries++ < 6) {
      if (!solveUnderPar(game)) solveCurrent(game);
    }
    // A third workpiece mid-ladder: a chain of 5 words on the bench. Only a
    // par >= 5 ladder can hold 4 strikes without solving, so skip short ones.
    let guard = 0;
    while (game.chain.length < 5 && guard++ < 8) {
      if (game.par >= 5) applyStepsPartial(game, 4); else solveCurrent(game);
    }
    game.timeLeft = 9;   // clock in the red
    return game;
  }
  if (name === 'over') {
    for (let k = 0; k < 3; k++) solveCurrent(game); // three honest solves
    game.timeLeft = 0;
    game.screen = 'over';
    return game;
  }
  game.screen = 'title';
  return game;
}
