// The three twin pictures. Each scene paints the same room twice; the
// right-hand twin quietly changes seven things. Every difference is
// declared once, with the spot a click must land on, so the painter, the
// engine and the tests all read the same truth.
//
// Panel design space is 600 x 500. Difference centres live in that space.

export const PANEL_W = 600;
export const PANEL_H = 500;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

// ---------------------------------------------------------------- tea house
function paintTeaHouse(ctx, twin) {
  // dusk wall + floorboards
  const wall = ctx.createLinearGradient(0, 0, 0, 500);
  wall.addColorStop(0, '#3d2b52'); wall.addColorStop(0.72, '#5a3a5e'); wall.addColorStop(1, '#2a1e38');
  box(ctx, 0, 0, 600, 500, wall);
  box(ctx, 0, 392, 600, 108, '#4a2f28');
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(0, 404 + i * 15); ctx.lineTo(600, 404 + i * 15); ctx.stroke(); }
  // rug
  ellipse(ctx, 300, 452, 215, 40, '#7a2e3f');
  ellipse(ctx, 300, 452, 178, 31, '#93394c');
  ellipse(ctx, 300, 452, 128, 21, '#c98a3d');

  // round window, moon and rooftops
  circle(ctx, 118, 128, 74, '#1d2440');
  ctx.save();
  ctx.beginPath(); ctx.arc(118, 128, 70, 0, Math.PI * 2); ctx.clip();
  circle(ctx, twin ? 150 : 92, 92, 21, '#f6e3ae');           // diff: moon moved
  circle(ctx, (twin ? 150 : 92) + 9, 86, 17, '#1d2440');
  for (const [sx, sy] of [[70, 80], [160, 140], [96, 160], [52, 126], [176, 96]]) circle(ctx, sx, sy, 2.4, '#ffeec2');
  tri(ctx, 30, 202, 96, 150, 162, 202, '#141a30');
  tri(ctx, 110, 202, 178, 158, 232, 202, '#10162a');
  ctx.restore();
  ctx.beginPath(); ctx.arc(118, 128, 74, 0, Math.PI * 2);
  ctx.strokeStyle = '#c98a3d'; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,138,61,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(44, 128); ctx.lineTo(192, 128); ctx.stroke();

  // hanging lanterns (diff: middle lantern colour)
  const lantern = (x, len, colour) => {
    ctx.strokeStyle = '#1c1426'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, len); ctx.stroke();
    ellipse(ctx, x, len + 26, 27, 31, colour);
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
    for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.ellipse(x, len + 26, Math.abs(dx) + 4, 30, 0, 0, Math.PI * 2); ctx.stroke(); }
    box(ctx, x - 9, len - 4, 18, 7, '#2a1e38');
    box(ctx, x - 9, len + 55, 18, 7, '#2a1e38');
    ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, len + 62); ctx.lineTo(x, len + 82); ctx.stroke();
  };
  lantern(268, 34, '#d94f3d');
  lantern(372, 16, twin ? '#2fa8a0' : '#e8b34b');
  lantern(492, 42, '#d94f3d');

  // shelf with tea jars (diff: one jar missing on the twin)
  box(ctx, 424, 196, 152, 9, '#6b4630');
  const jar = (x, y, colour) => { rr(ctx, x, y, 30, 38, 6); ctx.fillStyle = colour; ctx.fill(); box(ctx, x + 4, y - 8, 22, 9, '#2a1e38'); };
  jar(434, 158, '#2fa8a0'); jar(474, 158, '#e8b34b');
  if (!twin) jar(514, 158, '#d94f3d');
  box(ctx, 424, 268, 152, 9, '#6b4630');
  jar(440, 230, '#93394c'); jar(486, 230, '#4a7a4f'); jar(528, 230, '#e8e0cc');

  // wall clock (diff: the hour)
  circle(ctx, 320, 168, 40, '#f2e6cf');
  ctx.beginPath(); ctx.arc(320, 168, 40, 0, Math.PI * 2);
  ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 320 + Math.sin(a) * 31, 168 - Math.cos(a) * 31, 2.6, '#6b4630');
  }
  const hourA = ((twin ? 9 : 7) / 12) * Math.PI * 2;
  ctx.strokeStyle = '#2a1e38'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(320, 168); ctx.lineTo(320 + Math.sin(hourA) * 21, 168 - Math.cos(hourA) * 21); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(320, 168); ctx.lineTo(320, 140); ctx.stroke();
  circle(ctx, 320, 168, 4, '#d94f3d');

  // painted sign (diff: one letter)
  rr(ctx, 52, 248, 128, 52, 8); ctx.fillStyle = '#2a1e38'; ctx.fill();
  ctx.strokeStyle = '#c98a3d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f6e3ae'; ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(twin ? 'TEE' : 'TEA', 116, 284);
  ctx.font = '11px Georgia, serif'; ctx.fillStyle = '#c9b8d9';
  ctx.fillText('· HOUSE ·', 116, 296);

  // low table, teapot and cups (diff: an extra cup)
  box(ctx, 196, 352, 228, 14, '#6b4630');
  box(ctx, 212, 366, 14, 44, '#54382a'); box(ctx, 394, 366, 14, 44, '#54382a');
  ellipse(ctx, 310, 338, 44, 27, '#2fa8a0');
  circle(ctx, 310, 314, 9, '#23837c');
  tri(ctx, 348, 330, 384, 316, 352, 346, '#23837c');
  ctx.beginPath(); ctx.arc(268, 336, 17, Math.PI * 0.6, Math.PI * 1.7);
  ctx.strokeStyle = '#23837c'; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = 'rgba(246,227,174,0.85)'; ctx.lineWidth = 3;
  for (const dx of [-8, 6]) {
    ctx.beginPath();
    ctx.moveTo(310 + dx, 300);
    ctx.bezierCurveTo(300 + dx, 286, 322 + dx, 278, 310 + dx, 262);
    ctx.stroke();
  }
  const cup = (x) => { rr(ctx, x, 334, 30, 18, 4); ctx.fillStyle = '#f2e6cf'; ctx.fill(); box(ctx, x, 334, 30, 5, '#d94f3d'); };
  cup(222); cup(376);
  if (twin) cup(262);

  // cushions
  ellipse(ctx, 160, 424, 52, 20, '#2fa8a0');
  ellipse(ctx, 452, 424, 52, 20, '#e8b34b');

  // the house cat (diff: gone from the twin)
  if (!twin) {
    ellipse(ctx, 508, 440, 40, 19, '#2a2438');
    circle(ctx, 474, 424, 17, '#2a2438');
    tri(ctx, 462, 414, 466, 398, 474, 412, '#2a2438');
    tri(ctx, 476, 410, 486, 398, 488, 414, '#2a2438');
    circle(ctx, 468, 424, 3, '#e8b34b'); circle(ctx, 480, 424, 3, '#e8b34b');
    ctx.beginPath(); ctx.arc(548, 428, 20, Math.PI * 0.9, Math.PI * 1.9);
    ctx.strokeStyle = '#2a2438'; ctx.lineWidth = 8; ctx.stroke();
  }

  // potted plant (diff: flower colour)
  tri(ctx, 58, 392, 96, 392, 88, 438, '#b4552f'); tri(ctx, 58, 392, 66, 438, 88, 438, '#9c4525');
  box(ctx, 54, 382, 46, 13, '#c96a41');
  ctx.strokeStyle = '#3f7a44'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const [ex, ey] of [[48, 330], [77, 316], [106, 332], [62, 344], [94, 346]]) {
    ctx.beginPath(); ctx.moveTo(77, 384); ctx.quadraticCurveTo(77, 356, ex, ey); ctx.stroke();
    ellipse(ctx, ex, ey, 13, 7, '#4a9450');
  }
  circle(ctx, 77, 312, 11, '#e86a9a');
  circle(ctx, 77, 312, 4.5, '#fff3d6');
}

