// Emberwick — input. Mouse and keyboard, translated into scene coordinates.
// One job: turn pointer events into world clicks and hover, and draw the cursor that answers back.

import { VIEW } from './config.js';
import { click, setHover } from './world.js';

/** Map a client point on the canvas to the 1280×800 scene, letterboxed. */
export function toScene(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
  const ox = (rect.width - VIEW.width * scale) / 2;
  const oy = (rect.height - VIEW.height * scale) / 2;
  return {
    x: (clientX - rect.left - ox) / scale,
    y: (clientY - rect.top - oy) / scale,
    inside: clientX >= rect.left + ox && clientX <= rect.left + ox + VIEW.width * scale
      && clientY >= rect.top + oy && clientY <= rect.top + oy + VIEW.height * scale,
  };
}

export function attachInput(canvas, state) {
  canvas.addEventListener('pointermove', (e) => {
    const p = toScene(canvas, e.clientX, e.clientY);
    setHover(state, p.x, p.y, p.inside);
  });
  canvas.addEventListener('pointerleave', () => setHover(state, 0, 0, false));
  canvas.addEventListener('pointerdown', (e) => {
    const p = toScene(canvas, e.clientX, e.clientY);
    if (p.inside) click(state, p.x, p.y);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      if (state.dialogue.active) state.dialogue.advance();
    }
    if (e.key === 'Escape') state.inv.selected = null;
  });
}

/** A 16×16 verb icon drawn with canvas shapes. */
function drawVerbIcon(ctx, verb, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f3e3c2';
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 1.5;
  if (verb === 'walk') {
    ctx.beginPath();
    ctx.ellipse(4, 5, 3, 5, 0.2, 0, Math.PI * 2);
    ctx.ellipse(11, 11, 3, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (verb === 'look') {
    ctx.beginPath();
    ctx.ellipse(8, 8, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a2118';
    ctx.beginPath();
    ctx.arc(8, 8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (verb === 'talk') {
    ctx.beginPath();
    ctx.roundRect(0, 1, 16, 11, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, 12);
    ctx.lineTo(6, 17);
    ctx.lineTo(9, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a2118';
    for (const dx of [4, 8, 12]) {
      ctx.beginPath();
      ctx.arc(dx, 6.5, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (verb === 'take') {
    ctx.beginPath();
    ctx.arc(8, 8, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(8, 14);
    ctx.moveTo(2, 8);
    ctx.lineTo(14, 8);
    ctx.stroke();
  } else if (verb === 'use') {
    ctx.beginPath();
    ctx.arc(8, 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a2118';
    ctx.beginPath();
    ctx.arc(8, 8, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f3e3c2';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(8 + Math.cos(a) * 5, 8 + Math.sin(a) * 5);
      ctx.lineTo(8 + Math.cos(a) * 8, 8 + Math.sin(a) * 8);
      ctx.stroke();
    }
  } else if (verb === 'enter') {
    ctx.beginPath();
    ctx.moveTo(3, 1);
    ctx.lineTo(3, 15);
    ctx.lineTo(13, 15);
    ctx.lineTo(13, 1);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5, 8);
    ctx.lineTo(11, 8);
    ctx.moveTo(9, 5);
    ctx.lineTo(12, 8);
    ctx.lineTo(9, 11);
    ctx.stroke();
  }
  ctx.restore();
}

const CURSOR_VERBS = {
  walk: 'walk',
  look: 'look',
  talk: 'talk',
  take: 'take',
  use: 'use',
  enter: 'enter',
};

/** The cursor: a small brass pointer that says what will answer back. */
export function drawCursor(ctx, state) {
  if (!state.mouse.inside || !state.started) return;
  const { x, y } = state.mouse;
  let verb = 'walk';
  let label = '';
  if (state.dialogue.active) {
    verb = 'talk';
    label = 'Continue';
  } else if (state.hoverItem) {
    verb = 'take';
    label = state.hoverItem;
  } else if (state.hover) {
    verb = CURSOR_VERBS[state.hover.verb] ?? 'walk';
    label = state.hover.label;
  }
  if (state.inv.selected && state.hover) verb = 'use';
  ctx.save();
  ctx.translate(x, y);
  // Pointer.
  ctx.fillStyle = '#f3e3c2';
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 20);
  ctx.lineTo(5, 15);
  ctx.lineTo(9, 23);
  ctx.lineTo(12, 21);
  ctx.lineTo(8, 13);
  ctx.lineTo(14, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Verb badge: a small drawn icon, never an emoji font.
  drawVerbIcon(ctx, verb, 18, 4);
  // Hotspot label.
  if (label) {
    ctx.font = '600 13px Georgia, serif';
    const w = ctx.measureText(label).width + 14;
    ctx.fillStyle = 'rgba(20,14,8,0.92)';
    ctx.beginPath();
    ctx.roundRect(16, 24, w, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9a35a';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f3e3c2';
    ctx.fillText(label, 23, 29);
  }
  ctx.restore();
}
