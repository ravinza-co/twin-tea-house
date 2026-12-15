// Tiny WebAudio chimes — no audio files, everything synthesized.
// The context is created lazily on the first user gesture so browsers
// never block it, and every call is guarded: silence is fine, a crash
// is not.

let ctx = null;

function audio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    const t0 = ac.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // A silent game still plays.
  }
}

// Found: a two-note chime that climbs with the streak.
export function playFound(streak = 1) {
  const base = 660 + Math.min(streak - 1, 6) * 60;
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.09, 0.3, 'sine', 0.16);
}

// Miss: a low, soft buzz.
export function playMiss() {
  tone(150, 0, 0.2, 'square', 0.07);
  tone(118, 0.05, 0.24, 'square', 0.06);
}

// Hint: a single clear bell.
export function playHint() {
  tone(1180, 0, 0.5, 'triangle', 0.14);
  tone(1770, 0.02, 0.35, 'sine', 0.06);
}

// Level clear / win: a little fanfare arpeggio.
export function playFanfare() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.13, 0.42, 'triangle', 0.17));
  tone(1319, 0.55, 0.6, 'sine', 0.13);
}

export function playClick() {
  tone(880, 0, 0.09, 'triangle', 0.08);
}