// ------------------------------------------------------------------- harbor
function paintHarbor(ctx, twin) {
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#f7c873'); sky.addColorStop(0.6, '#f2997a'); sky.addColorStop(1, '#e87a6a');
  box(ctx, 0, 0, 600, 320, sky);
  circle(ctx, 452, twin ? 196 : 150, 40, '#fff0c0');        // diff: sun lower
  circle(ctx, 452, twin ? 196 : 150, 58, 'rgba(255,240,192,0.35)');
  for (const [cx, cy, s] of [[120, 84, 1], [300, 60, 0.8], [520, 92, 0.7]]) {
    ellipse(ctx, cx, cy, 52 * s, 15 * s, 'rgba(255,244,220,0.9)');
    ellipse(ctx, cx + 30 * s, cy + 6 * s, 38 * s, 12 * s, 'rgba(255,244,220,0.8)');
  }
  // gulls (diff: one gull missing)
  ctx.strokeStyle = '#5a3a4a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  const gull = (x, y, s) => {
    ctx.beginPath();
    ctx.moveTo(x - 16 * s, y); ctx.quadraticCurveTo(x - 6 * s, y - 9 * s, x, y);
    ctx.quadraticCurveTo(x + 6 * s, y - 9 * s, x + 16 * s, y);
    ctx.stroke();
  };
  gull(180, 130, 1); gull(238, 104, 0.8);
  if (!twin) gull(330, 140, 0.9);

  // sea
  const sea = ctx.createLinearGradient(0, 300, 0, 500);
  sea.addColorStop(0, '#3d7a8c'); sea.addColorStop(1, '#26586e');
  box(ctx, 0, 300, 600, 200, sea);
  ctx.strokeStyle = 'rgba(255,240,200,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = 322 + i * 20, x = 400 + ((i * 37) % 60);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 66 - i * 4, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  for (let i = 0; i < 12; i++) {
    const y = 318 + i * 15, x = (i * 83) % 560;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y); ctx.stroke();
  }

  // lighthouse on rocks (diff: stripe colour)
  tri(ctx, 18, 430, 150, 430, 112, 356, '#5a4a56'); tri(ctx, 60, 430, 190, 430, 140, 380, '#6b5866');
  const stripe = twin ? '#2fa8a0' : '#d94f3d';
  for (let i = 0; i < 4; i++) {
    const y = 356 - i * 44, wTop = 30 - i * 3, wBot = 33 - i * 3;
    ctx.beginPath();
    ctx.moveTo(84 - wBot, y); ctx.lineTo(84 + wBot, y);
    ctx.lineTo(84 + wTop, y - 44); ctx.lineTo(84 - wTop, y - 44); ctx.closePath();
    ctx.fillStyle = i % 2 ? stripe : '#f2e6cf'; ctx.fill();
  }
  box(ctx, 58, 158, 52, 26, '#2a2438');
  circle(ctx, 84, 171, 10, '#ffe9a0');
  tri(ctx, 52, 158, 116, 158, 84, 128, '#2a2438');
  tri(ctx, 94, 166, 300, 120, 300, 196, 'rgba(255,233,160,0.20)');

  // big fishing boat (diff: flag colour, sail patch)
  box(ctx, 282, 196, 6, 128, '#54382a');
  tri(ctx, 292, 204, 292, 312, 372, 312, '#f6ecd8');
  tri(ctx, 278, 216, 278, 312, 222, 312, '#e8dcc2');
  if (!twin) { rr(ctx, 316, 258, 30, 30, 3); ctx.fillStyle = '#d94f3d'; ctx.fill(); }
  tri(ctx, 288, 196, 288, 216, 322, 206, twin ? '#2fa8a0' : '#e8b34b');
  ctx.beginPath();
  ctx.moveTo(196, 324); ctx.lineTo(404, 324); ctx.lineTo(372, 366); ctx.lineTo(232, 366); ctx.closePath();
  ctx.fillStyle = '#8c4a32'; ctx.fill();
  box(ctx, 196, 324, 208, 10, '#6b3624');
  circle(ctx, 262, 344, 9, '#f2e6cf'); circle(ctx, 306, 344, 9, '#f2e6cf'); circle(ctx, 350, 344, 9, '#f2e6cf');
  ellipse(ctx, 300, 384, 108, 9, 'rgba(0,0,0,0.18)');

  // small boat (diff: present only on the twin)
  if (twin) {
    ctx.beginPath();
    ctx.moveTo(452, 404); ctx.lineTo(552, 404); ctx.lineTo(532, 432); ctx.lineTo(474, 432); ctx.closePath();
    ctx.fillStyle = '#2fa8a0'; ctx.fill();
    box(ctx, 498, 356, 5, 48, '#54382a');
    tri(ctx, 507, 360, 507, 400, 540, 400, '#f6ecd8');
  }

  // dock, crates and buoy (diff: crate count, buoy stripes)
  box(ctx, 0, 446, 600, 54, '#6b4630');
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(i * 64, 446); ctx.lineTo(i * 64, 500); ctx.stroke(); }
  const crate = (x, y) => {
    box(ctx, x, y, 44, 40, '#a9743f');
    ctx.strokeStyle = '#7a5228'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, 40, 36);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 44, y + 40); ctx.moveTo(x + 44, y); ctx.lineTo(x, y + 40); ctx.stroke();
  };
  crate(168, 406); crate(216, 406); crate(192, 364);
  circle(ctx, 566, 428, 20, twin ? '#e8b34b' : '#d94f3d');
  box(ctx, 546, 420, 40, 9, '#f2e6cf');
  circle(ctx, 566, 404, 6, '#2a2438');
}

