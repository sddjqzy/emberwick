// Emberwick — render. One frame of the game: backdrop, characters, hotspots, panels, cursor.
// One job: take the state and paint it, nothing else.

import { PALETTE, VIEW } from './config.js';
import { paintRooftop, paintWorkshop, glow } from './art.js';
import { drawBram, drawCat, drawPigeon, drawWren } from './characters.js';
import { drawInventory } from './inventory.js';
import { drawCursor } from './input.js';
import { floorY } from './world.js';

/** A hotspot's shimmer: a soft ring that says "this can be used". */
function drawHotspotHints(ctx, state, time) {
  const list = state.scene === 'rooftop'
    ? [
      { x: 125, y: 560, r: 34 }, { x: 285, y: 215, r: 60 }, { x: 545, y: 420, r: 30 },
      { x: 900, y: 360, r: 70 }, { x: 1150, y: 200, r: 26 },
    ]
    : [
      { x: 116, y: 500, r: 40 }, { x: 210, y: 205, r: 60 }, { x: 460, y: 540, r: 44 },
      { x: 620, y: 615, r: 34 }, { x: 745, y: 570, r: 36 }, { x: 1020, y: 480, r: 44 },
    ];
  const pulse = 0.22 + 0.12 * Math.sin(time * 0.002);
  for (const h of list) {
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // The hovered hotspot answers back at once: a brighter outline and a glow.
  if (state.hover) {
    const s = state.hover.shape;
    ctx.save();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    if (s.kind === 'rect') {
      ctx.beginPath();
      ctx.roundRect(s.x - 6, s.y - 6, s.w + 12, s.h + 12, 10);
      ctx.stroke();
      glow(ctx, s.x + s.w / 2, s.y + s.h / 2, Math.max(s.w, s.h) * 0.4, '#ffca6a', 0.25);
    } else {
      glow(ctx, s.x, s.y, s.r + 24, '#ffca6a', 0.4);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawGoal(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,8,0.72)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 560, 44, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '600 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TONIGHT’S TASK', 30, 26);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(state.goal, 30, 44);
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d.active) return;
  const cur = d.current;
  ctx.save();
  ctx.fillStyle = 'rgba(16,11,6,0.92)';
  ctx.beginPath();
  ctx.roundRect(90, 612, 1100, 88, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(cur.who, 120, 622);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, cur.text, 1040);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 120, 644 + i * 24));
  const blink = Math.sin(state.time * 0.005) > 0 ? 1 : 0.25;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▾', 1160, 686);
  ctx.restore();
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,16,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('A POINT-AND-CLICK TALE', 640, 250);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText('Emberwick', 640, 300);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#d8c9a8';
  ctx.fillText('The Night the Grand Lantern Went Dark', 640, 350);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText('Click to explore. Talk to Bram. Find what the lantern needs —', 640, 420);
  ctx.fillText('and light her before the river boats turn for home.', 640, 446);
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 0.004);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('— Click to begin —', 640, 520);
  ctx.restore();
  ctx.restore();
}

function drawWinBanner(ctx, state) {
  if (!state.flags.won || state.dialogue.active) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,8,0.78)';
  ctx.beginPath();
  ctx.roundRect(140, 300, 560, 150, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('The lantern burns again.', 420, 340);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Emberwick wakes. A boat turns toward home.', 420, 386);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#cbb98f';
  ctx.fillText('Thank you for playing — refresh to light her again.', 420, 420);
  ctx.restore();
}

export function render(ctx, state) {
  const time = state.time;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.scene === 'rooftop') {
    paintRooftop(ctx, time, state.flags.lanternLit);
    drawPigeon(ctx, 545, 372, time);
  } else {
    paintWorkshop(ctx, time, !state.flags.flintTaken);
    drawCat(ctx, 620, 612, time);
    drawBram(ctx, 460, 640, state.flags.bramAwake, state.flags.spectaclesGiven, time);
  }
  drawHotspotHints(ctx, state, time);
  const w = state.wren;
  drawWren(ctx, w.x, floorY(state), w.facing, w.walking, time);
  drawGoal(ctx, state);
  drawDialogue(ctx, state);
  drawWinBanner(ctx, state);
  drawInventory(ctx, state.inv, state.hoverItem, time);
  drawCursor(ctx, state);
  if (!state.started) drawTitle(ctx, state);
}
