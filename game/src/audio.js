// audio.js — tiny WebAudio clinks for the forge; silently no-ops without audio.
let ctx = null;
function ensureCtx() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}
export function beep(freq, ms, type = 'square', gain = 0.04) {
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + ms / 1000);
  osc.connect(g); g.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + ms / 1000);
}
export const sfx = {
  forge() { beep(660, 70); setTimeout(() => beep(990, 60), 55); },
  hammer() { beep(220, 90, 'sawtooth', 0.06); setTimeout(() => beep(880, 80), 70); },
  error() { beep(160, 140, 'sawtooth', 0.05); },
  solved() { beep(523, 80); setTimeout(() => beep(784, 80), 70); setTimeout(() => beep(1046, 120), 140); },
};
