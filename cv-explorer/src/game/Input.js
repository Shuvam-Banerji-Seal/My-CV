/**
 * Turns keys and touches into one driving intent: throttle and steer in
 * [-1, 1] plus boost. Keyboard steering ramps rather than snapping, so a tap
 * of A nudges and a hold carves.
 */
const DRIVE_KEYS = new Set([
  'w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'
]);

export class Input {
  constructor() {
    this.keys = new Set();
    this.enabled = true;
    this.steerRamp = 0;
    this.touch = { active: false, x: 0, y: 0, boost: false };

    this._down = (e) => {
      const key = e.key.toLowerCase();
      if (!this.enabled || !DRIVE_KEYS.has(key)) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, [contenteditable]')) return;
      if (key.startsWith('arrow')) e.preventDefault();
      this.keys.add(key);
    };
    this._up = (e) => this.keys.delete(e.key.toLowerCase());
    this._blur = () => this.keys.clear();

    window.addEventListener('keydown', this._down);
    window.addEventListener('keyup', this._up);
    window.addEventListener('blur', this._blur);
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.keys.clear();
      this.touch.active = false;
      this.touch.boost = false;
    }
  }

  /** Set by the on-screen joystick: x = steer (right positive), y = throttle. */
  setTouch(x, y, active) {
    this.touch.x = x;
    this.touch.y = y;
    this.touch.active = active;
  }

  setTouchBoost(on) {
    this.touch.boost = on;
  }

  read(dt) {
    if (!this.enabled) {
      this.steerRamp = 0;
      return { throttle: 0, steer: 0, boost: false };
    }
    const k = this.keys;
    let throttle = 0;
    if (k.has('w') || k.has('arrowup')) throttle += 1;
    if (k.has('s') || k.has('arrowdown')) throttle -= 1;

    let steerTarget = 0;
    if (k.has('a') || k.has('arrowleft')) steerTarget += 1;
    if (k.has('d') || k.has('arrowright')) steerTarget -= 1;
    const rate = steerTarget === 0 ? 10 : 5;
    this.steerRamp += (steerTarget - this.steerRamp) * (1 - Math.exp(-rate * dt));

    let steer = this.steerRamp;
    let boost = k.has('shift');

    if (this.touch.active) {
      throttle = Math.max(-1, Math.min(1, -this.touch.y));
      steer = Math.max(-1, Math.min(1, -this.touch.x));
    }
    if (this.touch.boost) boost = true;

    return { throttle, steer, boost };
  }

  dispose() {
    window.removeEventListener('keydown', this._down);
    window.removeEventListener('keyup', this._up);
    window.removeEventListener('blur', this._blur);
  }
}
