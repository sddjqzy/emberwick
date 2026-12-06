// Emberwick — words. Every line of dialogue and narration, and the queue that plays it.
// One job: what the characters say, and how Bram remembers what you have done.

export const LINES = {
  intro: [
    { who: 'Wren', text: 'The Grand Lantern is dark. The river boats turn for home at ten — and without her light, they won’t find the bend.' },
    { who: 'Wren', text: 'Bram will know what to do. He kept this light for sixty years.' },
  ],
  bramFirst: [
    { who: 'Bram', text: 'Hm? Wren, is that you? The Grand Lantern’s gone dark, child. Cold as a winter pond.' },
    { who: 'Bram', text: 'My eyes aren’t what they were. I can’t read the keeper’s manual without my spectacles — and I’ve lost the dratted things.' },
    { who: 'Bram', text: 'They were on the cat cushion last I saw them. Miso sits on everything I own.' },
  ],
  bramWaiting: [
    { who: 'Bram', text: 'No spectacles, no manual. Have a look by the cushion — Miso sits on everything I own.' },
  ],
  bramSpectacles: [
    { who: 'Bram', text: 'Ah — there they are! Put them on, put them on… There. Now let me see.' },
    { who: 'Bram', text: '“A dry wick drinks no flame. Soak it in lamp oil, then wake it with a true spark.”' },
    { who: 'Bram', text: 'Take the spare wick, child. And the flint striker is on my workbench — don’t lose it like I lost these.' },
  ],
  bramAfter: [
    { who: 'Bram', text: 'The wick, child — soak it in lamp oil first. A dry wick drinks no flame.' },
  ],
  bramLit: [
    { who: 'Bram', text: 'Look at her burn… Sixty years I kept that light, and tonight it’s yours.' },
  ],
  cat: [
    { who: 'Wren', text: 'Miso has claimed the good cushion. As is her right.' },
    { who: 'Miso', text: 'Mrrp. (Translation: the cushion is mine, the spectacles were under me, you’re welcome.)' },
  ],
  catSpectacles: [
    { who: 'Wren', text: 'There — under Miso’s paw. Bram’s spectacles!' },
    { who: 'Miso', text: 'Mrrp. (Translation: fine. Take them. The cushion stays mine.)' },
  ],
  examine: {
    window: 'Wren: The river’s out there somewhere, black as ink. No lantern, no boats.',
    barrel: 'Wren: Lamp oil, thick and gold. The barrel’s tap still turns.',
    workbench: 'Wren: Bram’s tools, each in its place. The flint striker is here — when I need it.',
    workbenchTaken: 'Wren: The flint striker’s gone — it’s in my pocket now.',
    doorLocked: 'Wren: The stair door is stuck fast. The old lock needs the brass key.',
    clock: 'Wren: Half past nine. The boats turn for home at ten.',
    pigeon: 'Wren: A roof pigeon, puffed up against the cold. It watches me like a tiny landlord.',
    vane: 'Wren: The weathervane points east — a fair wind for the boats, if the light returns.',
    lanternDark: 'Wren: Cold as a winter pond. The wick inside is dry as old paper.',
    lanternWick: 'Wren: The spare wick is in. Now it needs oil — a dry wick drinks no flame.',
    lanternOiled: 'Wren: The wick is soaked and ready. One true spark and she’ll burn.',
  },
  use: {
    keyOnDoor: 'Wren: The brass key turns with a clunk. The stair door swings open.',
    flaskOnBarrel: 'Wren: The flask gurgles full of lamp oil.',
    flaskOnBarrelFull: 'Wren: The flask is already full.',
    flaskOnLanternDry: 'Wren: The wick is dry — no, wait. The wick isn’t even in yet.',
    wickOnLantern: 'Wren: The spare wick slides into the lantern, snug as a secret.',
    oilOnLantern: 'Wren: Oil soaks up the wick, dark and gold.',
    flintOnLanternDry: 'Wren: Sparks skitter off the dry wick and die. It needs oil first.',
    flintOnLanternNoWick: 'Wren: Nothing to light — the lantern has no wick.',
    wrong: 'Wren: That won’t work here.',
    wrongItem: 'Wren: That’s not what this needs.',
    noItem: 'Wren: I need something for that first.',
  },
  win: [
    { who: 'Wren', text: 'The Grand Lantern burns again. Somewhere downriver, a boat turns toward home.' },
    { who: 'Bram', text: 'Sixty years I kept that light, and tonight it’s yours. Well done, lamp-lighter.' },
  ],
};

/** A small queue: lines play one at a time, advanced by click. */
export class Dialogue {
  constructor() {
    this.lines = [];
    this.index = 0;
  }

  get active() {
    return this.index < this.lines.length;
  }

  get current() {
    return this.active ? this.lines[this.index] : null;
  }

  say(lines) {
    this.lines = lines.slice();
    this.index = 0;
  }

  sayOne(who, text) {
    this.say([{ who, text }]);
  }

  advance() {
    if (this.active) this.index += 1;
  }

  clear() {
    this.lines = [];
    this.index = 0;
  }
}
