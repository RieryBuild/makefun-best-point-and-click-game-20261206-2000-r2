// audio.js — procedural WebAudio: no audio files, everything is synthesized
// on first user gesture (browsers block audio before interaction).
// Hearth crackle, cauldron bubbles, firefly chime, fox yip, page turn,
// success triad. All short, quiet, and stoppable.
let ctx = null;
let master = null;

function ensure() {
  if (ctx) {
    // Autoplay policy can leave the context suspended after creation.
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    return true;
  } catch {
    return false;
  }
}

function tone(freq, dur, type = 'sine', vol = 0.5, slideTo = null, delay = 0) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g);
  g.connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start(t0);
}

// Named sounds (called by input.js on actions).
export const sfx = {
  unlock() { ensure(); }, // call on first pointer gesture to create the context
  click() { tone(660, 0.06, 'triangle', 0.25); },
  page() { noiseBurst(0.18, 0.3, 2400); },
  fire() { noiseBurst(0.5, 0.35, 900); tone(180, 0.4, 'sawtooth', 0.08, 90); },
  bubble() { tone(220, 0.12, 'sine', 0.3, 330); tone(330, 0.1, 'sine', 0.2, 440, 0.08); },
  chime() { tone(880, 0.5, 'sine', 0.3); tone(1320, 0.6, 'sine', 0.2, null, 0.1); },
  yip() { tone(700, 0.09, 'square', 0.16, 1050); tone(1050, 0.08, 'square', 0.12, 1400, 0.09); },
  take() { tone(520, 0.08, 'triangle', 0.3); tone(780, 0.1, 'triangle', 0.25, null, 0.07); },
  stir() { tone(300, 0.07, 'sine', 0.25, 380); noiseBurst(0.08, 0.12, 1200); },
  success() {
    tone(523, 0.35, 'sine', 0.3);
    tone(659, 0.35, 'sine', 0.3, null, 0.12);
    tone(784, 0.5, 'sine', 0.3, null, 0.24);
  },
  refuse() { tone(220, 0.15, 'sine', 0.25, 180); },
  step() { noiseBurst(0.05, 0.08, 500); },
};
