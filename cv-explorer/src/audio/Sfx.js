const STORAGE_KEY = 'c60-cv:sound';

/**
 * A few synthesised sounds, no audio files. Off until the visitor turns it
 * on: a CV that starts making noise uninvited is a CV that gets closed.
 */
export class Sfx {
  constructor() {
    this.ctx = null;
    let stored = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    this.enabled = stored === 'on';
  }

  #context() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    try {
      window.localStorage.setItem(STORAGE_KEY, this.enabled ? 'on' : 'off');
    } catch {
      // Not persisted; fine.
    }
    if (this.enabled) this.tick();
    return this.enabled;
  }

  #tone(freq, start, duration, { type = 'sine', gain = 0.12 } = {}) {
    const ctx = this.#context();
    if (!ctx) return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  tick() {
    if (!this.enabled) return;
    this.#tone(880, 0, 0.08, { type: 'triangle', gain: 0.06 });
  }

  /** Rising three-note chime; `step` shifts it so each district has its own key. */
  found(step = 0) {
    if (!this.enabled) return;
    const base = 523.25 * Math.pow(2, step / 12);
    [0, 4, 7].forEach((semi, i) => this.#tone(base * Math.pow(2, semi / 12), i * 0.09, 0.5));
  }

  complete() {
    if (!this.enabled) return;
    [0, 4, 7, 12].forEach((semi) => this.#tone(392 * Math.pow(2, semi / 12), 0, 1.6, { gain: 0.07 }));
  }
}
