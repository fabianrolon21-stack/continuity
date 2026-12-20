// ═══════════════════════════════════════════════
// TOY SOUND: tiny Web Audio pops, boops and whirrs.
// Nothing is downloaded, nothing is stored on a server. Mute is local.
// ═══════════════════════════════════════════════

const MUTE_KEY = 'bison.toy.sound.v1';

let ctx = null;
let muted = null;
const listeners = new Set();

function readMuted() {
  if (muted !== null) return muted;
  try {
    muted = localStorage.getItem(MUTE_KEY) === 'off';
  } catch (e) {
    muted = false;
  }
  return muted;
}

export function isToySoundEnabled() {
  return !readMuted();
}

export function setToySoundEnabled(enabled) {
  muted = !enabled;
  try {
    localStorage.setItem(MUTE_KEY, enabled ? 'on' : 'off');
  } catch (e) {}
  listeners.forEach(fn => fn(enabled));
  if (enabled) pop();
}

export function subscribeToySound(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function audio() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!ctx) ctx = new Ctx();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function blip({ freq = 440, type = 'square', dur = 0.09, gain = 0.05, slideTo = null, delay = 0 }) {
  if (readMuted()) return;
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const vol = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  vol.gain.setValueAtTime(0.0001, start);
  vol.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  vol.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(vol).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export const pop = () => blip({ freq: 620, slideTo: 880, type: 'triangle', dur: 0.08, gain: 0.05 });
export const boop = () => blip({ freq: 320, slideTo: 220, type: 'sine', dur: 0.11, gain: 0.06 });
export const chime = () => {
  blip({ freq: 784, type: 'triangle', dur: 0.09, gain: 0.045 });
  blip({ freq: 1046, type: 'triangle', dur: 0.1, gain: 0.04, delay: 0.07 });
};
export const whirr = () => {
  blip({ freq: 180, slideTo: 300, type: 'sawtooth', dur: 0.14, gain: 0.035 });
  blip({ freq: 260, slideTo: 420, type: 'sawtooth', dur: 0.1, gain: 0.025, delay: 0.09 });
};
export const stamp = () => blip({ freq: 200, slideTo: 90, type: 'square', dur: 0.07, gain: 0.055 });

export const SOUNDS = Object.freeze({ pop, boop, chime, whirr, stamp });

// Optional haptic tap. Silently absent on desktop and on iOS Safari.
export function haptic(ms = 8) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  try { navigator.vibrate(ms); } catch (e) {}
}

export function playSound(name = 'pop') {
  const fn = SOUNDS[name];
  if (fn) fn();
}

// One call for a toy interaction: sound + optional haptic.
export function toyFeedback(name = 'pop', vibrate = 8) {
  playSound(name);
  haptic(vibrate);
}