// The Twin Tea House — renderer and input.
//
// Layout (1280x720): title and level-progression pills across the top, a
// HUD row with the labelled found-counter, timer, score, hint pill and
// streak, two 600x500 panels (THE ORIGINAL / THE TWIN) side by side, and
// a footer with the level brief, banner, controls and found checklist.
// Found differences get a gold ring and a green tick on BOTH panels; a
// hint pulses a pink dashed ring; a miss flashes a red X.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import {
  newGame, startLevel, clickPanel, useHint, tick, advance, retryLevel,
  foundCount, remainingCount, starsFor, levelOf,
} from './engine.js';
import { playFound, playMiss, playHint, playFanfare, playClick } from './sound.js';

const W = 1280;
const H = 720;
const PANELS = [
  { x: 24, y: 116, name: 'THE ORIGINAL' },
  { x: 656, y: 116, name: 'THE TWIN' },
];
const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = shot !== null;

const state = newGame();
let buttonRect = null;

// ------------------------------------------------------- screenshot staging
// Deterministic frozen states so every screenshot shows the systems at
// work: both panels, markers, counter, hint pill, timer, score, pills.
function stageShot(name) {
  if (name === 'cover') {
    startLevel(state, 0, { keepScore: false });
    state.found = [true, true, true, false, false, false, false];
    state.streak = 3;
    state.bestStreak = 3;
    state.score = 350;
    state.timeLeft = 112;
    state.banner = 'Found it — a tea jar vanished. +150';
  } else if (name === 'harbor') {
    startLevel(state, 1, { keepScore: false });
    state.found = [true, false, true, false, false, false, false];
    state.streak = 2;
    state.bestStreak = 3;
    state.score = 1180;
    state.hintsLeft = 2;
    state.timeLeft = 98;
    state.banner = 'Found it — a lighthouse stripe changed. +125';
  } else if (name === 'hint') {
    startLevel(state, 2, { keepScore: false });
    state.found = [true, true, true, true, false, false, false];
    state.streak = 2;
    state.bestStreak = 4;
    state.score = 2240;
    state.hintsLeft = 1;
    state.hintIndex = 6; // the bird in the birdhouse
    state.hintTtl = 3.2;
    state.timeLeft = 84;
    state.banner = 'The pink ring knows something…';
  } else if (name === 'win') {
    startLevel(state, 2, { keepScore: false });
    state.found = [true, true, true, true, true, true, true];
    state.streak = 7;
    state.bestStreak = 7;
    state.score = 3410;
    state.hintsLeft = 1;
    state.timeLeft = 47;
    state.lastBonus = 94;
    state.status = 'won';
    state.banner = 'Every twin matched. The tea house is at peace.';
  }
}
if (frozen) stageShot(shot);

// ----------------------------------------------------------------- helpers

