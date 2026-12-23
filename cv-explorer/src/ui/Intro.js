import { escapeHtml, listToSentence } from './format.js';

const CONTROLS = `
  <dl class="controls">
    <div><dt><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys</dt><dd>Drive and steer</dd></div>
    <div><dt><kbd>Shift</kbd></dt><dd>Boost</dd></div>
    <div><dt><kbd>E</kbd></dt><dd>Read the beacon you are next to</dd></div>
    <div><dt><kbd>C</kbd></dt><dd>Open the codex</dd></div>
    <div><dt><kbd>G</kbd></dt><dd>Stop guiding, point at the nearest beacon</dd></div>
    <div><dt>Drag</dt><dd>Look around</dd></div>
  </dl>
  <p class="controls-touch">On a touchscreen, drag the left pad to drive and hold Boost to go faster.</p>
`;

/**
 * Title screen over the slowly turning molecule. Offers the game and, just as
 * prominently, the plain-text CV.
 */
export class Intro {
  constructor(root, profile) {
    this.root = root;
    this.profile = profile;
    this.onStart = null;
    this.onText = null;
    this.onReset = null;
    this.isOpen = false;
    root.className = 'intro';
    root.hidden = true;
    root.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el) return;
      if (el.dataset.action === 'start') this.onStart?.();
      if (el.dataset.action === 'text') this.onText?.();
      if (el.dataset.action === 'reset') this.onReset?.();
    });
  }

  show({ found = 0, total = 0 } = {}) {
    const resuming = found > 0;
    const p = this.profile;
    this.root.innerHTML = `
      <div class="intro-card">
        <h1 class="intro-name">${escapeHtml(p.name)}</h1>
        <p class="intro-tagline">${escapeHtml(listToSentence(p.tagline))}</p>
        <p class="intro-pitch">This CV is a C<sub>60</sub> molecule. Drive the nanocar across it: every beacon holds one part of the CV, and each district lights up once you have found all of its beacons.</p>
        <div class="intro-actions">
          <button class="button button-primary" type="button" data-action="start">${resuming ? `Continue driving (${found} of ${total} found)` : 'Start driving'}</button>
          <button class="button" type="button" data-action="text">Read the CV as text</button>
        </div>
        ${resuming ? '<button class="link-button" type="button" data-action="reset">Start over and forget what I found</button>' : ''}
        <details class="intro-controls">
          <summary>Controls</summary>
          ${CONTROLS}
        </details>
      </div>
    `;
    this.root.hidden = false;
    this.isOpen = true;
    requestAnimationFrame(() => this.root.classList.add('is-open'));
    this.root.querySelector('[data-action="start"]')?.focus();
  }

  dismiss() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.root.classList.remove('is-open');
    setTimeout(() => {
      if (!this.isOpen) this.root.hidden = true;
    }, 400);
  }
}

/** Controls reference, opened with H or the Help button while driving. */
export class Help {
  constructor(root) {
    this.root = root;
    this.isOpen = false;
    this.onClose = null;
    root.className = 'help sheet sheet-center';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'help-title');
    root.hidden = true;
    root.innerHTML = `
      <div class="sheet-head">
        <h2 id="help-title">Controls</h2>
        <button class="icon-button" type="button" data-action="close" aria-label="Close controls">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </button>
      </div>
      ${CONTROLS}
      <p class="help-goal">Find every beacon to light up the whole molecule. Your finds are kept in this browser.</p>
    `;
    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="close"]')) this.close();
    });
  }

  open() {
    this.root.hidden = false;
    this.isOpen = true;
    this.root.querySelector('[data-action="close"]')?.focus();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.root.hidden = true;
    this.onClose?.();
  }
}
