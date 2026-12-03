import { escapeHtml, formatDistance } from './format.js';

const MAX_LABELS = 6;

/**
 * The heads-up display: who this is and how far along you are (top left),
 * the menu (top right), where to go next (bottom centre), and a prompt when
 * a beacon is close enough to read.
 */
export class Hud {
  /**
   * @param {HTMLElement} root
   * @param {object} profile
   * @param {Array} districts active districts, in display order
   */
  constructor(root, profile, districts) {
    this.root = root;
    this.districts = districts;
    this.handlers = {};
    this.lastCompassKey = '';
    this.lastPromptIndex = -2;

    root.innerHTML = `
      <header class="hud-status">
        <p class="hud-name">${escapeHtml(profile.name)}</p>
        <p class="hud-count" aria-live="polite"></p>
        <ol class="hud-districts" aria-label="Districts"></ol>
      </header>
      <nav class="hud-menu" aria-label="Menu">
        <button class="hud-button" type="button" data-action="codex" aria-keyshortcuts="C">Codex</button>
        <button class="hud-button" type="button" data-action="text" aria-keyshortcuts="T">Text CV</button>
        <button class="hud-button" type="button" data-action="sound" aria-keyshortcuts="M" aria-pressed="false">Sound off</button>
        <button class="hud-button" type="button" data-action="help" aria-keyshortcuts="H">Help</button>
      </nav>
      <div class="hud-labels" aria-hidden="true"></div>
      <div class="hud-bottom">
        <button class="hud-prompt" type="button" data-action="read-near" hidden></button>
        <div class="hud-compass" hidden>
          <svg class="compass-arrow" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
            <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.5"/>
            <path d="M20 7 L28 27 L20 22.5 L12 27 Z" fill="currentColor"/>
          </svg>
          <p class="compass-text"><span class="compass-title"></span><span class="compass-distance"></span></p>
        </div>
      </div>
      <div class="hud-toasts" role="status" aria-live="polite"></div>
    `;

    this.count = root.querySelector('.hud-count');
    this.bars = root.querySelector('.hud-districts');
    this.labels = root.querySelector('.hud-labels');
    this.prompt = root.querySelector('.hud-prompt');
    this.compass = root.querySelector('.hud-compass');
    this.arrow = root.querySelector('.compass-arrow');
    this.compassTitle = root.querySelector('.compass-title');
    this.compassDistance = root.querySelector('.compass-distance');
    this.toasts = root.querySelector('.hud-toasts');
    this.soundButton = root.querySelector('[data-action="sound"]');

    this.bars.innerHTML = districts
      .map(
        (d) => `
        <li class="district-bar" style="--accent:${d.color}">
          <button type="button" data-action="district" data-district="${d.id}">
            <span class="bar-name">${escapeHtml(d.name)}</span>
            <span class="bar-track"><span class="bar-fill"></span></span>
            <span class="bar-count"></span>
          </button>
        </li>`
      )
      .join('');

    root.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el) return;
      const action = el.dataset.action;
      if (action === 'district') this.handlers.district?.(el.dataset.district);
      else if (action === 'read' || action === 'label') this.handlers.read?.(Number(el.dataset.index));
      else this.handlers[action]?.();
    });
  }

  /** Register a handler: codex, text, sound, help, district(id), read(index), read-near. */
  on(action, handler) {
    this.handlers[action] = handler;
    return this;
  }

  setProgress(progress) {
    this.count.textContent = `${progress.count} of ${progress.total} found`;
    for (const d of this.districts) {
      const li = this.bars.querySelector(`[data-district="${d.id}"]`).parentElement;
      const n = progress.countIn(d.id);
      const total = progress.totalIn(d.id);
      li.querySelector('.bar-fill').style.width = `${total ? (100 * n) / total : 0}%`;
      li.querySelector('.bar-count').textContent = `${n} of ${total}`;
      li.classList.toggle('is-complete', progress.isDistrictComplete(d.id));
    }
  }

  setSound(on) {
    this.soundButton.textContent = on ? 'Sound on' : 'Sound off';
    this.soundButton.setAttribute('aria-pressed', String(on));
  }

  /**
   * @param {null | {title: string, bearing: number, distance: number, color: string, guided: boolean}} target
   */
  setCompass(target) {
    if (!target) {
      this.compass.hidden = true;
      this.lastCompassKey = '';
      return;
    }
    this.compass.hidden = false;
    this.compass.style.setProperty('--accent', target.color);
    this.compass.classList.toggle('is-guided', target.guided);
    // Bearing is positive to the left; CSS rotation is clockwise.
    this.arrow.style.transform = `rotate(${(-target.bearing * 180) / Math.PI}deg)`;
    const key = `${target.title}|${target.guided}`;
    if (key !== this.lastCompassKey) {
      this.compassTitle.textContent = target.guided ? `Guiding you to ${target.title}` : target.title;
      this.lastCompassKey = key;
    }
    this.compassDistance.textContent = `${formatDistance(target.distance)} away`;
  }

  /** Show "Read …" for the beacon the car is parked next to, or hide it. */
  setPrompt(beacon, touch = false) {
    const index = beacon ? beacon.index : -1;
    if (index === this.lastPromptIndex) return;
    this.lastPromptIndex = index;
    if (!beacon) {
      this.prompt.hidden = true;
      return;
    }
    this.prompt.hidden = false;
    this.prompt.style.setProperty('--accent', beacon.district.color);
    this.prompt.innerHTML = `${touch ? '' : '<kbd>E</kbd>'}<span>Read ${escapeHtml(beacon.milestone.title)}</span>`;
  }

  /** Floating titles over the nearest visible beacons. */
  setLabels(items) {
    // Items arrive nearest first; drop any that would overlap a nearer one.
    const placed = [];
    const shown = [];
    for (const item of items) {
      const w = Math.min(240, 18 + item.title.length * 7.2);
      const box = { l: item.x - w / 2, r: item.x + w / 2, t: item.y - 26, b: item.y };
      if (placed.some((p) => box.l < p.r + 6 && box.r > p.l - 6 && box.t < p.b + 4 && box.b > p.t - 4)) continue;
      placed.push(box);
      shown.push(item);
      if (shown.length === MAX_LABELS) break;
    }
    while (this.labels.children.length < shown.length) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'beacon-label';
      el.dataset.action = 'label';
      el.tabIndex = -1;
      this.labels.appendChild(el);
    }
    [...this.labels.children].forEach((el, i) => {
      const item = shown[i];
      if (!item) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      el.dataset.index = item.index;
      if (el.dataset.key !== `${item.index}|${item.found}`) {
        el.dataset.key = `${item.index}|${item.found}`;
        el.textContent = item.title;
        el.classList.toggle('is-found', item.found);
        el.style.setProperty('--accent', item.color);
      }
      el.style.opacity = String(item.opacity);
      el.style.transform = `translate(${item.x}px, ${item.y}px) translate(-50%, -100%)`;
    });
  }

  /** A short notice in the corner; `action` adds a button. */
  toast({ title, detail, color, action }) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.style.setProperty('--accent', color ?? '#1b1f24');
    el.innerHTML = `
      <p class="toast-title">${escapeHtml(title)}</p>
      ${detail ? `<p class="toast-detail">${escapeHtml(detail)}</p>` : ''}
      ${action ? `<button class="toast-action" type="button" data-action="read" data-index="${action.index}">${escapeHtml(action.label)}</button>` : ''}
    `;
    this.toasts.prepend(el);
    const limit = window.innerWidth <= 720 ? 1 : 3;
    while (this.toasts.children.length > limit) this.toasts.lastElementChild.remove();
    requestAnimationFrame(() => el.classList.add('is-in'));
    setTimeout(() => {
      el.classList.remove('is-in');
      setTimeout(() => el.remove(), 300);
    }, 6000);
  }

  setVisible(visible) {
    this.root.classList.toggle('is-hidden', !visible);
  }
}
