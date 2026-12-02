// 외부 음원 없이 WebAudio로 만드는 8bit 효과음. 기본값 OFF.
let ctx = null;
let enabled = false;

export function setSoundEnabled(on) {
  enabled = on;
  if (on && !ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function isSoundEnabled() {
  return enabled;
}

function tone(freq, start, dur, type = 'square', gain = 0.06) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  g.gain.setValueAtTime(gain, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.02);
}

const SOUNDS = {
  click: () => tone(660, 0, 0.08),
  arrive: () => {
    tone(523, 0, 0.1);
    tone(784, 0.09, 0.16);
  },
  goal: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.18));
  },
};

export function play(name) {
  if (!enabled || !ctx) return;
  SOUNDS[name]?.();
}
