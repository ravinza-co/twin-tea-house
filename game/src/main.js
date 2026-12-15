// The Twin Tea House — renderer, input and screenshot staging.
// Two painted twins side by side; click either picture where they differ.

import {
  newGame, startLevel, clickPanel, useHint, tick, advance, retryLevel,
  foundCount, remainingCount, starsFor,
} from './engine.js';
import { PANEL_W, PANEL_H, SCENES } from './scenes.js';
import { wakeSound, foundChime, missBuzz, hintBell, levelFanfare } from './sound.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const LEFT = { x: 24, y: 116 };
const RIGHT = { x: 656, y: 116 };

let game = newGame();
let banner = '';
let bannerSeconds = 0;
let frozen = false; // screenshot staging freezes the clock

function pill(x, y, w, h, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function text(str, x, y, font, colour, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function clockText(seconds) {
  const s = Math.ceil(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHud() {
  const level = game.level;
  const grad = ctx.createLinearGradient(0, 0, 0, 108);
  grad.addColorStop(0, '#241b38'); grad.addColorStop(1, '#191423');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 108);
  text('THE TWIN TEA HOUSE', 24, 30, 'bold 27px Georgia, serif', '#f6e3ae', 'left');
  text('spot the difference · click either picture', 24, 60, '15px Georgia, serif', '#c9b8d9', 'left');

  // level progression pills
  SCENES.forEach((scene, i) => {
    const x = 392 + i * 158;
    const done = i < game.levelIndex || (game.won && i === game.levelIndex);
    const here = i === game.levelIndex && !game.won;
    pill(x, 16, 146, 34, here ? '#e8b34b' : done ? '#2fa8a0' : '#33284d', here ? '#fff3d6' : null);
    const name = ['1 · TEA HOUSE', '2 · HARBOR', '3 · GARDEN'][i];
    text(done ? `${name} ✓` : name, x + 73, 34, 'bold 15px Georgia, serif', here ? '#2a1e38' : '#f2e6cf');
  });

  // found counter — the number the whole game hangs on
  pill(392, 60, 300, 38, '#2a1e38', '#e8b34b');
  text(`FOUND ${foundCount(level)} / ${level.found.length}   ·   ${remainingCount(level)} LEFT`,
    542, 80, 'bold 20px Georgia, serif', '#ffe9a0');

  // timer, score, hints
  const low = level.secondsLeft <= 20 && !level.cleared;
  pill(708, 60, 128, 38, low ? '#7a2e3f' : '#2a1e38', low ? '#ff9a8a' : '#7a6a9a');
  text(`${clockText(level.secondsLeft)}`, 772, 80, 'bold 20px Georgia, serif', low ? '#ffd9d2' : '#f2e6cf');
  pill(850, 60, 150, 38, '#2a1e38', '#7a6a9a');
  text(`★ ${game.score}`, 925, 80, 'bold 20px Georgia, serif', '#f2e6cf');
  pill(1014, 60, 242, 38, level.hintsLeft > 0 ? '#2fa8a0' : '#33284d', '#bfe6d8');
  text(`HINT × ${level.hintsLeft}  (H)`, 1135, 80, 'bold 18px Georgia, serif', '#10201e');
  if (game.streak >= 2) {
    text(`STREAK ×${game.streak}`, 1135, 34, 'bold 19px Georgia, serif', '#ffb35c');
  }
}

function drawPanel(origin, twin) {
  const level = game.level;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(origin.x, origin.y);
  level.scene.paint(ctx, twin);
  // found markers ring both twins
  level.scene.differences.forEach((diff, i) => {
    if (!level.found[i]) return;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, Math.min(diff.r, 46), 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, Math.min(diff.r, 46) + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(42,30,56,0.75)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.arc(diff.x + Math.min(diff.r, 46) * 0.72, diff.y - Math.min(diff.r, 46) * 0.72, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#2fa8a0'; ctx.fill();
    text('✓', diff.x + Math.min(diff.r, 46) * 0.72, diff.y - Math.min(diff.r, 46) * 0.72 + 1,
      'bold 15px Georgia, serif', '#ffffff');
  });
  // hint pulse
  if (level.hintIndex >= 0) {
    const diff = level.scene.differences[level.hintIndex];
    const pulse = 52 + Math.sin(performance.now() / 160) * 9;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, pulse, 0, Math.PI * 2);
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = '#ff5c8a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.setLineDash([]);
  }
  // wrong-click X
  if (level.lastMiss) {
    const { x, y } = level.lastMiss;
    ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 14);
  ctx.strokeStyle = twin ? '#e8b34b' : '#7a6a9a'; ctx.lineWidth = 3; ctx.stroke();
  pill(origin.x + 14, origin.y + 12, twin ? 148 : 132, 30, 'rgba(25,20,35,0.82)');
  text(twin ? 'THE TWIN →' : '← THE ORIGINAL', origin.x + (twin ? 88 : 80), origin.y + 28,
    'bold 14px Georgia, serif', '#f6e3ae');
}

function drawFooter() {
  const level = game.level;
  ctx.fillStyle = '#191423';
  ctx.fillRect(0, 624, 1280, 96);
  text(level.scene.title, 24, 646, 'bold 19px Georgia, serif', '#f6e3ae', 'left');
  text(level.scene.brief, 24, 674, '15px Georgia, serif', '#c9b8d9', 'left');
  text('Wrong click −5s · streaks pay bonus points · finish fast for a time bonus',
    24, 698, '13px Georgia, serif', '#8a7aa8', 'left');
  // found labels checklist, right side
  const labels = level.scene.differences
    .filter((_, i) => level.found[i])
    .map((d) => `✓ ${d.label}`);
  labels.slice(-3).forEach((label, i) => {
    text(label, 1256, 642 + i * 24, '15px Georgia, serif', '#9adbc8', 'right');
  });
  if (bannerSeconds > 0 && banner) {
    pill(440, 636, 400, 44, '#e8b34b', '#fff3d6');
    text(banner, 640, 659, 'bold 19px Georgia, serif', '#2a1e38');
  }
}

function drawCard(title, lines, button) {
  ctx.fillStyle = 'rgba(20,14,32,0.72)';
  ctx.fillRect(0, 108, 1280, 516);
  ctx.beginPath();
  ctx.roundRect(390, 216, 500, 300, 20);
  ctx.fillStyle = '#2a1e38'; ctx.fill();
  ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 3; ctx.stroke();
  text(title, 640, 272, 'bold 36px Georgia, serif', '#f6e3ae');
  lines.forEach((line, i) => {
    text(line, 640, 322 + i * 32, '19px Georgia, serif', '#e8dcc2');
  });
  pill(520, 440, 240, 52, '#e8b34b', '#fff3d6');
  text(button, 640, 467, 'bold 20px Georgia, serif', '#2a1e38');
}

function draw() {
  ctx.fillStyle = '#191423';
  ctx.fillRect(0, 0, 1280, 720);
  drawHud();
  drawPanel(LEFT, false);
  drawPanel(RIGHT, true);
  drawFooter();
  const level = game.level;
  if (game.won) {
    const stars = '★'.repeat(starsFor(game)) + '☆'.repeat(3 - starsFor(game));
    drawCard('ALL TWINS SOLVED!', [
      stars,
      `Final score ${game.score} · best streak ×${game.bestStreak}`,
      `${game.mistakes} wrong clicks · ${game.hintsUsed} hints used`,
    ], 'PLAY AGAIN  (Enter)');
  } else if (level.cleared) {
    drawCard('LEVEL CLEAR!', [
      `All ${level.found.length} differences found`,
      `Time left ${clockText(level.secondsLeft)} · score ${game.score}`,
    ], game.levelIndex >= SCENES.length - 1 ? 'FINISH  (Enter)' : 'NEXT LEVEL  (Enter)');
  } else if (level.failed) {
    drawCard('TIME UP', [
      `You found ${foundCount(level)} of ${level.found.length}`,
      'The twins keep their last secrets… this time.',
    ], 'TRY AGAIN  (Enter)');
  }
}

function say(message) {
  banner = message;
  bannerSeconds = 2.4;
}

function handleClick(mx, my) {
  wakeSound();
  const level = game.level;
  if (game.won || level.cleared || level.failed) {
    if (mx >= 520 && mx <= 760 && my >= 440 && my <= 492) confirmCard();
    return;
  }
  if (mx >= 1014 && mx <= 1256 && my >= 60 && my <= 98) { askHint(); return; }
  for (const origin of [LEFT, RIGHT]) {
    if (mx >= origin.x && mx < origin.x + PANEL_W && my >= origin.y && my < origin.y + PANEL_H) {
      const result = clickPanel(game, mx - origin.x, my - origin.y);
      if (result.kind === 'found') {
        foundChime(game.streak);
        say(`✓ ${result.label}  +${result.points}`);
        if (result.cleared) levelFanfare();
      } else if (result.kind === 'miss') {
        missBuzz();
        say(`✗ Not there — −${result.secondsLost}s`);
      }
      return;
    }
  }
}

function askHint() {
  wakeSound();
  const result = useHint(game);
  if (result.kind === 'hint') { hintBell(); say('Look inside the pink ring…'); }
  else if (result.kind === 'no-hints') say('No hints left this level');
}

function confirmCard() {
  if (game.won) { game = newGame(); return; }
  if (game.level.failed) { retryLevel(game); return; }
  advance(game);
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  handleClick(
    (event.clientX - rect.left) * (1280 / rect.width),
    (event.clientY - rect.top) * (720 / rect.height),
  );
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') askHint();
  if (event.key === 'Enter' && (game.won || game.level.cleared || game.level.failed)) confirmCard();
  if (event.key === 'r' || event.key === 'R') { game = newGame(); say('Fresh twins, fresh eyes'); }
});

// Screenshot staging: ?shot=cover|harbor|hint|win — deterministic scenes
// with found markers, counters and progression visible in every frame.
function stage(shot) {
  frozen = true;
  if (shot === 'cover') {
    game = newGame();
    game.score = 350; game.streak = 3; game.bestStreak = 3;
    game.level.found = [true, true, false, false, true, false, false];
    game.level.secondsLeft = 112;
    say('✓ the sign lost its A  +150');
  } else if (shot === 'harbor') {
    game = newGame();
    game.levelIndex = 1;
    game.level = startLevel(1);
    game.level.found = [true, false, true, false, false, false, false];
    game.level.hintsLeft = 2;
    game.level.secondsLeft = 96;
    game.score = 1180; game.streak = 2;
    say('✓ the lighthouse stripes turned teal  +125');
  } else if (shot === 'hint') {
    game = newGame();
    game.levelIndex = 2;
    game.level = startLevel(2);
    game.level.found = [true, true, false, true, false, true, false];
    game.level.hintsLeft = 1;
    game.level.hintIndex = 6;
    game.level.hintSeconds = 99;
    game.level.secondsLeft = 74;
    game.score = 2240; game.streak = 4;
    say('Look inside the pink ring…');
  } else if (shot === 'win') {
    game = newGame();
    game.levelIndex = 2;
    game.level = startLevel(2);
    game.level.found = [true, true, true, true, true, true, true];
    game.level.cleared = true;
    game.level.secondsLeft = 58;
    game.score = 3410; game.bestStreak = 7; game.mistakes = 2; game.hintsUsed = 1;
    game.finished = true; game.won = true;
  }
  bannerSeconds = 99;
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stage(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    tick(game, dt);
    if (bannerSeconds > 0) bannerSeconds -= dt;
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
