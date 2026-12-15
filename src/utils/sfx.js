/* Tiny synthesised sound effects: no audio files to download. */
const KEY = 'cozy_be_muted';
let ctx = null;
let muted = false;
try {
  muted = window.localStorage.getItem(KEY) === '1';
} catch {
  // Storage unavailable: keep sound on for this session.
}

export const isMuted = () => muted;
export function setMuted(value) {
  muted = value;
  try {
    window.localStorage.setItem(KEY, value ? '1' : '0');
  } catch {
    // Preference simply is not remembered.
  }
}

// notes: [frequency, startOffset, duration]
const SOUNDS = {
  step: { type: 'triangle', gain: 0.025, notes: [[190, 0, 0.05]] },
  water: { type: 'sine', gain: 0.07, notes: [[880, 0, 0.09], [660, 0.08, 0.09], [990, 0.16, 0.12], [740, 0.25, 0.12]] },
  bloom: { type: 'sine', gain: 0.09, notes: [[523, 0, 0.16], [659, 0.1, 0.16], [784, 0.2, 0.18], [1047, 0.3, 0.35]] },
  good: { type: 'sine', gain: 0.09, notes: [[659, 0, 0.14], [988, 0.11, 0.28]] },
  bad: { type: 'sine', gain: 0.07, notes: [[330, 0, 0.16], [277, 0.13, 0.24]] },
  place: { type: 'triangle', gain: 0.09, notes: [[260, 0, 0.07], [390, 0.05, 0.1]] },
  door: { type: 'triangle', gain: 0.06, notes: [[294, 0, 0.1], [440, 0.09, 0.16]] },
  talk: { type: 'square', gain: 0.018, notes: [[740, 0, 0.06], [880, 0.08, 0.06], [660, 0.16, 0.08]] },
};

export function play(name) {
  const sound = SOUNDS[name];
  if (muted || !sound) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime;
    for (const [freq, at, dur] of sound.notes) {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = sound.type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(0, t0 + at);
      amp.gain.linearRampToValueAtTime(sound.gain, t0 + at + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
      osc.connect(amp).connect(ctx.destination);
      osc.start(t0 + at);
      osc.stop(t0 + at + dur + 0.02);
    }
  } catch {
    // Audio is optional.
  }
}
