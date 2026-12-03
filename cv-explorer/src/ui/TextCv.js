import { escapeHtml, linkHtml, listToSentence } from './format.js';

/**
 * The whole CV as a plain, accessible page. It is the way in for anyone who
 * would rather read than drive, and the fallback when WebGL is unavailable.
 */
export function renderTextCv(profile, beacons, districts) {
  const sections = districts
    .map((d) => {
      const entries = beacons
        .filter((b) => b.district.id === d.id)
        .sort((a, b) => b.milestone.sortKey - a.milestone.sortKey)
        .map(({ milestone: m }) => {
          const bullets = (m.bullets ?? []).map((x) => `<li>${escapeHtml(x)}</li>`).join('');
          const links = (m.links ?? []).map((l) => linkHtml(l)).join(', ');
          return `
            <article class="text-entry" id="text-${escapeHtml(m.id)}">
              <h4>${escapeHtml(m.title)}</h4>
              <p class="text-meta">${escapeHtml(m.when)}${m.org ? `, ${escapeHtml(m.org)}` : ''}</p>
              ${m.summary ? `<p>${escapeHtml(m.summary)}</p>` : ''}
              ${bullets ? `<ul>${bullets}</ul>` : ''}
              ${links ? `<p class="text-links">${links}</p>` : ''}
            </article>`;
        })
        .join('');
      return `
        <section class="text-section" style="--accent:${d.color}">
          <h3><span class="swatch" aria-hidden="true"></span>${escapeHtml(d.name)}</h3>
          ${entries}
        </section>`;
    })
    .join('');

  const interests = profile.interests.map((i) => `<li>${escapeHtml(i)}</li>`).join('');
  const links = profile.links.map((l) => `<li>${linkHtml(l)}</li>`).join('');

  return `
    <header class="text-header">
      <h2 id="text-title">${escapeHtml(profile.name)}</h2>
      <p class="text-tagline">${escapeHtml(listToSentence(profile.tagline))}</p>
      <p>${escapeHtml(profile.degree)}, ${escapeHtml(profile.institution)}</p>
      <ul class="text-contact">${links}</ul>
      <h3>Research interests</h3>
      <ul class="text-interests">${interests}</ul>
    </header>
    ${sections}
  `;
}

export class TextCv {
  constructor(root, profile, beacons, districts) {
    this.root = root;
    this.isOpen = false;
    this.onClose = null;
    this.returnFocus = null;
    root.className = 'text-cv';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'text-title');
    root.hidden = true;
    root.innerHTML = `
      <div class="text-bar">
        <button class="button" type="button" data-action="close">Back to the planet</button>
      </div>
      <div class="text-page">${renderTextCv(profile, beacons, districts)}</div>
    `;
    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="close"]')) this.close();
    });
  }

  /** `standalone`: no planet to go back to (no WebGL), so drop the back button. */
  open({ standalone = false } = {}) {
    this.returnFocus = document.activeElement;
    this.root.hidden = false;
    this.isOpen = true;
    this.root.classList.toggle('is-standalone', standalone);
    document.body.classList.add('text-open');
    this.root.scrollTop = 0;
    (standalone ? this.root.querySelector('h2') : this.root.querySelector('[data-action="close"]'))?.focus?.();
  }

  close() {
    if (!this.isOpen || this.root.classList.contains('is-standalone')) return;
    this.isOpen = false;
    this.root.hidden = true;
    document.body.classList.remove('text-open');
    if (this.returnFocus instanceof HTMLElement && document.contains(this.returnFocus)) this.returnFocus.focus();
    this.onClose?.();
  }
}
