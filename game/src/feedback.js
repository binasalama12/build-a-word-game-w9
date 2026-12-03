// feedback.js — the one-line verdict the forge shows after every attempt.
export function fbIdle() { return { text: 'Pick a tile, type a new letter, then FORGE.', kind: 'idle' }; }
export function fbStep(points, changes, from, to) {
  return { text: `+${points} · ${changes} — ${from} becomes ${to}`, kind: 'ok' };
}
export function fbHammer(points, changes, from, to) {
  return { text: `SECOND HAMMER! +${points} · ${changes} — ${from} becomes ${to}`, kind: 'hammer' };
}
export function fbSolved(rating, bonus, target) {
  return { text: `${target} FORGED — ${rating}! Bonus +${bonus}. Next workpiece on the bench…`, kind: 'solved' };
}
export function fbNotWord(word) { return { text: `${word} — not a word here. −3 seconds.`, kind: 'error' }; }
export function fbTooMany(hammerLeft) {
  return { text: hammerLeft > 0
    ? 'Change exactly ONE letter — or TWO with your Second Hammer.'
    : 'Change exactly ONE letter. (Second Hammer already spent.)', kind: 'error' };
}
export function fbNoChange() { return { text: 'Nothing to forge yet — change a letter first.', kind: 'idle' }; }
