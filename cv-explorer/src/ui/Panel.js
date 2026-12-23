import { escapeHtml, linkHtml } from './format.js';

export { escapeHtml };

/**
 * The reader for one CV entry. It is a dialog: opening it moves focus in and
 * pauses driving; Escape or the close button hands focus back.
 */
export class Panel {
  constructor(root) {
    this.root = root;
    this.root.className = 'panel sheet';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true');
    this.root.setAttribute('aria-labelledby', 'panel-title');
    this.root.hidden = true;
    this.isOpen = false;
    this.current = null;
    this.onClose = null;
    this.onGuide = null;
    this.returnFocus = null;

    this.root.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="close"]')) this.close();
      if (e.target.closest('[data-action="guide"]') && this.current) {
        const index = this.current.index;
        this.close();
        this.onGuide?.(index);
      }
    });
  }

  /**
   * @param {{index: number, milestone: object, district: object}} beacon
   * @param {{found?: boolean}} state
   */
  open(beacon, { found = false } = {}) {
    const { milestone, district } = beacon;
    this.current = beacon;
    this.returnFocus = document.activeElement;

    const bullets = (milestone.bullets ?? []).map((b) => `<li>${escapeHtml(b)}</li>`).join('');
    const tags = (milestone.tags ?? []).map((t) => `<li class="chip">${escapeHtml(t)}</li>`).join('');
    const links = (milestone.links ?? []).map((l) => `<li>${linkHtml(l, 'panel-link')}</li>`).join('');

    this.root.style.setProperty('--accent', district.color);
    this.root.innerHTML = `
      <div class="sheet-head">
        <p class="panel-meta"><span class="swatch" aria-hidden="true"></span>${escapeHtml(district.name)}, ${escapeHtml(milestone.when)}</p>
        <button class="icon-button" type="button" data-action="close" aria-label="Close">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </button>
      </div>
      <h2 class="panel-title" id="panel-title">${escapeHtml(milestone.title)}</h2>
      ${milestone.org ? `<p class="panel-org">${escapeHtml(milestone.org)}</p>` : ''}
      ${milestone.summary ? `<p class="panel-summary">${escapeHtml(milestone.summary)}</p>` : ''}
      ${bullets ? `<ul class="panel-bullets">${bullets}</ul>` : ''}
      ${tags ? `<ul class="panel-chips" aria-label="Keywords">${tags}</ul>` : ''}
      ${links ? `<ul class="panel-links">${links}</ul>` : ''}
      <div class="panel-actions">
        ${found ? '<p class="panel-status">Found</p>' : '<button class="button" type="button" data-action="guide">Guide me here</button>'}
        <button class="button button-quiet" type="button" data-action="close">Back to driving</button>
      </div>
    `;

    this.root.hidden = false;
    this.isOpen = true;
    document.body.classList.add('panel-open');
    requestAnimationFrame(() => this.root.classList.add('is-open'));
    this.root.querySelector('[data-action="close"]')?.focus();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.root.classList.remove('is-open');
    document.body.classList.remove('panel-open');
    setTimeout(() => {
      if (!this.isOpen) this.root.hidden = true;
    }, 220);
    if (this.returnFocus instanceof HTMLElement && document.contains(this.returnFocus)) {
      this.returnFocus.focus();
    }
    this.onClose?.();
  }
}
