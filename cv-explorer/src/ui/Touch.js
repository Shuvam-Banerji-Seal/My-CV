/**
 * On-screen controls for touchscreens: a drive pad on the left and a boost
 * button on the right. They appear on the first touch, so mouse users never
 * see them.
 */
export class Touch {
  constructor(root, input) {
    this.root = root;
    this.input = input;
    this.active = false;
    root.className = 'touch';
    root.hidden = true;
    root.innerHTML = `
      <div class="touch-pad" aria-hidden="true"><div class="touch-knob"></div></div>
      <button class="touch-boost" type="button" aria-label="Boost">Boost</button>
    `;
    this.pad = root.querySelector('.touch-pad');
    this.knob = root.querySelector('.touch-knob');
    this.boost = root.querySelector('.touch-boost');
    this.pointerId = null;

    this.pad.addEventListener('pointerdown', (e) => this.#start(e));
    window.addEventListener('pointermove', (e) => this.#move(e));
    window.addEventListener('pointerup', (e) => this.#end(e));
    window.addEventListener('pointercancel', (e) => this.#end(e));

    const boostOn = (e) => {
      e.preventDefault();
      this.input.setTouchBoost(true);
      this.boost.classList.add('is-on');
    };
    const boostOff = () => {
      this.input.setTouchBoost(false);
      this.boost.classList.remove('is-on');
    };
    this.boost.addEventListener('pointerdown', boostOn);
    this.boost.addEventListener('pointerup', boostOff);
    this.boost.addEventListener('pointerleave', boostOff);
    this.boost.addEventListener('pointercancel', boostOff);

    window.addEventListener(
      'touchstart',
      () => {
        this.active = true;
        document.body.classList.add('is-touch');
      },
      { once: true, passive: true }
    );
  }

  setVisible(visible) {
    this.root.hidden = !(visible && this.active);
  }

  #start(e) {
    this.pointerId = e.pointerId;
    this.pad.setPointerCapture?.(e.pointerId);
    this.#move(e);
  }

  #move(e) {
    if (e.pointerId !== this.pointerId) return;
    const rect = this.pad.getBoundingClientRect();
    const r = rect.width / 2;
    let x = (e.clientX - (rect.left + r)) / r;
    let y = (e.clientY - (rect.top + r)) / r;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    this.knob.style.transform = `translate(${x * r * 0.6}px, ${y * r * 0.6}px)`;
    // A small dead zone keeps a resting thumb from creeping.
    const dz = (v) => (Math.abs(v) < 0.12 ? 0 : v);
    this.input.setTouch(dz(x), dz(y), true);
  }

  #end(e) {
    if (e.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.knob.style.transform = '';
    this.input.setTouch(0, 0, false);
  }
}
