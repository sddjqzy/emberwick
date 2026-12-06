// Emberwick — screenshot staging. The ?shot= scenes the maker photographs: each one sets the
// real game state to a moment worth showing, then the normal renderer paints it.
// One job: put the game into a photogenic state, deterministically.

import { HOTSPOTS } from './config.js';
import { LINES } from './dialogue.js';

function setHoverOn(state, scene, hotspotId, mouseOnHotspot = false) {
  const h = HOTSPOTS[scene].find((item) => item.id === hotspotId);
  if (!h) return;
  state.hover = h;
  const s = h.shape;
  // The pointer itself rests somewhere neutral while dialogue is open, so its label never
  // fights the words; with no dialogue it sits on the hotspot to show the cursor answering.
  state.mouse = mouseOnHotspot
    ? {
      x: s.kind === 'rect' ? s.x + s.w / 2 : s.x,
      y: s.kind === 'rect' ? s.y + s.h / 2 : s.y,
      inside: true,
    }
    : { x: 640, y: 470, inside: true };
}

function beginShot(state, scene) {
  state.started = true;
  state.scene = scene;
  state.dialogue.clear();
  state.time = 3000;
  state.wren.walking = false;
  state.wren.targetX = null;
  state.wren.pending = null;
}

export function stageShot(name, state) {
  if (name === 'rooftop') {
    beginShot(state, 'rooftop');
    state.flags.metBram = true;
    state.flags.bramAwake = true;
    state.flags.spectaclesGiven = true;
    state.flags.flintTaken = true;
    state.flags.flaskFilled = true;
    state.flags.doorUnlocked = true;
    state.wren.x = 830;
    state.wren.facing = 1;
    state.inv.items = ['key', 'flaskFull', 'wick', 'flint'];
    setHoverOn(state, 'rooftop', 'lantern', true);
    return;
  }
  if (name === 'dialogue') {
    beginShot(state, 'workshop');
    state.flags.metBram = true;
    state.flags.bramAwake = true;
    state.flags.spectaclesGiven = true;
    state.wren.x = 600;
    state.wren.facing = -1;
    state.inv.items = ['key', 'flask', 'wick'];
    state.dialogue.say(LINES.bramSpectacles);
    state.dialogue.index = 1;
    setHoverOn(state, 'workshop', 'bram');
    return;
  }
  if (name === 'finale') {
    beginShot(state, 'rooftop');
    state.flags.metBram = true;
    state.flags.bramAwake = true;
    state.flags.spectaclesGiven = true;
    state.flags.flintTaken = true;
    state.flags.flaskFilled = true;
    state.flags.lanternWick = true;
    state.flags.lanternOiled = true;
    state.flags.lanternLit = true;
    state.flags.won = true;
    state.flags.doorUnlocked = true;
    state.wren.x = 830;
    state.wren.facing = 1;
    state.inv.items = ['key', 'flask'];
    return;
  }
  // Default: the cover. Workshop, Bram telling Wren the lantern is dark, workbench glowing.
  beginShot(state, 'workshop');
  state.flags.bramAwake = true;
  state.wren.x = 600;
  state.wren.facing = -1;
  state.dialogue.say(LINES.bramFirst);
  setHoverOn(state, 'workshop', 'workbench');
}
