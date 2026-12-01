// Tiny synthesized sound effects, no audio files: a plip for planting,
// a splash for watering, a pop for harvest. One clear job: sounds.

let audioCtx = null;

function ensureAudio(muted) {
  if (muted) return null;
  if (typeof window === 'undefined' || !window.AudioContext) return null;
  if (!audioCtx) {
    try {
      audioCtx = new window.AudioContext();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function blip(freq, duration, type, volume, when = 0) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, audioCtx.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + when + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(audioCtx.currentTime + when);
  osc.stop(audioCtx.currentTime + when + duration);
}

export function playPlant(muted) {
  if (!ensureAudio(muted)) return;
  blip(520, 0.12, 'sine', 0.12);
  blip(780, 0.1, 'sine', 0.08, 0.06);
}

export function playWater(muted) {
  if (!ensureAudio(muted)) return;
  blip(300, 0.18, 'triangle', 0.1);
  blip(240, 0.2, 'triangle', 0.08, 0.08);
}

export function playHarvest(muted) {
  if (!ensureAudio(muted)) return;
  blip(660, 0.1, 'sine', 0.12);
  blip(990, 0.14, 'sine', 0.1, 0.07);
}

export function playCoin(muted) {
  if (!ensureAudio(muted)) return;
  blip(880, 0.09, 'square', 0.05);
  blip(1320, 0.12, 'square', 0.05, 0.06);
}

export function playDay(muted) {
  if (!ensureAudio(muted)) return;
  blip(440, 0.12, 'sine', 0.08);
  blip(554, 0.12, 'sine', 0.08, 0.09);
  blip(659, 0.16, 'sine', 0.08, 0.18);
}