// ------------------------------------------------------------------ garden
function paintGarden(ctx, twin) {
  const sky = ctx.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#bfe6d8'); sky.addColorStop(0.55, '#e6f2d0'); sky.addColorStop(1, '#cfe0ae');
  box(ctx, 0, 0, 600, 500, sky);
  circle(ctx, 84, 76, 34, '#ffe9a0');
  ctx.strokeStyle = 'rgba(255,214,110,0.65)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(84 + Math.cos(a) * 44, 76 + Math.sin(a) * 44);
    ctx.lineTo(84 + Math.cos(a) * 60, 76 + Math.sin(a) * 60);
    ctx.stroke();
  }
  // glass arch
  ctx.strokeStyle = 'rgba(90,140,130,0.55)'; ctx.lineWidth = 6;
  for (const r of [262, 216, 170]) { ctx.beginPath(); ctx.arc(300, 470, r, Math.PI, Math.PI * 2); ctx.stroke(); }
  for (const a of [0.25, 0.5, 0.75]) {
    const ang = Math.PI + a * Math.PI;
    ctx.beginPath();
    ctx.moveTo(300 + Math.cos(ang) * 120, 470 + Math.sin(ang) * 120);
    ctx.lineTo(300 + Math.cos(ang) * 262, 470 + Math.sin(ang) * 262);
    ctx.stroke();
  }
  box(ctx, 0, 430, 600, 70, '#8fae5f');
  ellipse(ctx, 300, 478, 240, 30, '#7d9c52');

  // fountain (diff: water arc colour/height reads as a taller jet)
  ellipse(ctx, 300, 414, 118, 30, '#7fb3b0');
  ellipse(ctx, 300, 408, 104, 24, '#a8d8dc');
  box(ctx, 288, 330, 24, 74, '#9aa5a8');
  ellipse(ctx, 300, 332, 52, 14, '#7fb3b0');
  ellipse(ctx, 300, 328, 42, 10, '#a8d8dc');
  ctx.strokeStyle = twin ? '#e86a9a' : '#5aa7c9'; ctx.lineWidth = 5;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(300, twin ? 268 : 292);
    ctx.quadraticCurveTo(300 + dir * 58, twin ? 282 : 306, 300 + dir * 84, 402);
    ctx.stroke();
  }
  circle(ctx, 300, twin ? 262 : 288, 9, twin ? '#e86a9a' : '#5aa7c9');

  // topiary trees (diff: apples on one)
  const topiary = (x, apples) => {
    box(ctx, x - 7, 360, 14, 66, '#6b4630');
    tri(ctx, x - 34, 432, x + 34, 432, x + 26, 472, '#b4552f'); tri(ctx, x - 34, 432, x - 26, 472, x + 26, 472, '#9c4525');
    circle(ctx, x, 300, 58, '#4a7a44');
    circle(ctx, x - 38, 330, 36, '#55854c');
    circle(ctx, x + 38, 330, 36, '#3f6e3c');
    circle(ctx, x, 252, 34, '#5d9455');
    if (apples) for (const [ax, ay] of [[-26, 286], [18, 268], [34, 318], [-8, 330], [-42, 322]]) circle(ctx, x + ax, ay, 8, '#d94f3d');
  };
  topiary(96, !twin);
  topiary(504, false);

  // bench with cushion (diff: cushion colour) and a watering can
  box(ctx, 404, 428, 128, 12, '#6b4630');
  box(ctx, 404, 392, 128, 10, '#7a5638');
  box(ctx, 412, 402, 10, 28, '#54382a'); box(ctx, 514, 402, 10, 28, '#54382a');
  box(ctx, 414, 440, 10, 30, '#54382a'); box(ctx, 512, 440, 10, 30, '#54382a');
  rr(ctx, 428, 404, 80, 24, 9); ctx.fillStyle = twin ? '#2fa8a0' : '#e86a9a'; ctx.fill();
  if (!twin) {
    rr(ctx, 548, 446, 38, 30, 6); ctx.fillStyle = '#5aa7c9'; ctx.fill();
    tri(ctx, 548, 452, 528, 436, 550, 466, '#4a90b5');
    ctx.beginPath(); ctx.arc(586, 456, 13, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = '#4a90b5'; ctx.lineWidth = 6; ctx.stroke();
  }

  // flower beds (diff: one bed changes colour), stepping stones
  const bed = (x, colour) => {
    ellipse(ctx, x, 466, 74, 20, '#5d7a3e');
    for (let i = 0; i < 7; i++) {
      const fx = x - 52 + i * 17, fy = 458 + ((i * 13) % 14);
      circle(ctx, fx, fy, 8, colour);
      circle(ctx, fx, fy, 3, '#fff3d6');
    }
  };
  bed(120, '#e86a9a');
  bed(300, twin ? '#9a6ad9' : '#e8b34b');
  for (const [sx, sy] of [[238, 486], [300, 492], [362, 486]]) ellipse(ctx, sx, sy, 30, 9, '#c9c2ae');

  // butterflies (diff: one butterfly missing) and a birdhouse
  const butterfly = (x, y, colour) => {
    ellipse(ctx, x - 13, y - 6, 14, 9, colour);
    ellipse(ctx, x + 13, y - 6, 14, 9, colour);
    ellipse(ctx, x - 10, y + 8, 10, 7, colour);
    ellipse(ctx, x + 10, y + 8, 10, 7, colour);
    ellipse(ctx, x, y, 4, 13, '#2a2438');
  };
  butterfly(196, 150, '#e86a9a');
  if (!twin) butterfly(414, 118, '#5aa7c9');
  box(ctx, 466, 196, 8, 120, '#6b4630');
  rr(ctx, 438, 140, 64, 58, 6); ctx.fillStyle = '#e8b34b'; ctx.fill();
  tri(ctx, 430, 142, 510, 142, 470, 106, '#b4552f');
  circle(ctx, 470, 166, 13, '#2a2438');
  box(ctx, 458, 190, 24, 6, '#6b4630');
  if (twin) { circle(ctx, 470, 166, 8, '#f2e6cf'); circle(ctx, 467, 164, 2, '#2a2438'); circle(ctx, 474, 164, 2, '#2a2438'); }
}

