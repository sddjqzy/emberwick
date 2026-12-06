// Emberwick — puzzles. The story's logic: what each hotspot does, what each object is for, and
// how Bram remembers what you have done. One job: decide what happens when Wren acts.

import { LINES } from './dialogue.js';
import { sfx, startWind, stopWind } from './audio.js';

export function currentGoal(state) {
  const f = state.flags;
  if (f.lanternLit) return 'done';
  if (f.lanternOiled) return 'light';
  if (f.spectaclesGiven && (f.flaskFilled || f.lanternWick)) return 'rooftop';
  if (f.spectaclesGiven && f.flintTaken) return 'oil';
  if (f.spectaclesGiven) return 'wick';
  if (f.metBram) return 'spectacles';
  return 'start';
}

/** What Bram says, depending on what you have done for him. He remembers. */
export function talkToBram(state, dialogue) {
  const f = state.flags;
  sfx.talk();
  f.bramAwake = true;
  if (f.lanternLit) {
    dialogue.say(LINES.bramLit);
    return;
  }
  if (f.spectaclesGiven) {
    dialogue.say(LINES.bramAfter);
    return;
  }
  if (!f.metBram) {
    f.metBram = true;
    dialogue.say(LINES.bramFirst);
    return;
  }
  if (state.inv.has('spectacles')) {
    f.spectaclesGiven = true;
    state.inv.remove('spectacles');
    state.inv.add('wick');
    dialogue.say(LINES.bramSpectacles);
    sfx.pickup();
    return;
  }
  dialogue.say(LINES.bramWaiting);
}

/** Examine a hotspot with empty hands: a line of narration. */
export function examine(state, id, dialogue) {
  const f = state.flags;
  const line = (text) => dialogue.sayOne('Wren', text);
  switch (id) {
    case 'window': line(LINES.examine.window); break;
    case 'barrel': line(LINES.examine.barrel); break;
    case 'workbench': line(f.flintTaken ? LINES.examine.workbenchTaken : LINES.examine.workbench); break;
    case 'clock': line(LINES.examine.clock); break;
    case 'pigeon': line(LINES.examine.pigeon); break;
    case 'vane': line(LINES.examine.vane); break;
    case 'lantern':
      line(f.lanternOiled ? LINES.examine.lanternOiled : f.lanternWick ? LINES.examine.lanternWick : LINES.examine.lanternDark);
      break;
    case 'cushion':
      if (!f.spectaclesFound) {
        f.spectaclesFound = true;
        state.inv.add('spectacles');
        dialogue.say(LINES.catSpectacles);
        sfx.pickup();
      } else {
        dialogue.say(LINES.cat);
      }
      break;
    default: line(LINES.use.wrong); break;
  }
}

/** Use the selected object on a hotspot. Returns 'stay' or { go: 'rooftop' | 'workshop' }. */
export function useItemOn(state, itemId, hotspotId, dialogue) {
  const f = state.flags;
  const say = (text) => dialogue.sayOne('Wren', text);
  const wrong = () => { sfx.wrong(); say(LINES.use.wrongItem); };

  if (hotspotId === 'door' && itemId === 'key') return enterDoor(state, dialogue);
  if (hotspotId === 'barrel' && itemId === 'flask') {
    if (f.flaskFilled) { say(LINES.use.flaskOnBarrelFull); return 'stay'; }
    f.flaskFilled = true;
    state.inv.replace('flask', 'flaskFull');
    sfx.pour();
    say(LINES.use.flaskOnBarrel);
    return 'stay';
  }
  if (hotspotId === 'lantern' && itemId === 'wick') {
    if (f.lanternWick) { wrong(); return 'stay'; }
    f.lanternWick = true;
    state.inv.remove('wick');
    sfx.click();
    say(LINES.use.wickOnLantern);
    return 'stay';
  }
  if (hotspotId === 'lantern' && itemId === 'flaskFull') {
    if (!f.lanternWick) { say(LINES.use.flaskOnLanternDry); return 'stay'; }
    if (f.lanternOiled) { wrong(); return 'stay'; }
    f.lanternOiled = true;
    state.inv.replace('flaskFull', 'flask');
    sfx.pour();
    say(LINES.use.oilOnLantern);
    return 'stay';
  }
  if (hotspotId === 'lantern' && itemId === 'flint') {
    if (!f.lanternWick) { say(LINES.use.flintOnLanternNoWick); return 'stay'; }
    if (!f.lanternOiled) { say(LINES.use.flintOnLanternDry); return 'stay'; }
    lightLantern(state, dialogue);
    return 'stay';
  }
  if (hotspotId === 'bram' && itemId === 'spectacles') {
    talkToBram(state, dialogue);
    return 'stay';
  }
  wrong();
  return 'stay';
}

export function lightLantern(state, dialogue) {
  const f = state.flags;
  f.lanternLit = true;
  f.won = true;
  state.inv.remove('flint');
  sfx.strike();
  setTimeout(() => sfx.win(), 350);
  dialogue.say(LINES.win);
}

/** The stair door: unlocked with the brass key, then it carries Wren to the roof. */
export function enterDoor(state, dialogue) {
  const f = state.flags;
  if (!f.doorUnlocked) {
    if (!state.inv.has('key')) {
      dialogue.sayOne('Wren', LINES.examine.doorLocked);
      return 'stay';
    }
    f.doorUnlocked = true;
    sfx.creak();
    dialogue.sayOne('Wren', LINES.use.keyOnDoor);
    return 'stay';
  }
  return goScene(state, 'rooftop');
}

/** Walk through the stairs: switch scene, keep the dialogue. */
export function goScene(state, scene) {
  state.scene = scene;
  state.wren.x = scene === 'rooftop' ? 150 : 150;
  state.wren.facing = 1;
  state.wren.walking = false;
  state.wren.targetX = null;
  state.wren.pending = null;
  if (scene === 'rooftop') {
    sfx.creak();
    startWind();
  } else {
    stopWind();
  }
  return 'stay';
}

/**
 * A click on a hotspot with empty hands. Returns 'stay', or { go } is never used here —
 * scene changes run through enterDoor / goScene above.
 */
export function actOnHotspot(state, hotspot, dialogue) {
  const id = hotspot.id;
  switch (id) {
    case 'bram':
      talkToBram(state, dialogue);
      return 'stay';
    case 'door':
      return enterDoor(state, dialogue);
    case 'stairs':
      sfx.creak();
      return goScene(state, 'workshop');
    case 'workbench':
      if (!state.flags.flintTaken && state.flags.spectaclesGiven) {
        state.flags.flintTaken = true;
        state.inv.add('flint');
        sfx.pickup();
        dialogue.sayOne('Wren', 'Wren: The flint striker — steel and flint. A true spark.');
      } else if (state.flags.flintTaken) {
        examine(state, id, dialogue);
      } else {
        dialogue.sayOne('Wren', 'Wren: Bram’s tools, each in its place. Best not to take things before I’ve asked.');
      }
      return 'stay';
    default:
      examine(state, id, dialogue);
      return 'stay';
  }
}
