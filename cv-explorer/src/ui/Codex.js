import { escapeHtml } from './format.js';

/**
 * The codex: every entry on the planet in one list. Nothing here is locked;
 * finding a beacon is the game, but the CV itself is always readable.
 */
export class Codex {
  /**
   * @param {HTMLElement} root
   * @param {Array} beacons layout beacons (with index, milestone, district)
   * @param {Array} districts active districts, in display order
   */
  constructor(root, beacons, districts) {
    this.root = root;
    this.beacons = beacons;
    this.districts = districts;
    this.view = 'district';
    this.isOpen = false;
    this.onRead = null;
    this.onGuide = null;
    this.onClose = null;
    this.progress = null;
    this.returnFocus = null;

    root.className = 'codex sheet sheet-left';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'codex-title');
    root.hidden = true;

    root.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el) return;
      const { action } = el.dataset;
      if (action === 'close') this.close();
      if (action === 'view') {
        this.view = el.dataset.view;
        this.#render();
      }
      if (action === 'read') this.onRead?.(Number(el.dataset.index));
      if (action === 'guide') {
        const index = Number(el.dataset.index);
        this.close();
        this.onGuide?.(index);
      }
    });
  }

  open(progress, { district } = {}) {
    this.progress = progress;
    this.returnFocus = document.activeElement;
    if (district) this.view = 'district';
    this.#render();
    this.root.hidden = false;
    this.isOpen = true;
    requestAnimationFrame(() => this.root.classList.add('is-open'));
    const target = district ? this.root.querySelector(`[data-section="${district}"] h3`) : null;
    if (target) {
      target.scrollIntoView({ block: 'start' });
      target.focus();
    } else {
      this.root.querySelector('[data-action="close"]')?.focus();
    }
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.root.classList.remove('is-open');
    setTimeout(() => {
      if (!this.isOpen) this.root.hidden = true;
    }, 220);
    if (this.returnFocus instanceof HTMLElement && document.contains(this.returnFocus)) this.returnFocus.focus();
    this.onClose?.();
  }

  #item(b) {
    const found = this.progress?.has(b.milestone.id);
    return `
      <li class="codex-item${found ? ' is-found' : ''}" style="--accent:${b.district.color}">
        <button class="codex-read" type="button" data-action="read" data-index="${b.index}">
          <span class="codex-mark" aria-hidden="true"></span>
          <span class="codex-text">
            <span class="codex-title">${escapeHtml(b.milestone.title)}</span>
            <span class="codex-when">${escapeHtml(b.milestone.when)}<span class="sr-only">${found ? ', found' : ', not found yet'}</span></span>
          </span>
        </button>
        ${found ? '' : `<button class="codex-guide" type="button" data-action="guide" data-index="${b.index}" aria-label="Guide me to ${escapeHtml(b.milestone.title)}">Guide me</button>`}
      </li>`;
  }

  #render() {
    const p = this.progress;
    let body = '';
    if (this.view === 'district') {
      body = this.districts
        .map((d) => {
          const items = this.beacons.filter((b) => b.district.id === d.id);
          return `
            <section class="codex-section" data-section="${d.id}" style="--accent:${d.color}">
              <h3 tabindex="-1"><span class="swatch" aria-hidden="true"></span>${escapeHtml(d.name)}
                <span class="codex-section-count">${p ? `${p.countIn(d.id)} of ${p.totalIn(d.id)}` : ''}</span></h3>
              <ul>${items.map((b) => this.#item(b)).join('')}</ul>
            </section>`;
        })
        .join('');
    } else {
      const byYear = new Map();
      const sorted = [...this.beacons].sort((a, b) => b.milestone.sortKey - a.milestone.sortKey);
      for (const b of sorted) {
        const year = Math.floor(b.milestone.sortKey);
        if (!byYear.has(year)) byYear.set(year, []);
        byYear.get(year).push(b);
      }
      body = [...byYear]
        .map(
          ([year, items]) => `
            <section class="codex-section">
              <h3 tabindex="-1">${year}</h3>
              <ul>${items.map((b) => this.#item(b)).join('')}</ul>
            </section>`
        )
        .join('');
    }

    this.root.innerHTML = `
      <div class="sheet-head">
        <h2 id="codex-title">Codex</h2>
        <button class="icon-button" type="button" data-action="close" aria-label="Close codex">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </button>
      </div>
      <p class="codex-intro">Every entry on the planet. Read any of them now, or let the compass guide you to one you have not found.</p>
      <div class="segmented" role="group" aria-label="Order">
        <button type="button" data-action="view" data-view="district" aria-pressed="${this.view === 'district'}">By district</button>
        <button type="button" data-action="view" data-view="date" aria-pressed="${this.view === 'date'}">By date</button>
      </div>
      <div class="codex-body">${body}</div>
    `;
  }
}
