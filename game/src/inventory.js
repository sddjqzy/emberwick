// Emberwick — inventory. The strip at the bottom of the screen and the objects in it.
// One job: what Wren carries, what is selected, and how the strip is drawn.

import { PALETTE, VIEW } from './config.js';

export const ITEMS = {
  key: { name: 'Brass Key', blurb: 'The old key to the stair door.' },
  flask: { name: 'Empty Flask', blurb: 'A brass flask, waiting for lamp oil.' },
  flaskFull: { name: 'Flask of Oil', blurb: 'Lamp oil, thick and gold.' },
  spectacles: { name: 'Spectacles', blurb: 'Bram’s spectacles, found under Miso.' },
  wick: { name: 'Spare Wick', blurb: 'A fresh wick for the Grand Lantern.' },
  flint: { name: 'Flint Striker', blurb: 'Steel and flint — a true spark.' },
};

const STRIP_Y = 712;
const SLOT = 64;
const GAP = 10;
const START_X = 24;

export class Inventory {
  constructor() {
    this.items = ['key', 'flask'];
    this.selected = null;
  }

  has(id) {
    return this.items.includes(id);
  }

  add(id) {
    if (!this.has(id)) this.items.push(id);
  }

  remove(id) {
    this.items = this.items.filter((i) => i !== id);
    if (this.selected === id) this.selected = null;
  }

  replace(oldId, newId) {
    const at = this.items.indexOf(oldId);
    if (at >= 0) this.items[at] = newId;
    if (this.selected === oldId) this.selected = newId;
  }

  slotRect(index) {
    return { x: START_X + index * (SLOT + GAP), y: STRIP_Y + 8, w: SLOT, h: SLOT };
  }

  itemAt(x, y) {
    for (let i = 0; i < this.items.length; i += 1) {
      const r = this.slotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return this.items[i];
    }
    return null;
  }
}

/** Draw one object inside its slot, in the game's flat painted style. */
function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2a2118';
  if (id === 'key') {
    ctx.strokeStyle = '#c9a35a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -6, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, 14);
    ctx.moveTo(10, 8);
    ctx.lineTo(14, 12);
    ctx.moveTo(13, 5);
    ctx.lineTo(17, 9);
    ctx.stroke();
  } else if (id === 'flask' || id === 'flaskFull') {
    ctx.fillStyle = '#b08a3e';
    ctx.beginPath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(6, -18);
    ctx.lineTo(6, -10);
    ctx.quadraticCurveTo(14, -2, 12, 8);
    ctx.quadraticCurveTo(10, 16, 0, 16);
    ctx.quadraticCurveTo(-10, 16, -12, 8);
    ctx.quadraticCurveTo(-14, -2, -6, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6b4a1e';
    ctx.stroke();
    if (id === 'flaskFull') {
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath();
      ctx.ellipse(0, 6, 8, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'spectacles') {
    ctx.strokeStyle = '#2a2118';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-9, 0, 8, 0, Math.PI * 2);
    ctx.arc(9, 0, 8, 0, Math.PI * 2);
    ctx.moveTo(-1, 0);
    ctx.lineTo(1, 0);
    ctx.moveTo(-17, -2);
    ctx.lineTo(-22, -6);
    ctx.moveTo(17, -2);
    ctx.lineTo(22, -6);
    ctx.stroke();
  } else if (id === 'wick') {
    ctx.strokeStyle = '#f3e3c2';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 14);
    ctx.quadraticCurveTo(0, -14, 14, -14);
    ctx.stroke();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(-2, -2);
    ctx.moveTo(2, 2);
    ctx.lineTo(8, -8);
    ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.lineTo(-2, -14);
    ctx.lineTo(16, -4);
    ctx.lineTo(6, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a4e54';
    ctx.stroke();
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(12, -10);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawInventory(ctx, inv, hoverItem, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,8,0.88)';
  ctx.fillRect(0, STRIP_Y, VIEW.width, VIEW.height - STRIP_Y);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, STRIP_Y, VIEW.width, 3);
  for (let i = 0; i < inv.items.length; i += 1) {
    const id = inv.items[i];
    const r = inv.slotRect(i);
    const isSel = inv.selected === id;
    const isHover = hoverItem === id;
    ctx.fillStyle = isSel ? '#4a3416' : '#2a2118';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = isSel ? PALETTE.gold : isHover ? '#c9a35a' : '#5a4630';
    ctx.lineWidth = isSel ? 3 : 2;
    ctx.stroke();
    if (isSel) {
      const pulse = 0.5 + 0.3 * Math.sin(time * 0.006);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
      ctx.stroke();
      ctx.restore();
    }
    drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2 + 2);
  }
  const label = inv.selected
    ? `${ITEMS[inv.selected].name} — click a hotspot to use it, or click it again to put it away.`
    : hoverItem
      ? `${ITEMS[hoverItem].name} — ${ITEMS[hoverItem].blurb}`
      : 'Click an object to pick it up, then click where it belongs.';
  ctx.fillStyle = '#cbb98f';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 24, STRIP_Y + 80);
  ctx.restore();
}
