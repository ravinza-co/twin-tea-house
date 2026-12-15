// The Twin Tea House — three hand-painted scenes, drawn entirely in code.
//
// Every level is painted twice from the same painter: once as the original
// and once as its twin. The painter takes a `twin` flag and changes exactly
// the seven declared differences for that level — nothing else moves, so a
// difference a player can see is always a difference on the list. Panel
// design space is 600x500; difference coordinates live in that space.

export const PANEL_W = 600;
export const PANEL_H = 500;

// ---------------------------------------------------------------- helpers

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function stroke(ctx, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function label(ctx, text, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

// Deterministic scatter (stars, sparkles, grass) — same seed every paint, so
// the original and the twin share identical decoration.
function scatter(seed, count, x0, y0, x1, y1) {
  let s = seed >>> 0;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push([x0 + next() * (x1 - x0), y0 + next() * (y1 - y0), next()]);
  }
  return out;
}

function cloud(ctx, x, y, scale, color) {
  ell(ctx, x, y, 42 * scale, 17 * scale, color);
  ell(ctx, x - 30 * scale, y + 5 * scale, 30 * scale, 13 * scale, color);
  ell(ctx, x + 32 * scale, y + 5 * scale, 32 * scale, 14 * scale, color);
  ell(ctx, x + 2 * scale, y - 10 * scale, 28 * scale, 15 * scale, color);
}

// ------------------------------------------------------- level 1: tea house

function paintTeaHouse(ctx, twin) {
  // Wall and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 390);
  wall.addColorStop(0, '#5b3678');
  wall.addColorStop(1, '#3d2457');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, PANEL_W, 390);
  for (const [x, y] of scatter(11, 90, 8, 8, 592, 378)) circ(ctx, x, y, 3, 'rgba(255,214,165,0.07)');
  const floor = ctx.createLinearGradient(0, 390, 0, 500);
  floor.addColorStop(0, '#8a5a33');
  floor.addColorStop(1, '#6b4223');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 390, PANEL_W, 110);
  ctx.strokeStyle = 'rgba(60,32,12,0.55)';
  ctx.lineWidth = 2;
  for (let x = 40; x < PANEL_W; x += 62) {
    ctx.beginPath(); ctx.moveTo(x, 390); ctx.lineTo(x - 14, 500); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 390); ctx.lineTo(PANEL_W, 390); stroke(ctx, '#2c1a3e', 5);

  // Rug.
  ell(ctx, 300, 458, 218, 40, '#8e3b5e');
  ell(ctx, 300, 458, 192, 32, '#a34a6d');
  ell(ctx, 300, 458, 150, 23, '#8e3b5e');

  // Round moon window. Difference 1: the moon drifted.
  circ(ctx, 133, 153, 84, '#2c1a3e');
  circ(ctx, 133, 153, 76, '#1d2a52');
  ctx.save();
  ctx.beginPath(); ctx.arc(133, 153, 76, 0, Math.PI * 2); ctx.clip();
  const night = ctx.createLinearGradient(0, 77, 0, 229);
  night.addColorStop(0, '#141f45');
  night.addColorStop(1, '#2c3a6e');
  ctx.fillStyle = night;
  ctx.fillRect(57, 77, 152, 152);
  for (const [x, y, t] of scatter(23, 34, 66, 86, 200, 220)) {
    circ(ctx, x, y, t > 0.8 ? 2.4 : 1.4, 'rgba(255,246,214,0.9)');
  }
  const moonX = twin ? 160 : 106;
  const moonY = twin ? 182 : 122;
  circ(ctx, moonX, moonY, 34, 'rgba(255,236,180,0.25)');
  circ(ctx, moonX, moonY, 25, '#f7e7b4');
  circ(ctx, moonX - 8, moonY - 5, 5, '#e8d29a');
  circ(ctx, moonX + 9, moonY + 8, 4, '#e8d29a');
  circ(ctx, moonX + 4, moonY - 12, 3, '#e8d29a');
  ctx.restore();
  ctx.beginPath(); ctx.arc(133, 153, 80, 0, Math.PI * 2); stroke(ctx, '#caa25e', 7);
  ctx.beginPath(); ctx.moveTo(133, 77); ctx.lineTo(133, 229); stroke(ctx, '#caa25e', 5);
  ctx.beginPath(); ctx.moveTo(57, 153); ctx.lineTo(209, 153); stroke(ctx, '#caa25e', 5);

  // Three hanging lanterns. Difference 2: the middle lantern turned teal.
  const lanterns = [
    { x: 285, color: '#ff7b6b' },
    { x: 400, color: twin ? '#2ec4b6' : '#ffb347' },
    { x: 515, color: '#ff7b6b' },
  ];
  for (const { x, color } of lanterns) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 50); stroke(ctx, '#241536', 3);
    circ(ctx, x, 84, 44, 'rgba(255,190,110,0.16)');
    ell(ctx, x, 84, 25, 31, color);
    ctx.strokeStyle = 'rgba(90,30,20,0.35)';
    ctx.lineWidth = 2;
    for (const dx of [-15, -7, 0, 7, 15]) {
      ctx.beginPath();
      ctx.ellipse(x, 84, Math.max(4, 25 - Math.abs(dx)), 31, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    rr(ctx, x - 13, 48, 26, 9, 3); ctx.fillStyle = '#8a5a33'; ctx.fill();
    rr(ctx, x - 13, 111, 26, 9, 3); ctx.fillStyle = '#8a5a33'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 140); stroke(ctx, '#e8b04b', 3);
    circ(ctx, x, 144, 4, '#e8b04b');
  }

  // Wall clock. Difference 4: the clock changed its hour.
  circ(ctx, 292, 224, 46, '#2c1a3e');
  circ(ctx, 292, 224, 40, '#f6ecd7');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(ctx, 292 + Math.sin(a) * 32, 224 - Math.cos(a) * 32, i % 3 === 0 ? 3.4 : 2, '#5b3678');
  }
  const hour = twin ? 10 : 7;
  const hourAngle = (hour / 12) * Math.PI * 2;
  ctx.beginPath();
  ctx.moveTo(292, 224);
  ctx.lineTo(292 + Math.sin(hourAngle) * 21, 224 - Math.cos(hourAngle) * 21);
  stroke(ctx, '#33204d', 6);
  ctx.beginPath(); ctx.moveTo(292, 224); ctx.lineTo(292, 196); stroke(ctx, '#33204d', 4);
  circ(ctx, 292, 224, 4.5, '#c94f6d');

  // Tea sign. Difference 5: the sign lost a letter (TEA -> TEE).
  rr(ctx, 214, 290, 156, 50, 10); ctx.fillStyle = '#7a4a2b'; ctx.fill();
  rr(ctx, 222, 297, 140, 36, 7); ctx.fillStyle = '#96613a'; ctx.fill();
  label(ctx, twin ? 'T E E' : 'T E A', 292, 316, 30, '#ffe3a3');

  // Shelves of tea jars. Difference 3: a tea jar vanished.
  const jar = (x, baseY, body, lid) => {
    rr(ctx, x - 17, baseY - 42, 34, 42, 8); ctx.fillStyle = body; ctx.fill();
    rr(ctx, x - 12, baseY - 50, 24, 10, 4); ctx.fillStyle = lid; ctx.fill();
    rr(ctx, x - 10, baseY - 30, 20, 15, 3); ctx.fillStyle = 'rgba(255,246,220,0.85)'; ctx.fill();
  };
  for (const shelfY of [208, 272]) {
    rr(ctx, 408, shelfY, 178, 11, 4); ctx.fillStyle = '#7a4a2b'; ctx.fill();
    poly(ctx, [[424, shelfY + 11], [424, shelfY + 30], [442, shelfY + 11]], '#5e3a20');
    poly(ctx, [[552, shelfY + 11], [552, shelfY + 30], [570, shelfY + 11]], '#5e3a20');
  }
  jar(445, 208, '#2e8f86', '#caa25e');
  if (!twin) jar(493, 208, '#c94f6d', '#caa25e');
  jar(541, 208, '#e8a13c', '#7a4a2b');
  jar(445, 272, '#7d5ba6', '#caa25e');
  // Stacked bowls on the lower shelf.
  ell(ctx, 493, 264, 24, 9, '#f6ecd7');
  ell(ctx, 493, 253, 20, 8, '#d9e6e2');
  ell(ctx, 493, 243, 16, 7, '#f6ecd7');
  jar(541, 272, '#3f7fbf', '#caa25e');

  // Low table, teapot and cups. Difference 6: an extra cup appeared.
  rr(ctx, 186, 392, 16, 44, 5); ctx.fillStyle = '#5e3a20'; ctx.fill();
  rr(ctx, 398, 392, 16, 44, 5); ctx.fillStyle = '#5e3a20'; ctx.fill();
  ell(ctx, 300, 388, 138, 24, '#96613a');
  ell(ctx, 300, 382, 138, 24, '#b07a45');
  // Teapot.
  ell(ctx, 300, 356, 40, 27, '#2e8f86');
  ell(ctx, 300, 334, 17, 8, '#257a72');
  circ(ctx, 300, 326, 6, '#caa25e');
  poly(ctx, [[264, 348], [238, 334], [244, 356], [266, 362]], '#257a72');
  ctx.beginPath(); ctx.arc(344, 354, 17, -1.2, 1.2); stroke(ctx, '#257a72', 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  for (const dx of [-8, 6]) {
    ctx.beginPath();
    ctx.moveTo(300 + dx, 318);
    ctx.bezierCurveTo(292 + dx, 304, 308 + dx, 296, 300 + dx, 284);
    ctx.stroke();
  }
  const cup = (x, y) => {
    ell(ctx, x, y + 9, 19, 6, '#f6ecd7');
    poly(ctx, [[x - 14, y - 8], [x + 14, y - 8], [x + 10, y + 8], [x - 10, y + 8]], '#fdf8ec');
    ell(ctx, x, y - 8, 14, 4.5, '#b07a45');
    ctx.beginPath(); ctx.arc(x + 16, y, 6, -1.2, 1.2); stroke(ctx, '#fdf8ec', 3.5);
  };
  cup(224, 370);
  cup(376, 370);
  if (twin) cup(300, 392);

  // Floor cushions.
  const cushion = (x, color) => {
    rr(ctx, x - 46, 440, 92, 36, 16); ctx.fillStyle = color; ctx.fill();
    circ(ctx, x, 458, 5, 'rgba(0,0,0,0.25)');
  };
  cushion(188, '#2e8f86');
  cushion(428, '#c94f6d');

  // Sleeping cat. Difference 7: the cat slipped away.
  if (!twin) {
    ell(ctx, 82, 456, 44, 25, '#e8913c');
    circ(ctx, 48, 442, 21, '#f09c46');
    poly(ctx, [[34, 428], [38, 412], [50, 424]], '#e8913c');
    poly(ctx, [[52, 424], [64, 412], [66, 430]], '#e8913c');
    ctx.beginPath(); ctx.arc(118, 462, 20, 0.4, 2.6); stroke(ctx, '#d97e2c', 9);
    ctx.strokeStyle = 'rgba(140,70,15,0.6)';
    ctx.lineWidth = 4;
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath(); ctx.moveTo(82 + dx, 436); ctx.lineTo(82 + dx, 450); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(44, 444, 6, 0.15 * Math.PI, 0.85 * Math.PI); stroke(ctx, '#7a4416', 3);
    label(ctx, 'z', 38, 408, 20, 'rgba(255,240,210,0.9)');
    label(ctx, 'z', 27, 389, 15, 'rgba(255,240,210,0.7)');
  }

  // Potted plant.
  poly(ctx, [[524, 430], [574, 430], [564, 478], [534, 478]], '#b5542f');
  rr(ctx, 518, 418, 62, 16, 5); ctx.fillStyle = '#c9643a'; ctx.fill();
  ctx.strokeStyle = '#3f9e5f';
  ctx.lineWidth = 6;
  for (const [dx, dy] of [[-26, -58], [-10, -78], [8, -84], [24, -64], [34, -40]]) {
    ctx.beginPath();
    ctx.moveTo(549, 420);
    ctx.quadraticCurveTo(549 + dx * 0.5, 420 + dy * 0.6, 549 + dx, 420 + dy);
    ctx.stroke();
    ell(ctx, 549 + dx, 420 + dy, 13, 7, '#4cb56e', dx * 0.02);
  }
}

