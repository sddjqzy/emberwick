// Emberwick — painted art. Every backdrop is drawn in code: layered gradients, soft shapes and
// speckles, no image files. One job: make each scene read as a painting with one clear focal point.

import { PALETTE, VIEW } from './config.js';

/** Deterministic speckle field, so the paint never shimmers between frames. */
function speckles(ctx, seed, count, x, y, w, h, colour, alpha) {
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i += 1) {
    const px = x + rnd() * w;
    const py = y + rnd() * h;
    const r = 0.6 + rnd() * 1.8;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function vGrad(ctx, y0, y1, top, bottom) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}

function plankFloor(ctx, y0, y1, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(0, y0, VIEW.width, y1 - y0);
  ctx.fillStyle = dark;
  for (let y = y0 + 26; y < y1; y += 30) ctx.fillRect(0, y, VIEW.width, 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let x = 40; x < VIEW.width; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + 18, y1);
    ctx.stroke();
  }
  speckles(ctx, 41, 160, 0, y0, VIEW.width, y1 - y0, '#2a1a0e', 0.16);
}

function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stars(ctx, seed, count, yMax) {
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = rnd() * VIEW.width;
    const y = rnd() * yMax;
    const r = 0.5 + rnd() * 1.4;
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A hanging paper lantern, lit from within. */
function paperLantern(ctx, x, y, r, lit) {
  ctx.save();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - r - 26);
  ctx.lineTo(x, y - r);
  ctx.stroke();
  if (lit) glow(ctx, x, y, r * 2.4, '#ffb45e', 0.5);
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, lit ? '#ffe6a8' : '#d8c9a8');
  g.addColorStop(1, lit ? '#f2a541' : '#9a8a68');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.55)';
  ctx.lineWidth = 1.5;
  for (const dy of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y + dy * r, r * 0.8, r * 0.22, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(x - 5, y + r - 2, 10, 6);
  ctx.restore();
}

