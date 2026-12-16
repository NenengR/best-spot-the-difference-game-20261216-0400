// audio.js: tiny WebAudio synth for The Twin Carriage. No audio files, no
// network: every sound is an oscillator with an envelope, created lazily on
// the first user gesture so the browser autoplay policy is respected.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

// A found difference: a bright two-note chime that climbs with the combo.
export function chime(combo) {
  const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
  tone(base, 0.22, 'sine', 0.16);
  tone(base * 1.5, 0.3, 'sine', 0.13, 0.07);
  tone(base * 2, 0.36, 'triangle', 0.07, 0.14);
}

// A wrong click: a low, soft thud, costly but never harsh.
export function thud() {
  tone(150, 0.2, 'triangle', 0.18, 0, 82);
}

export function hintPing() {
  tone(1180, 0.34, 'sine', 0.09);
  tone(1180, 0.34, 'sine', 0.06, 0.22);
}

export function tick() {
  tone(980, 0.07, 'square', 0.045);
}

// Carriage cleared: a little conductor-whistle arpeggio.
export function fanfare() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, 0.34, 'triangle', 0.14, i * 0.11));
  tone(1319, 0.55, 'sine', 0.1, 0.48);
}

export function fail() {
  tone(392, 0.3, 'triangle', 0.13);
  tone(330, 0.34, 'triangle', 0.13, 0.18);
  tone(262, 0.55, 'triangle', 0.13, 0.38);
}

// The train itself: a soft two-tone whistle for the title screen button.
export function whistle() {
  tone(740, 0.5, 'sine', 0.07);
  tone(554, 0.5, 'sine', 0.07);
  tone(740, 0.7, 'sine', 0.06, 0.42);
  tone(554, 0.7, 'sine', 0.06, 0.42);
}
