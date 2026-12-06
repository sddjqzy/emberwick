// Emberwick — sound. Every sound is synthesised with WebAudio; the game loads no audio files.
// One job: turn game moments into small tones and noises.

let ctx = null;
let master = null;
let windNodes = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return;
  }
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function tone(freq, dur, type = 'sine', vol = 0.18, when = 0, slideTo = null) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol = 0.12, filterFreq = 1200, when = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  step() { noiseBurst(0.05, 0.05, 300); },
  pickup() { tone(523, 0.1, 'sine', 0.16); tone(784, 0.16, 'sine', 0.16, 0.08); },
  pour() { noiseBurst(0.5, 0.09, 700); tone(220, 0.4, 'sine', 0.05, 0, 330); },
  creak() { tone(140, 0.5, 'sawtooth', 0.05, 0, 90); noiseBurst(0.4, 0.04, 500); },
  strike() { noiseBurst(0.09, 0.2, 3200); tone(1800, 0.08, 'square', 0.05); },
  talk() { tone(392, 0.09, 'triangle', 0.1); tone(330, 0.09, 'triangle', 0.08, 0.07); },
  wrong() { tone(196, 0.18, 'triangle', 0.12, 0, 147); },
  win() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'sine', 0.16, i * 0.12));
    tone(262, 1.2, 'sine', 0.08, 0.1);
  },
};

/** A soft looped wind for the rooftop; call once, it stays quiet and steady. */
export function startWind() {
  if (!ctx || !master || windNodes) return;
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  windNodes = { src, gain };
}

export function stopWind() {
  if (!windNodes) return;
  try { windNodes.src.stop(); } catch { /* already stopped */ }
  windNodes = null;
}