function rr(x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function pill(x, y, w, h, fill, strokeColor) {
  rr(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function text(str, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function circ(x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function tickMark(x, y, s, color, width = 4) {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.55, y);
  ctx.lineTo(x - s * 0.12, y + s * 0.5);
  ctx.lineTo(x + s * 0.62, y - s * 0.55);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function star(x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

// Draw text shrunk to fit a maximum width, so long labels (a found
// difference's name, a banner) never spill out of their pill or column.
function fitText(str, x, y, size, color, align, weight, maxWidth) {
  let s = size;
  ctx.font = `${weight} ${s}px ${FONT}`;
  while (ctx.measureText(str).width > maxWidth && s > 9) {
    s -= 0.5;
    ctx.font = `${weight} ${s}px ${FONT}`;
  }
  text(str, x, y, s, color, align, weight);
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// -------------------------------------------------------------------- HUD

function drawHeader() {
  text('THE TWIN TEA HOUSE', 24, 34, 34, '#ffe3a3', 'left', 800);
  text('Spot the seven differences between the twins', 26, 62, 16, '#cbb8e8', 'left', 600);

  // Level progression pills: done = teal with a check, current = gold.
  LEVELS.forEach((level, i) => {
    const x = 592 + i * 222;
    const done = state.status === 'won' || i < state.levelIndex;
    const current = !done && i === state.levelIndex;
    pill(x, 14, 212, 42, done ? '#1f7a6e' : current ? '#e8b04b' : 'rgba(255,255,255,0.10)',
      done ? '#2ec4b6' : current ? '#ffe3a3' : 'rgba(255,255,255,0.25)');
    text(level.pill, x + (done ? 118 : 106), 36, 19,
      done ? '#eafffa' : current ? '#4a2c10' : '#a793c9');
    if (done) tickMark(x + 30, 36, 13, '#eafffa', 4.5);
    if (current) star(x + 28, 36, 10, '#4a2c10');
  });

  // HUD row: labelled counter, timer, score, hint pill, streak.
  const found = foundCount(state);
  const left = remainingCount(state);
  pill(24, 74, 340, 38, 'rgba(255,255,255,0.10)', 'rgba(255,227,163,0.55)');
  text(`FOUND ${found} / 7 · ${left} LEFT`, 148, 94, 21, '#ffe3a3', 'center', 800);
  // Seven progress dots inside the counter pill's right edge.
  for (let i = 0; i < 7; i++) {
    circ(282 + i * 11, 94, 4, state.found[i] ? '#2ec4b6' : 'rgba(255,255,255,0.3)');
  }

  const urgent = state.status === 'playing' && state.timeLeft <= 20;
  pill(376, 74, 140, 38, urgent ? '#8c2f42' : 'rgba(255,255,255,0.10)',
    urgent ? '#ff8fa5' : 'rgba(255,255,255,0.3)');
  text(`◷ ${formatTime(state.timeLeft)}`, 446, 94, 22, urgent ? '#ffe3ea' : '#ffffff', 'center', 800);

  pill(528, 74, 190, 38, 'rgba(255,255,255,0.10)', 'rgba(255,255,255,0.3)');
  star(554, 93, 11, '#e8b04b');
  text(`SCORE ${state.score}`, 632, 94, 21, '#ffffff', 'center', 800);

  const hintOn = state.hintsLeft > 0 && state.status === 'playing';
  pill(730, 74, 190, 38, hintOn ? '#1f7a6e' : 'rgba(255,255,255,0.08)',
    hintOn ? '#2ec4b6' : 'rgba(255,255,255,0.2)');
  text(`HINT × ${state.hintsLeft}  (H)`, 825, 94, 20, hintOn ? '#eafffa' : '#8d7cb3', 'center', 800);

  if (state.streak >= 2) {
    pill(930, 74, 326, 38, '#8c4a1f', '#ffb347');
    text(`STREAK ×${state.streak} — next find +${100 + state.streak * 25}`, 1093, 94, 19, '#ffe9c9', 'center', 800);
  } else {
    pill(930, 74, 326, 38, 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0.18)');
    text(`LEVEL ${state.levelIndex + 1} OF 3 · ${levelOf(state).title.toUpperCase()}`,
      1093, 94, 16, '#a793c9', 'center', 700);
  }
}

// ----------------------------------------------------------------- panels

function drawPanel(panel, twin, now) {
  const level = levelOf(state);
  ctx.save();
  rr(panel.x, panel.y, PANEL_W, PANEL_H, 18);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  level.paint(ctx, twin);

  // Found rings + tick badges.
  level.diffs.forEach((diff, i) => {
    if (!state.found[i]) return;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, Math.min(diff.r, 46), 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, Math.min(diff.r, 46) + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,209,102,0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();
    const bx = diff.x + Math.min(diff.r, 46) * 0.72;
    const by = diff.y - Math.min(diff.r, 46) * 0.72;
    circ(bx, by, 15, '#2fae5f');
    ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2);
    ctx.strokeStyle = '#eaffea'; ctx.lineWidth = 2.5; ctx.stroke();
    tickMark(bx, by, 10, '#ffffff', 4);
  });

  // Hint ring: pink, dashed, pulsing.
  if (state.hintIndex >= 0 && state.status === 'playing') {
    const diff = level.diffs[state.hintIndex];
    const pulse = frozen ? 0.5 : (Math.sin(now / 220) + 1) / 2;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = frozen ? 0 : -now / 40;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r + 8 + pulse * 7, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff5fa2';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.setLineDash([]);
    circ(diff.x, diff.y - diff.r - 26 - pulse * 5, 13, '#ff5fa2');
    text('?', diff.x, diff.y - diff.r - 25 - pulse * 5, 17, '#ffffff', 'center', 800);
  }

  // Miss marker.
  if (state.miss && state.miss.panel === (twin ? 1 : 0)) {
    const { x, y } = state.miss;
    ctx.beginPath();
    ctx.moveTo(x - 17, y - 17); ctx.lineTo(x + 17, y + 17);
    ctx.moveTo(x + 17, y - 17); ctx.lineTo(x - 17, y + 17);
    ctx.strokeStyle = '#ff4d5e';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,77,94,0.6)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  ctx.restore();

  // Rounded border + panel label.
  rr(panel.x, panel.y, PANEL_W, PANEL_H, 18);
  ctx.strokeStyle = twin ? '#2ec4b6' : '#e8b04b';
  ctx.lineWidth = 4;
  ctx.stroke();
  pill(panel.x + 16, panel.y + 14, 178, 34, 'rgba(28,16,46,0.82)',
    twin ? 'rgba(46,196,182,0.8)' : 'rgba(232,176,75,0.8)');
  text(panel.name, panel.x + 105, panel.y + 32, 17, '#ffffff', 'center', 800);
}

// ----------------------------------------------------------------- footer

function drawFooter() {
  const level = levelOf(state);
  rr(24, 628, 1232, 80, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  text(`Level ${state.levelIndex + 1} · ${level.title}`, 44, 650, 19, '#ffe3a3', 'left', 800);
  text(level.brief, 44, 676, 14.5, '#cbb8e8', 'left', 600);
  text('Click either picture where they differ · H hint · R restart', 44, 696, 13, '#8d7cb3', 'left', 600);

  // Banner pill in the middle.
  pill(478, 640, 420, 40, '#e8b04b', '#ffe3a3');
  fitText(state.banner, 688, 661, 16.5, '#4a2c10', 'center', 800, 392);
  text(state.status === 'playing'
    ? `${remainingCount(state)} still hiding · wrong click −5s`
    : 'Press Enter or tap the button', 688, 694, 13.5, '#a793c9', 'center', 600);

  // Found-labels checklist: named once found, a quiet ? until then.
  level.diffs.forEach((diff, i) => {
    const col = i < 4 ? 0 : 1;
    const row = i < 4 ? i : i - 4;
    const x = 922 + col * 172;
    const y = 646 + row * 17;
    if (state.found[i]) {
      tickMark(x + 7, y, 8, '#2ec4b6', 3.5);
      fitText(diff.label, x + 20, y, 12.5, '#eafffa', 'left', 600, col === 0 ? 148 : 138);
    } else {
      text('?', x + 7, y, 13, '#8d7cb3', 'center', 800);
      text('not found yet', x + 20, y, 12.5, '#8d7cb3', 'left', 600);
    }
  });
}

// ------------------------------------------------------------------- card

function drawCard() {
  if (state.status === 'playing') { buttonRect = null; return; }
  ctx.fillStyle = 'rgba(20,10,36,0.5)';
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  const cy = 366;
  rr(cx - 270, cy - 178, 540, 356, 26);
  ctx.fillStyle = '#fdf6e3';
  ctx.fill();
  ctx.strokeStyle = '#e8b04b';
  ctx.lineWidth = 5;
  ctx.stroke();

  const won = state.status === 'won';
  const cleared = state.status === 'cleared';
  text(won ? 'ALL TWINS MATCHED!' : cleared ? 'LEVEL CLEAR!' : 'TIME UP',
    cx, cy - 128, 40, '#4a2c10', 'center', 800);
  text(won ? 'Every difference found across all three scenes.'
    : cleared ? `${levelOf(state).title} — all seven differences found.`
      : `${remainingCount(state)} difference${remainingCount(state) === 1 ? '' : 's'} stayed hidden. Try again!`,
    cx, cy - 88, 17, '#7a5a3a', 'center', 600);

  if (won || cleared) {
    const stars = won ? starsFor(state.score) : 3;
    for (let i = 0; i < 3; i++) {
      star(cx - 64 + i * 64, cy - 34, 27, i < stars ? '#e8b04b' : '#ddd2ba');
    }
  }

  text(`SCORE ${state.score}`, cx, cy + 26, 30, '#4a2c10', 'center', 800);
  const detail = won
    ? `Best streak ×${state.bestStreak} · time bonus +${state.lastBonus}`
    : cleared
      ? `Time bonus +${state.lastBonus} · ${formatTime(state.timeLeft)} to spare`
      : `Found ${foundCount(state)} / 7 · score resets to ${state.levelStartScore}`;
  text(detail, cx, cy + 62, 16, '#7a5a3a', 'center', 600);

  const labelBtn = won ? 'PLAY AGAIN' : cleared ? 'NEXT LEVEL →' : 'TRY AGAIN';
  buttonRect = { x: cx - 140, y: cy + 88, w: 280, h: 56 };
  pill(buttonRect.x, buttonRect.y, buttonRect.w, buttonRect.h, '#1f7a6e', '#2ec4b6');
  text(labelBtn, cx, cy + 117, 22, '#eafffa', 'center', 800);
  text('or press Enter', cx, cy + 162, 13, '#a08a68', 'center', 600);
}

// -------------------------------------------------------------------- loop

function draw(now) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#33204d');
  bg.addColorStop(1, '#241536');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  drawHeader();
  drawPanel(PANELS[0], false, now);
  drawPanel(PANELS[1], true, now);
  drawFooter();
  drawCard();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) tick(state, dt);
  draw(frozen ? 1000 : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ------------------------------------------------------------------- input

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  if (frozen) return;
  const { x, y } = toGameCoords(event);
  if (state.status !== 'playing') {
    if (buttonRect && x >= buttonRect.x && x <= buttonRect.x + buttonRect.w
      && y >= buttonRect.y && y <= buttonRect.y + buttonRect.h) {
      playClick();
      advance(state);
    }
    return;
  }
  // Hint pill is clickable too.
  if (x >= 730 && x <= 920 && y >= 74 && y <= 112) {
    if (useHint(state)) playHint();
    return;
  }
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H) {
      const result = clickPanel(state, i, x - p.x, y - p.y);
      if (result.type === 'found') {
        if (state.status === 'playing') playFound(state.streak);
        else playFanfare();
      } else if (result.type === 'miss') {
        playMiss();
      }
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  if (frozen) return;
  const key = event.key.toLowerCase();
  if (key === 'h') {
    if (useHint(state)) playHint();
  } else if (key === 'r') {
    playClick();
    retryLevel(state);
  } else if (key === 'enter' && state.status !== 'playing') {
    playClick();
    advance(state);
  }
});
