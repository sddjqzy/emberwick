// Emberwick — world. The game's state and its update step: Wren walks, then acts.
// One job: hold the whole game in one object and move it forward in time.

import { FLOOR_ROOFTOP, FLOOR_WORKSHOP, GOALS, WALK_SPEED, hotspotAt } from './config.js';
import { Dialogue } from './dialogue.js';
import { Inventory } from './inventory.js';
import { actOnHotspot, currentGoal, useItemOn } from './puzzles.js';
import { sfx } from './audio.js';

export function newState() {
  return {
    scene: 'workshop',
    started: false,
    time: 0,
    flags: {
      metBram: false,
      bramAwake: false,
      spectaclesFound: false,
      spectaclesGiven: false,
      flintTaken: false,
      flaskFilled: false,
      lanternWick: false,
      lanternOiled: false,
      lanternLit: false,
      doorUnlocked: false,
      won: false,
    },
    wren: { x: 640, facing: -1, walking: false, targetX: null, pending: null, stepAt: 0 },
    inv: new Inventory(),
    dialogue: new Dialogue(),
    hover: null,
    hoverItem: null,
    mouse: { x: 0, y: 0, inside: false },
    goal: GOALS.start,
  };
}

export function floorY(state) {
  return state.scene === 'rooftop' ? FLOOR_ROOFTOP : FLOOR_WORKSHOP;
}

/** Wren's walk: step toward targetX, play a footstep now and then, run pending on arrival. */
export function update(state, dt) {
  state.time += dt * 1000;
  const w = state.wren;
  if (w.targetX !== null) {
    const dx = w.targetX - w.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      w.x = w.targetX;
      w.targetX = null;
      w.walking = false;
      const pending = w.pending;
      w.pending = null;
      if (pending) pending();
    } else {
      w.x += Math.sign(dx) * step;
      w.facing = Math.sign(dx);
      w.walking = true;
      if (state.time - w.stepAt > 340) {
        w.stepAt = state.time;
        sfx.step();
      }
    }
  }
  state.goal = GOALS[currentGoal(state)] ?? GOALS.start;
}

/** Point the mouse at the scene: work out what it hovers, for the cursor and labels. */
export function setHover(state, x, y, inside) {
  state.mouse = { x, y, inside };
  if (!inside || !state.started) {
    state.hover = null;
    state.hoverItem = null;
    return;
  }
  if (state.dialogue.active) {
    state.hover = null;
    state.hoverItem = null;
    return;
  }
  state.hoverItem = state.inv.itemAt(x, y);
  state.hover = state.hoverItem ? null : hotspotAt(state.scene, x, y);
}

/**
 * A click in scene coordinates. Dialogue advances first; inventory clicks select;
 * hotspot clicks walk Wren there and then act; anywhere else, Wren walks there.
 */
export function click(state, x, y) {
  if (!state.started) {
    state.started = true;
    state.dialogue.say([
      { who: 'Wren', text: 'The Grand Lantern is dark. The river boats turn for home at ten — and without her light, they won’t find the bend.' },
      { who: 'Wren', text: 'Bram will know what to do. He kept this light for sixty years.' },
    ]);
    return;
  }
  if (state.dialogue.active) {
    state.dialogue.advance();
    return;
  }
  const item = state.inv.itemAt(x, y);
  if (item) {
    state.inv.selected = state.inv.selected === item ? null : item;
    sfx.click();
    return;
  }
  const hotspot = hotspotAt(state.scene, x, y);
  const w = state.wren;
  if (hotspot) {
    const selected = state.inv.selected;
    w.targetX = hotspot.walkTo;
    w.pending = () => {
      if (selected) {
        useItemOn(state, selected, hotspot.id, state.dialogue);
        state.inv.selected = null;
      } else {
        actOnHotspot(state, hotspot, state.dialogue);
      }
    };
    return;
  }
  // Empty floor: just walk there.
  const floor = floorY(state);
  if (y > floor - 120 && y < 712) {
    w.targetX = Math.max(60, Math.min(1220, x));
    w.pending = null;
  }
}