// ---------------------------------------------------------- level 2: harbor

function paintHarbor(ctx, twin) {
  const sky = ctx.createLinearGradient(0, 0, 0, 305);
  sky.addColorStop(0, '#ff8f5a');
  sky.addColorStop(0.65, '#ffb877');
  sky.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, 305);

  // Sun. Difference 1: the sun sank lower.
  const sunY = twin ? 168 : 104;
  circ(ctx, 115, sunY, 58, 'rgba(255,224,150,0.35)');
  circ(ctx, 115, sunY, 36, '#ffe9a8');
  circ(ctx, 115, sunY, 30, '#fff3c4');

  cloud(ctx, 258, 62, 0.9, 'rgba(255,240,224,0.85)');
  cloud(ctx, 452, 44, 0.75, 'rgba(255,240,224,0.8)');
  cloud(ctx, 70, 238, 0.65, 'rgba(255,226,196,0.65)');

  // Gulls. Difference 2: a gull flew off.
  const gull = (x, y, s) => {
    ctx.strokeStyle = '#5a3a4a';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x - 13 * s, y, 13 * s, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 13 * s, y, 13 * s, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
  };
  gull(252, 112, 1);
  if (!twin) gull(348, 82, 1.15);
  gull(428, 126, 0.9);

  // Distant headland.
  poly(ctx, [[0, 305], [0, 272], [70, 258], [150, 282], [205, 305]], 'rgba(122,74,96,0.75)');

  // Sea.
  const sea = ctx.createLinearGradient(0, 305, 0, 500);
  sea.addColorStop(0, '#2a9db8');
  sea.addColorStop(1, '#166e8c');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 305, PANEL_W, 195);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  for (const [x, y, t] of scatter(41, 46, 12, 318, 588, 488)) {
    const w = 12 + t * 20;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  // Sun glitter path.
  ctx.strokeStyle = 'rgba(255,226,150,0.65)';
  for (const [x, y, t] of scatter(43, 20, 78, 316, 152, 470)) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10 + t * 16, y); ctx.stroke();
  }

  // Lighthouse on its rocks. Difference 3: a stripe changed colour.
  poly(ctx, [[600, 108], [600, 214], [528, 152]], 'rgba(255,240,170,0.4)');
  poly(ctx, [[452, 392], [486, 352], [540, 348], [584, 378], [600, 392], [600, 420], [452, 420]], '#6e6a78');
  poly(ctx, [[470, 392], [510, 362], [556, 380], [580, 404], [470, 410]], '#837e90');
  ctx.save();
  poly(ctx, [[491, 378], [500, 168], [532, 168], [543, 378]], null);
  ctx.clip();
  const bands = ['#f6ecd7', '#d64550', '#f6ecd7', twin ? '#2a9db8' : '#d64550', '#f6ecd7', '#d64550'];
  bands.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(486, 168 + i * 35, 62, 35);
  });
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(491, 378); ctx.lineTo(500, 168); ctx.lineTo(532, 168); ctx.lineTo(543, 378);
  stroke(ctx, 'rgba(70,40,60,0.45)', 3);
  rr(ctx, 506, 330, 20, 44, 9); ctx.fillStyle = '#4a3550'; ctx.fill();
  circ(ctx, 516, 292, 8, '#ffe9a8');
  rr(ctx, 494, 140, 44, 30, 5); ctx.fillStyle = '#4a3550'; ctx.fill();
  circ(ctx, 516, 155, 11, '#fff3c4');
  poly(ctx, [[488, 142], [516, 116], [544, 142]], '#d64550');

  // Fishing boat. Differences 4 (sail patch) and 5 (flag colour).
  ctx.beginPath(); ctx.moveTo(240, 178); ctx.lineTo(240, 368); stroke(ctx, '#6b4223', 6);
  poly(ctx, [[250, 196], [250, 352], [326, 352]], '#fdf6e3');
  poly(ctx, [[230, 212], [230, 352], [166, 352]], '#f3e2c2');
  ctx.beginPath(); ctx.moveTo(250, 196); ctx.lineTo(326, 352); stroke(ctx, 'rgba(150,110,70,0.5)', 2.5);
  if (!twin) {
    ctx.save();
    ctx.translate(274, 294);
    ctx.rotate(0.32);
    rr(ctx, -17, -14, 34, 28, 3); ctx.fillStyle = '#e86a5a'; ctx.fill();
    ctx.setLineDash([4, 4]);
    rr(ctx, -17, -14, 34, 28, 3); stroke(ctx, '#fff3e0', 2.5);
    ctx.restore();
  }
  poly(ctx, [[243, 164], [288, 176], [243, 190]], twin ? '#2ec4b6' : '#e64550');
  poly(ctx, [[140, 362], [348, 362], [318, 402], [172, 402]], '#a84a3a');
  rr(ctx, 140, 354, 208, 13, 5); ctx.fillStyle = '#7a4a2b'; ctx.fill();
  rr(ctx, 193, 340, 26, 24, 7); ctx.fillStyle = '#2a6e8c'; ctx.fill();
  circ(ctx, 206, 330, 11, '#f2c49b');
  poly(ctx, [[191, 324], [221, 324], [212, 311], [200, 311]], '#e8a13c');
  rr(ctx, 282, 332, 34, 24, 3); ctx.fillStyle = '#b07a45'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(282, 344); ctx.lineTo(316, 344); stroke(ctx, '#7a4a2b', 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(244, 408, 96, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();

  // Small boat. Difference 6: a small boat arrived.
  if (twin) {
    ctx.beginPath(); ctx.moveTo(405, 392); ctx.lineTo(405, 438); stroke(ctx, '#6b4223', 4.5);
    poly(ctx, [[412, 396], [412, 434], [446, 434]], '#fdf6e3');
    poly(ctx, [[398, 402], [398, 434], [372, 434]], '#f3e2c2');
    poly(ctx, [[360, 438], [452, 438], [436, 460], [376, 460]], '#2a6e8c');
    rr(ctx, 360, 432, 92, 9, 4); ctx.fillStyle = '#7a4a2b'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(406, 464, 52, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }

  // Buoy. Difference 7: the buoy changed colour.
  ell(ctx, 92, 438, 34, 8, 'rgba(255,255,255,0.45)');
  poly(ctx, [[70, 434], [114, 434], [104, 398], [80, 398]], twin ? '#2ec4b6' : '#e64550');
  poly(ctx, [[75, 418], [109, 418], [105, 404], [79, 404]], '#fdf6e3');
  circ(ctx, 92, 390, 8, twin ? '#2ec4b6' : '#e64550');
  ctx.beginPath(); ctx.moveTo(92, 398); ctx.lineTo(92, 390); stroke(ctx, '#4a3550', 4);

  // Dock with crates in the foreground.
  poly(ctx, [[0, 500], [0, 462], [228, 452], [252, 500]], '#8a5a33');
  ctx.strokeStyle = 'rgba(60,32,12,0.6)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 470 + i * 8);
    ctx.lineTo(234 + i * 4, 460 + i * 8);
    ctx.stroke();
  }
  rr(ctx, 146, 414, 46, 40, 4); ctx.fillStyle = '#b07a45'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(146, 414); ctx.lineTo(192, 454); stroke(ctx, '#7a4a2b', 3.5);
  ctx.beginPath(); ctx.moveTo(192, 414); ctx.lineTo(146, 454); stroke(ctx, '#7a4a2b', 3.5);
  rr(ctx, 196, 428, 34, 28, 4); ctx.fillStyle = '#96613a'; ctx.fill();
  ell(ctx, 52, 478, 30, 10, 'rgba(90,50,20,0.5)');
  ctx.beginPath(); ctx.arc(52, 476, 24, 0, Math.PI * 2); stroke(ctx, '#caa25e', 6);
  ctx.beginPath(); ctx.arc(52, 476, 14, 0, Math.PI * 2); stroke(ctx, '#b08a45', 5);
}

// ---------------------------------------------------------- level 3: garden

function paintGarden(ctx, twin) {
  const sky = ctx.createLinearGradient(0, 0, 0, 405);
  sky.addColorStop(0, '#b9ecd2');
  sky.addColorStop(1, '#e6f7df');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, 405);
  circ(ctx, 88, 82, 48, 'rgba(255,236,160,0.5)');
  circ(ctx, 88, 82, 31, '#ffe9a8');
  cloud(ctx, 228, 66, 0.8, 'rgba(255,255,255,0.9)');
  cloud(ctx, 440, 52, 0.65, 'rgba(255,255,255,0.85)');

  // Glasshouse arches.
  ctx.strokeStyle = 'rgba(70,150,140,0.55)';
  for (const r of [282, 246, 210]) {
    ctx.lineWidth = r === 282 ? 7 : 4;
    ctx.beginPath(); ctx.arc(300, 472, r, Math.PI, 0); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(70,150,140,0.35)';
  ctx.lineWidth = 3;
  for (const a of [0.18, 0.38, 0.5, 0.62, 0.82]) {
    const ang = Math.PI * (1 - a);
    ctx.beginPath();
    ctx.moveTo(300 + Math.cos(ang) * 210, 472 - Math.sin(ang) * 210);
    ctx.lineTo(300 + Math.cos(ang) * 282, 472 - Math.sin(ang) * 282);
    ctx.stroke();
  }

  // Lawn.
  const lawn = ctx.createLinearGradient(0, 402, 0, 500);
  lawn.addColorStop(0, '#6fbf6a');
  lawn.addColorStop(1, '#4c9a52');
  ctx.fillStyle = lawn;
  ctx.fillRect(0, 402, PANEL_W, 98);
  ctx.strokeStyle = 'rgba(40,110,55,0.7)';
  ctx.lineWidth = 2.5;
  for (const [x, y] of scatter(61, 42, 10, 410, 590, 492)) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 4, y); ctx.lineTo(x + 7, y - 8); ctx.stroke();
  }

  // Fountain. Difference 1: the fountain jet changed.
  const jetColor = twin ? '#f28bb4' : '#4db8e8';
  const jetTop = twin ? 248 : 196;
  ctx.strokeStyle = jetColor;
  ctx.lineWidth = 5;
  for (const spread of [-46, -24, 0, 24, 46]) {
    ctx.beginPath();
    ctx.moveTo(300, 302);
    ctx.quadraticCurveTo(300 + spread * 0.55, jetTop, 300 + spread * 1.7, 338);
    ctx.stroke();
  }
  for (const [x, y] of scatter(67, 16, 252, jetTop + 6, 348, 330)) {
    circ(ctx, x, y, 3, jetColor);
  }
  ell(ctx, 300, 392, 112, 30, '#9aa5ad');
  ell(ctx, 300, 384, 112, 30, '#c3ccd2');
  ell(ctx, 300, 384, 96, 23, '#7fd4ea');
  rr(ctx, 288, 332, 24, 52, 6); ctx.fillStyle = '#aeb8bf'; ctx.fill();
  ell(ctx, 300, 330, 58, 16, '#c3ccd2');
  ell(ctx, 300, 327, 47, 12, '#7fd4ea');
  rr(ctx, 294, 302, 12, 26, 5); ctx.fillStyle = '#aeb8bf'; ctx.fill();
  circ(ctx, 300, 300, 8, '#8d979f');

  // Topiary trees. Difference 2: the apples were picked.
  const topiary = (x, apples) => {
    poly(ctx, [[x - 26, 402], [x + 26, 402], [x + 18, 442], [x - 18, 442]], '#b5542f');
    rr(ctx, x - 30, 392, 60, 14, 5); ctx.fillStyle = '#c9643a'; ctx.fill();
    rr(ctx, x - 6, 336, 12, 60, 5); ctx.fillStyle = '#7a4a2b'; ctx.fill();
    circ(ctx, x, 272, 62, '#3f9e5f');
    circ(ctx, x - 42, 302, 38, '#359152');
    circ(ctx, x + 42, 302, 38, '#359152');
    circ(ctx, x - 20, 240, 34, '#4cb56e');
    circ(ctx, x + 24, 246, 30, '#4cb56e');
    for (const [dx, dy] of scatter(71 + x, 26, -56, -52, 56, 52)) {
      circ(ctx, x + dx, 278 + dy, 5, 'rgba(255,255,255,0.10)');
    }
    if (apples) {
      for (const [dx, dy] of [[-38, -18], [-12, -44], [22, -36], [42, -6], [-26, 16], [8, 6], [34, 26], [-46, 30]]) {
        circ(ctx, x + dx, 278 + dy, 8, '#e64550');
        circ(ctx, x + dx - 2.5, 275 + dy, 2.6, 'rgba(255,255,255,0.75)');
      }
    }
  };
  topiary(112, !twin);
  topiary(488, false);

  // Birdhouse. Difference 7: a bird moved in.
  rr(ctx, 513, 182, 10, 150, 4); ctx.fillStyle = '#7a4a2b'; ctx.fill();
  rr(ctx, 488, 118, 60, 68, 8); ctx.fillStyle = '#e8a13c'; ctx.fill();
  poly(ctx, [[480, 122], [518, 88], [556, 122]], '#c94f6d');
  circ(ctx, 518, 148, 17, '#5e3a20');
  if (twin) {
    circ(ctx, 518, 146, 13, '#4db8e8');
    circ(ctx, 512, 142, 2.6, '#20303c');
    poly(ctx, [[526, 146], [540, 150], [526, 154]], '#e8913c');
    poly(ctx, [[508, 132], [514, 120], [520, 132]], '#2a8fc4');
  }
  rr(ctx, 506, 172, 24, 7, 3); ctx.fillStyle = '#7a4a2b'; ctx.fill();

  // Butterflies. Difference 6: a butterfly fluttered off.
  const butterfly = (x, y, color) => {
    ell(ctx, x - 13, y - 8, 14, 9, color, -0.6);
    ell(ctx, x + 13, y - 8, 14, 9, color, 0.6);
    ell(ctx, x - 11, y + 9, 11, 7, color, 0.5);
    ell(ctx, x + 11, y + 9, 11, 7, color, -0.5);
    ell(ctx, x, y, 4, 13, '#40304a');
    ctx.strokeStyle = '#40304a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.quadraticCurveTo(x - 9, y - 24, x - 14, y - 25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.quadraticCurveTo(x + 9, y - 24, x + 14, y - 25); ctx.stroke();
  };
  butterfly(202, 158, '#9b6dd6');
  if (!twin) butterfly(392, 122, '#f08c3c');
  butterfly(448, 222, '#f28bb4');

  // Bench. Difference 3: the cushion changed colour.
  rr(ctx, 388, 446, 10, 26, 4); ctx.fillStyle = '#5e3a20'; ctx.fill();
  rr(ctx, 500, 446, 10, 26, 4); ctx.fillStyle = '#5e3a20'; ctx.fill();
  for (let i = 0; i < 3; i++) {
    rr(ctx, 380, 382 + i * 17, 138, 11, 5); ctx.fillStyle = '#96613a'; ctx.fill();
  }
  rr(ctx, 376, 432, 146, 15, 6); ctx.fillStyle = '#b07a45'; ctx.fill();
  rr(ctx, 398, 406, 102, 30, 13); ctx.fillStyle = twin ? '#2ec4b6' : '#e86a5a'; ctx.fill();
  circ(ctx, 449, 421, 4.5, 'rgba(0,0,0,0.22)');

  // Watering can. Difference 4: the watering can vanished.
  if (!twin) {
    rr(ctx, 92, 424, 52, 38, 9); ctx.fillStyle = '#2a9db8'; ctx.fill();
    poly(ctx, [[94, 436], [58, 414], [52, 426], [92, 452]], '#23849c');
    circ(ctx, 54, 419, 9, '#2a9db8');
    ctx.beginPath(); ctx.arc(118, 424, 22, Math.PI, 0); stroke(ctx, '#23849c', 6);
    ctx.beginPath(); ctx.arc(148, 443, 13, -1.2, 1.2); stroke(ctx, '#23849c', 6);
    ell(ctx, 118, 424, 15, 5, '#7fd4ea');
  }

  // Stepping stones to the fountain.
  ell(ctx, 300, 432, 34, 11, '#cfd6cf');
  ell(ctx, 288, 452, 30, 10, '#bfc9bf');

  // Flower beds. Difference 5: the middle bed changed colour.
  const bed = (x, colors, seed) => {
    rr(ctx, x, 464, 152, 34, 14); ctx.fillStyle = '#6b4223'; ctx.fill();
    rr(ctx, x + 5, 468, 142, 26, 11); ctx.fillStyle = '#7d4f2a'; ctx.fill();
    for (const [fx, fy, t] of scatter(seed, 30, x + 12, 470, x + 140, 490)) {
      circ(ctx, fx, fy, 5.5, colors[Math.floor(t * colors.length) % colors.length]);
      circ(ctx, fx, fy, 2, '#fff6d8');
    }
    ctx.strokeStyle = '#4c9a52';
    ctx.lineWidth = 2.5;
    for (const [fx, fy] of scatter(seed + 1, 14, x + 10, 474, x + 142, 492)) {
      ctx.beginPath(); ctx.moveTo(fx, fy + 6); ctx.lineTo(fx - 2, fy - 4); ctx.stroke();
    }
  };
  bed(32, ['#f28bb4', '#ffd166', '#fdf6e3'], 83);
  bed(224, twin ? ['#f08c3c', '#ffb347', '#e64550'] : ['#9b6dd6', '#c3a6e8', '#7d5ba6'], 89);
  bed(416, ['#e64550', '#fdf6e3', '#f28bb4'], 97);
}

