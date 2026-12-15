// Tiny WebAudio chimes, generated in code — no audio files, no network.

let ctx = null;

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.02);
}

export function wakeSound() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function foundChime(streak) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.16);
  tone(base * 1.5, 0.07, 0.22);
}

export function missBuzz() {
  tone(150, 0, 0.18, 'square', 0.05);
}

export function hintBell() {
  tone(1180, 0, 0.3, 'triangle', 0.09);
  tone(1560, 0.1, 0.34, 'triangle', 0.07);
}

export function levelFanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.11));
}
