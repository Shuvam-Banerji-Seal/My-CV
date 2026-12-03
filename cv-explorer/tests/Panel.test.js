/**
 * Panel tests — escaping, rendering and open/close lifecycle.
 *
 * CV text is authored by hand and contains characters like & and quotes, so the
 * escaping test is the one that actually matters here.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Panel, escapeHtml } from '../src/ui/Panel.js';

describe('escapeHtml', () => {
  it('neutralises markup', () => {
    expect(escapeHtml('<img src=x onerror=alert(1)>')).toBe(
      '&lt;img src=x onerror=alert(1)&gt;'
    );
  });

  it('escapes ampersands and both quote styles', () => {
    expect(escapeHtml(`R&D "quoted" 'single'`)).toBe(
      'R&amp;D &quot;quoted&quot; &#39;single&#39;'
    );
  });

  it('renders null and undefined as an empty string', () => {
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
  });
});

describe('Panel', () => {
  let root;
  let panel;

  const district = { id: 'community', name: 'Teaching, talks and ventures', color: '#e06a14' };
  const milestone = {
    id: 'demo',
    when: 'August 2026',
    kind: 'talk',
    title: 'Guest Lecture & Jury',
    org: 'CBSE STEM DLD, Kolkata',
    summary: 'Addressed 64 teachers from 38 schools.',
    bullets: ['A first point', 'A second point'],
    tags: ['CBSE', 'AI'],
    links: [{ label: 'Deck', url: 'https://example.org/deck' }]
  };
  const beacon = (m = milestone) => ({ index: 3, milestone: m, district });

  beforeEach(() => {
    document.body.innerHTML = '';
    root = document.createElement('aside');
    document.body.appendChild(root);
    panel = new Panel(root);
  });

  it('starts hidden and closed, as a labelled dialog', () => {
    expect(root.hidden).toBe(true);
    expect(panel.isOpen).toBe(false);
    expect(root.getAttribute('role')).toBe('dialog');
    expect(root.getAttribute('aria-labelledby')).toBe('panel-title');
  });

  it('renders every field of a milestone', () => {
    panel.open(beacon());
    expect(panel.isOpen).toBe(true);
    expect(root.hidden).toBe(false);
    expect(root.querySelector('.panel-title').textContent).toBe('Guest Lecture & Jury');
    expect(root.querySelector('.panel-org').textContent).toBe('CBSE STEM DLD, Kolkata');
    expect(root.querySelector('.panel-meta').textContent).toContain('Teaching, talks and ventures, August 2026');
    expect(root.querySelectorAll('.panel-bullets li')).toHaveLength(2);
    expect(root.querySelectorAll('.chip')).toHaveLength(2);
    const link = root.querySelector('.panel-link');
    expect(link.getAttribute('href')).toBe('https://example.org/deck');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.textContent).toContain('opens in a new tab');
  });

  it('omits sections a milestone does not have', () => {
    panel.open(beacon({ id: 'bare', when: '2020', kind: 'award', title: 'Bare' }));
    expect(root.querySelector('.panel-org')).toBeNull();
    expect(root.querySelector('.panel-bullets')).toBeNull();
    expect(root.querySelector('.panel-links')).toBeNull();
  });

  it('escapes hostile content instead of executing it', () => {
    panel.open(beacon({ id: 'x', when: '2020', kind: 'award', title: '<script>alert(1)</script>', summary: '<b>bold</b>' }));
    expect(root.querySelector('script')).toBeNull();
    expect(root.querySelector('b')).toBeNull();
    expect(root.querySelector('.panel-title').textContent).toBe('<script>alert(1)</script>');
  });

  it('colours itself from the district', () => {
    panel.open(beacon());
    expect(root.style.getPropertyValue('--accent')).toBe('#e06a14');
  });

  it('offers guidance only for beacons not yet found', () => {
    panel.open(beacon(), { found: false });
    expect(root.querySelector('[data-action="guide"]')).not.toBeNull();
    panel.open(beacon(), { found: true });
    expect(root.querySelector('[data-action="guide"]')).toBeNull();
    expect(root.querySelector('.panel-status').textContent).toBe('Found');
  });

  it('closes and then hands the beacon to onGuide', () => {
    const onGuide = vi.fn();
    panel.onGuide = onGuide;
    panel.open(beacon());
    root.querySelector('[data-action="guide"]').click();
    expect(panel.isOpen).toBe(false);
    expect(onGuide).toHaveBeenCalledWith(3);
  });

  it('notifies onClose exactly once per close', () => {
    const onClose = vi.fn();
    panel.onClose = onClose;
    panel.open(beacon());
    panel.close();
    panel.close();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(panel.isOpen).toBe(false);
  });

  it('closes from its close button and returns focus', () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    panel.open(beacon());
    root.querySelector('.icon-button[data-action="close"]').click();
    expect(panel.isOpen).toBe(false);
    expect(document.activeElement).toBe(opener);
  });
});