// ------------------------------------------------------------------ levels

export const LEVELS = [
  {
    id: 'tea-house',
    pill: '1 TEA HOUSE',
    title: 'The Tea House at Dusk',
    brief: 'Two tea rooms, one sleepy cat. Seven things quietly changed.',
    paint: paintTeaHouse,
    diffs: [
      { x: 133, y: 153, r: 54, label: 'the moon drifted' },
      { x: 400, y: 84, r: 40, label: 'the middle lantern turned teal' },
      { x: 493, y: 182, r: 36, label: 'a tea jar vanished' },
      { x: 292, y: 224, r: 46, label: 'the clock changed its hour' },
      { x: 292, y: 315, r: 44, label: 'the sign lost a letter' },
      { x: 300, y: 392, r: 34, label: 'an extra cup appeared' },
      { x: 82, y: 450, r: 46, label: 'the cat slipped away' },
    ],
  },
  {
    id: 'harbor',
    pill: '2 HARBOR',
    title: 'The Harbor at Dawn',
    brief: 'The fleet woke up different. Find all seven changes.',
    paint: paintHarbor,
    diffs: [
      { x: 115, y: 136, r: 52, label: 'the sun sank lower' },
      { x: 348, y: 82, r: 36, label: 'a gull flew off' },
      { x: 516, y: 252, r: 42, label: 'a lighthouse stripe changed' },
      { x: 274, y: 294, r: 38, label: 'the sail patch vanished' },
      { x: 264, y: 177, r: 36, label: 'the flag changed colour' },
      { x: 406, y: 424, r: 46, label: 'a small boat arrived' },
      { x: 92, y: 412, r: 38, label: 'the buoy changed colour' },
    ],
  },
  {
    id: 'garden',
    pill: '3 GARDEN',
    title: 'The Glass Garden',
    brief: 'Someone tidied the garden overnight. Seven clues remain.',
    paint: paintGarden,
    diffs: [
      { x: 300, y: 252, r: 48, label: 'the fountain jet changed' },
      { x: 112, y: 278, r: 54, label: 'the apples were picked' },
      { x: 449, y: 421, r: 40, label: 'the cushion changed colour' },
      { x: 106, y: 440, r: 42, label: 'the watering can vanished' },
      { x: 300, y: 481, r: 44, label: 'the middle bed changed colour' },
      { x: 392, y: 122, r: 36, label: 'a butterfly fluttered off' },
      { x: 518, y: 146, r: 42, label: 'a bird moved in' },
    ],
  },
];
