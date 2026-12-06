// Emberwick — configuration: canvas size, palette, scene geometry and hotspot data.
// One job: every number the rest of the game agrees on lives here.

export const VIEW = { width: 1280, height: 800 };
export const FLOOR_WORKSHOP = 640;
export const FLOOR_ROOFTOP = 660;
export const WALK_SPEED = 280;

export const PALETTE = {
  ink: '#1c1410',
  parchment: '#f3e3c2',
  gold: '#e8b64c',
  ember: '#ff7a3c',
  teal: '#2e7f7a',
  wrenCoat: '#2f6f6a',
  scarf: '#c73e3a',
  bramHat: '#6b4a2f',
  nightTop: '#0d1b3e',
  nightBottom: '#274b73',
  workshopWallTop: '#7a5238',
  workshopWallBottom: '#4a2f1e',
  floorWood: '#5d3d24',
};

export const GOALS = {
  start: 'The Grand Lantern is dark. Ask Bram what to do.',
  spectacles: 'Find Bram’s spectacles so he can read the manual.',
  wick: 'Take the spare wick — and the flint striker from the workbench.',
  oil: 'Fill the flask at the oil barrel.',
  rooftop: 'Climb to the roof and tend the Grand Lantern.',
  light: 'Light the Grand Lantern before the boats turn for home.',
  done: 'The lantern burns again.',
};

/**
 * Hotspots, per scene. shape: {kind:'rect',x,y,w,h} or {kind:'circle',x,y,r}.
 * walkTo: the floor x Wren walks to before the action runs.
 * verb: what the cursor says — walk, look, talk, take, use, enter.
 */
export const HOTSPOTS = {
  workshop: [
    { id: 'door', label: 'Stair door to the roof', verb: 'enter', walkTo: 150, shape: { kind: 'rect', x: 52, y: 360, w: 128, h: 280 } },
    { id: 'window', label: 'Round window', verb: 'look', walkTo: 230, shape: { kind: 'circle', x: 210, y: 205, r: 95 } },
    { id: 'bram', label: 'Old Bram, the retired keeper', verb: 'talk', walkTo: 430, shape: { kind: 'rect', x: 375, y: 430, w: 165, h: 210 } },
    { id: 'cushion', label: 'Cat cushion', verb: 'look', walkTo: 620, shape: { kind: 'rect', x: 555, y: 585, w: 130, h: 60 } },
    { id: 'barrel', label: 'Oil barrel', verb: 'use', walkTo: 745, shape: { kind: 'rect', x: 695, y: 500, w: 100, h: 140 } },
    { id: 'workbench', label: 'Workbench', verb: 'take', walkTo: 1000, shape: { kind: 'rect', x: 865, y: 455, w: 330, h: 185 } },
  ],
  rooftop: [
    { id: 'stairs', label: 'Stairs back down', verb: 'enter', walkTo: 130, shape: { kind: 'rect', x: 55, y: 470, w: 140, h: 190 } },
    { id: 'clock', label: 'Clocktower face', verb: 'look', walkTo: 280, shape: { kind: 'circle', x: 285, y: 215, r: 85 } },
    { id: 'pigeon', label: 'A roof pigeon', verb: 'look', walkTo: 540, shape: { kind: 'circle', x: 545, y: 420, r: 45 } },
    { id: 'lantern', label: 'The Grand Lantern', verb: 'use', walkTo: 880, shape: { kind: 'rect', x: 815, y: 285, w: 170, h: 175 } },
    { id: 'vane', label: 'Weathervane', verb: 'look', walkTo: 1130, shape: { kind: 'circle', x: 1150, y: 205, r: 40 } },
  ],
};

export function hotspotAt(scene, x, y) {
  const list = HOTSPOTS[scene] ?? [];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    const s = h.shape;
    if (s.kind === 'rect' && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return h;
    if (s.kind === 'circle') {
      const dx = x - s.x;
      const dy = y - s.y;
      if (dx * dx + dy * dy <= s.r * s.r) return h;
    }
  }
  return null;
}