export const SCENES = [
  {
    id: 'tea-house',
    title: 'Level 1 · The Twin Tea House',
    brief: 'Seven things changed while the kettle sang.',
    seconds: 150,
    paint: paintTeaHouse,
    differences: [
      { x: 121, y: 92, r: 44, label: 'the moon drifted' },
      { x: 372, y: 42, r: 40, label: 'the middle lantern turned teal' },
      { x: 529, y: 172, r: 34, label: 'a tea jar vanished' },
      { x: 320, y: 168, r: 44, label: 'the clock jumped to nine' },
      { x: 116, y: 274, r: 52, label: 'the sign lost its A' },
      { x: 277, y: 343, r: 34, label: 'an extra cup appeared' },
      { x: 500, y: 430, r: 52, label: 'the house cat slipped away' },
    ],
  },
  {
    id: 'harbor',
    title: 'Level 2 · Harbor at Dawn',
    brief: 'The tide brought seven small lies.',
    seconds: 150,
    paint: paintHarbor,
    differences: [
      { x: 452, y: 173, r: 52, label: 'the sun sank lower' },
      { x: 330, y: 140, r: 36, label: 'a gull flew off' },
      { x: 84, y: 268, r: 52, label: 'the lighthouse stripes turned teal' },
      { x: 331, y: 273, r: 38, label: 'the sail patch is gone' },
      { x: 305, y: 206, r: 34, label: 'the flag changed colour' },
      { x: 502, y: 396, r: 58, label: 'a little boat arrived' },
      { x: 566, y: 422, r: 36, label: 'the buoy turned gold' },
    ],
  },
  {
    id: 'garden',
    title: 'Level 3 · The Glass Garden',
    brief: 'Seven changes hide among the leaves.',
    seconds: 150,
    paint: paintGarden,
    differences: [
      { x: 300, y: 300, r: 58, label: 'the fountain blushes pink' },
      { x: 96, y: 300, r: 62, label: 'the apples were picked' },
      { x: 468, y: 416, r: 52, label: 'the cushion turned teal' },
      { x: 560, y: 456, r: 40, label: 'the watering can is gone' },
      { x: 300, y: 464, r: 66, label: 'the middle bed turned violet' },
      { x: 414, y: 118, r: 38, label: 'a butterfly left' },
      { x: 470, y: 162, r: 44, label: 'someone moved into the birdhouse' },
    ],
  },
];