function moon(ctx, x, y, r) {
  glow(ctx, x, y, r * 2.6, '#fdf3cf', 0.55);
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r);
  g.addColorStop(0, '#fff8dd');
  g.addColorStop(1, '#e8d49a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,160,100,0.5)';
  for (const [dx, dy, dr] of [[-14, 8, 7], [12, -12, 5], [16, 14, 6]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, dr, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The workshop interior. Focal point: the round moonlit window above Bram's chair. */
export function paintWorkshop(ctx, time, flintOnBench) {
  ctx.fillStyle = vGrad(ctx, 0, 640, PALETTE.workshopWallTop, PALETTE.workshopWallBottom);
  ctx.fillRect(0, 0, VIEW.width, 640);
  // Timber beams.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(0, 120, VIEW.width, 16);
  ctx.fillRect(0, 330, VIEW.width, 12);
  for (const x of [300, 640, 980]) ctx.fillRect(x, 0, 18, 640);
  speckles(ctx, 7, 220, 0, 0, VIEW.width, 640, '#2a1a0e', 0.12);

  // Round moonlit window.
  ctx.save();
  ctx.beginPath();
  ctx.arc(210, 205, 95, 0, Math.PI * 2);
  ctx.clip();
  const wg = ctx.createLinearGradient(0, 110, 0, 300);
  wg.addColorStop(0, '#1d3a6e');
  wg.addColorStop(1, '#7fa8c9');
  ctx.fillStyle = wg;
  ctx.fillRect(115, 110, 190, 190);
  moon(ctx, 235, 175, 26);
  ctx.fillStyle = '#0d1b3e';
  ctx.beginPath();
  ctx.moveTo(115, 300);
  ctx.lineTo(180, 240);
  ctx.lineTo(250, 300);
  ctx.lineTo(305, 262);
  ctx.lineTo(305, 300);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#2e1c0c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(210, 205, 95, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(210, 110);
  ctx.lineTo(210, 300);
  ctx.moveTo(115, 205);
  ctx.lineTo(305, 205);
  ctx.stroke();
  glow(ctx, 210, 205, 150, '#9dbfe0', 0.16);

  // Hanging lanterns.
  paperLantern(ctx, 560, 130, 30, true);
  paperLantern(ctx, 1080, 110, 24, true);

  // Stair door, left.
  ctx.fillStyle = '#4a2f1a';
  ctx.beginPath();
  ctx.moveTo(52, 640);
  ctx.lineTo(52, 420);
  ctx.quadraticCurveTo(116, 350, 180, 420);
  ctx.lineTo(180, 640);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e1c0c';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(66, 430, 100, 210);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 470; y < 640; y += 42) {
    ctx.beginPath();
    ctx.moveTo(66, y);
    ctx.lineTo(166, y);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(152, 540, 7, 0, Math.PI * 2);
  ctx.fill();

  // Rug.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 700, 260, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 700, 225, 26, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Oil barrel.
  ctx.fillStyle = '#5d3d24';
  ctx.beginPath();
  ctx.moveTo(700, 520);
  ctx.quadraticCurveTo(695, 580, 700, 640);
  ctx.lineTo(790, 640);
  ctx.quadraticCurveTo(795, 580, 790, 520);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e1c0c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#c9a35a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(697, 545);
  ctx.quadraticCurveTo(745, 552, 793, 545);
  ctx.moveTo(697, 605);
  ctx.quadraticCurveTo(745, 612, 793, 605);
  ctx.stroke();
  ctx.fillStyle = '#2e1c0c';
  ctx.beginPath();
  ctx.arc(745, 512, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(735, 498, 20, 12);

  // Workbench with tools.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(865, 480, 330, 26);
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(880, 506, 16, 134);
  ctx.fillRect(1164, 506, 16, 134);
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(900, 452, 60, 10);
  ctx.fillRect(925, 440, 10, 14);
  ctx.fillStyle = '#b0483e';
  ctx.beginPath();
  ctx.arc(990, 468, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(1030, 466, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8c9a8';
  ctx.fillRect(1075, 455, 90, 24);
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 2;
  ctx.strokeRect(1075, 455, 90, 24);
  // The flint striker, when still on the bench, glints.
  if (flintOnBench) {
    const tw = 0.6 + 0.4 * Math.sin(time * 0.003);
    glow(ctx, 950, 462, 26 + 10 * tw, '#ffe9a8', 0.35 + 0.2 * tw);
  }

  // Armchair for Bram.
  ctx.fillStyle = '#5a2e3a';
  ctx.beginPath();
  ctx.moveTo(380, 640);
  ctx.lineTo(380, 500);
  ctx.quadraticCurveTo(380, 445, 440, 445);
  ctx.lineTo(500, 445);
  ctx.quadraticCurveTo(545, 445, 545, 500);
  ctx.lineTo(545, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e3a46';
  ctx.fillRect(395, 560, 135, 26);
  ctx.fillStyle = '#c9a35a';
  ctx.fillRect(380, 520, 14, 60);
  ctx.fillRect(531, 520, 14, 60);

  // Cat cushion.
  ctx.fillStyle = '#2e5f6e';
  ctx.beginPath();
  ctx.ellipse(620, 622, 72, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a7a8a';
  ctx.beginPath();
  ctx.ellipse(620, 614, 60, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  plankFloor(ctx, 640, VIEW.height, PALETTE.floorWood, '#2a1a0e');
}

/** The rooftop. Focal point: the Grand Lantern on its pole, dark until lit. */
export function paintRooftop(ctx, time, lit) {
  const skyTop = lit ? '#2a2a55' : PALETTE.nightTop;
  const skyBottom = lit ? '#8a5a7a' : PALETTE.nightBottom;
  ctx.fillStyle = vGrad(ctx, 0, 660, skyTop, skyBottom);
  ctx.fillRect(0, 0, VIEW.width, 660);
  stars(ctx, 99, 130, 420);
  moon(ctx, 1080, 130, 44);

  // Distant rooftops, layered silhouettes.
  ctx.fillStyle = '#16294d';
  const far = [[0, 430, 220, 60], [200, 400, 260, 90], [430, 445, 200, 45], [900, 420, 200, 70], [1080, 440, 200, 50]];
  for (const [x, y, w, h] of far) {
    ctx.beginPath();
    ctx.moveTo(x, 660);
    ctx.lineTo(x, y + 30);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w, y + 30);
    ctx.lineTo(x + w, 660);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#1d3560';
  const near = [[120, 480, 300, 80], [700, 500, 260, 60], [1020, 490, 260, 70]];
  for (const [x, y, w, h] of near) {
    ctx.beginPath();
    ctx.moveTo(x, 660);
    ctx.lineTo(x, y + 34);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w, y + 34);
    ctx.lineTo(x + w, 660);
    ctx.closePath();
    ctx.fill();
  }
  // Warm windows in the town below.
  ctx.fillStyle = '#ffca6a';
  let s = 31;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 26; i += 1) {
    const x = 30 + rnd() * 1220;
    const y = 520 + rnd() * 110;
    ctx.globalAlpha = 0.5 + rnd() * 0.5;
    ctx.fillRect(x, y, 8, 11);
  }
  ctx.globalAlpha = 1;

  // Clocktower wall and face.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(180, 120, 210, 540);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(180, 120, 210, 18);
  ctx.fillStyle = '#f3e3c2';
  ctx.beginPath();
  ctx.arc(285, 215, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = '#1c1410';
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(285 + Math.sin(a) * 66, 215 - Math.cos(a) * 66, i % 3 === 0 ? 5 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Half past nine.
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(285, 215);
  ctx.lineTo(285 - 40, 215);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(285, 215);
  ctx.lineTo(285, 215 + 52);
  ctx.stroke();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(285, 215, 6, 0, Math.PI * 2);
  ctx.fill();

  // Chimney with drifting smoke.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(505, 380, 70, 280);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(495, 368, 90, 18);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#cfd8e6';
  for (let i = 0; i < 4; i += 1) {
    const ph = (time * 0.0004 + i * 0.25) % 1;
    const sx = 540 + Math.sin(ph * 9) * 26 - ph * 30;
    const sy = 360 - ph * 150;
    ctx.beginPath();
    ctx.arc(sx, sy, 10 + ph * 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Stairs down, left.
  ctx.fillStyle = '#1d1712';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(55 + i * 8, 560 + i * 26, 130 - i * 16, 22);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(60, 640);
  ctx.lineTo(60, 480);
  ctx.lineTo(190, 480);
  ctx.stroke();

  // Weathervane.
  ctx.strokeStyle = '#c9a35a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1150, 250);
  ctx.lineTo(1150, 150);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(1115, 168);
  ctx.lineTo(1150, 150);
  ctx.lineTo(1150, 186);
  ctx.lineTo(1185, 168);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1150, 150, 6, 0, Math.PI * 2);
  ctx.fill();

  // The Grand Lantern on its pole.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(892, 430, 16, 230);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(860, 640, 80, 20);
  if (lit) glow(ctx, 900, 375, 260, '#ffb45e', 0.75);
  ctx.fillStyle = '#1d1712';
  ctx.beginPath();
  ctx.moveTo(868, 285);
  ctx.lineTo(932, 285);
  ctx.lineTo(920, 265);
  ctx.lineTo(880, 265);
  ctx.closePath();
  ctx.fill();
  const glass = ctx.createLinearGradient(820, 0, 975, 0);
  if (lit) {
    glass.addColorStop(0, '#ffdf8a');
    glass.addColorStop(0.5, '#fff3c0');
    glass.addColorStop(1, '#ffb45e');
  } else {
    glass.addColorStop(0, '#2c3d55');
    glass.addColorStop(0.5, '#46586e');
    glass.addColorStop(1, '#2c3d55');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(822, 290, 156, 130);
  ctx.strokeStyle = '#1d1712';
  ctx.lineWidth = 6;
  ctx.strokeRect(822, 290, 156, 130);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(900, 290);
  ctx.lineTo(900, 420);
  ctx.moveTo(822, 355);
  ctx.lineTo(978, 355);
  ctx.stroke();
  if (lit) {
    ctx.fillStyle = '#fff8dd';
    ctx.beginPath();
    ctx.ellipse(900, 360, 16, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, 900, 360, 90, '#ffe9a8', 0.6);
  } else {
    ctx.fillStyle = '#1c1410';
    ctx.fillRect(888, 330, 24, 60);
  }
  ctx.fillStyle = '#1d1712';
  ctx.fillRect(815, 420, 170, 14);

  plankFloor(ctx, 660, VIEW.height, '#3a2a1a', '#17100a');
  // Roof edge highlight.
  ctx.fillStyle = 'rgba(255,200,110,0.25)';
  ctx.fillRect(0, 660, VIEW.width, 3);
  if (lit) {
    ctx.fillStyle = 'rgba(255,190,90,0.14)';
    ctx.fillRect(0, 660, VIEW.width, 140);
  }
}

export { glow, speckles };
