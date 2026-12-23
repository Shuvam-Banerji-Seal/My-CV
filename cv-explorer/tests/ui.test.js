/**
 * The DOM side: the text CV must carry every entry (it is the accessible way
 * in), the codex must never lock content, and the HUD must stay legible.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { profile, orderedMilestones } from '../src/data/cvData.js';
import { layoutPlanet } from '../src/game/layout.js';
import { DISTRICTS } from '../src/game/districts.js';
import { Progress } from '../src/game/Progress.js';
import { renderTextCv } from '../src/ui/TextCv.js';
import { Codex } from '../src/ui/Codex.js';
import { Hud } from '../src/ui/Hud.js';
import { formatDistance, listToSentence, linkHtml } from '../src/ui/format.js';

const beacons = layoutPlanet(orderedMilestones()).beacons.map((b, index) => ({ ...b, index }));
const districts = DISTRICTS.filter((d) => beacons.some((b) => b.district.id === d.id));
const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
};
const progressFor = () =>
  new Progress(beacons.map((b) => ({ id: b.milestone.id, district: b.district.id })), memory());

describe('format helpers', () => {
  it('quotes distances in picometres at C60 scale', () => {
    // The planet radius stands for the 355 pm C60 cage radius.
    expect(formatDistance(60)).toBe('360 pm');
    expect(formatDistance(0)).toBe('0 pm');
  });

  it('turns a dotted tagline into a sentence', () => {
    expect(listToSentence('A · B · C')).toBe('A, B and C');
    expect(listToSentence('Only one')).toBe('Only one');
  });

  it('marks external links for screen readers and leaves mailto alone', () => {
    expect(linkHtml({ label: 'Site', url: 'https://example.org' })).toContain('opens in a new tab');
    expect(linkHtml({ label: 'Mail', url: 'mailto:a@b.c' })).not.toContain('target=');
  });
});

describe('text CV', () => {
  const html = renderTextCv(profile, beacons, districts);
  const page = document.createElement('div');
  page.innerHTML = html;

  it('includes every entry on the planet', () => {
    const titles = [...page.querySelectorAll('.text-entry h4')].map((h) => h.textContent);
    expect(titles).toHaveLength(beacons.length);
    for (const b of beacons) expect(titles).toContain(b.milestone.title);
  });

  it('includes the research interests and every profile link', () => {
    expect(page.querySelectorAll('.text-interests li')).toHaveLength(profile.interests.length);
    expect(page.querySelectorAll('.text-contact a')).toHaveLength(profile.links.length);
  });

  it('uses one heading per district, in district order', () => {
    const headings = [...page.querySelectorAll('.text-section h3')].map((h) => h.textContent.trim());
    expect(headings).toEqual(districts.map((d) => d.name));
  });
});

describe('Codex', () => {
  let root;
  let codex;
  let progress;

  beforeEach(() => {
    document.body.innerHTML = '';
    root = document.createElement('aside');
    document.body.appendChild(root);
    codex = new Codex(root, beacons, districts);
    progress = progressFor();
  });

  it('lists every beacon and offers Read for all of them', () => {
    codex.open(progress);
    expect(root.querySelectorAll('.codex-item')).toHaveLength(beacons.length);
    expect(root.querySelectorAll('[data-action="read"]')).toHaveLength(beacons.length);
  });

  it('offers guidance only for beacons not yet found', () => {
    progress.mark(beacons[0].milestone.id);
    codex.open(progress);
    expect(root.querySelectorAll('[data-action="guide"]')).toHaveLength(beacons.length - 1);
    expect(root.querySelector(`[data-index="${beacons[0].index}"]`).closest('.codex-item').classList).toContain('is-found');
  });

  it('switches to a by-date view, newest year first', () => {
    codex.open(progress);
    root.querySelector('[data-view="date"]').click();
    const years = [...root.querySelectorAll('.codex-section h3')].map((h) => Number(h.textContent));
    expect(years.length).toBeGreaterThan(1);
    expect([...years].sort((a, b) => b - a)).toEqual(years);
  });

  it('closes and hands over the index when guiding', () => {
    const onGuide = vi.fn();
    codex.onGuide = onGuide;
    codex.open(progress);
    const button = root.querySelector('[data-action="guide"]');
    button.click();
    expect(codex.isOpen).toBe(false);
    expect(onGuide).toHaveBeenCalledWith(Number(button.dataset.index));
  });
});

describe('Hud', () => {
  let hud;
  let root;

  beforeEach(() => {
    document.body.innerHTML = '';
    root = document.createElement('div');
    document.body.appendChild(root);
    hud = new Hud(root, profile, districts);
  });

  it('shows progress overall and per district', () => {
    const progress = progressFor();
    progress.mark(beacons[0].milestone.id);
    hud.setProgress(progress);
    expect(root.querySelector('.hud-count').textContent).toBe(`1 of ${beacons.length} found`);
    expect(root.querySelectorAll('.district-bar')).toHaveLength(districts.length);
  });

  it('drops a label that would sit on top of a nearer one', () => {
    hud.setLabels([
      { index: 0, x: 400, y: 300, title: 'Nearest beacon', found: false, color: '#000', opacity: 1 },
      { index: 1, x: 410, y: 305, title: 'Hidden behind it', found: false, color: '#000', opacity: 1 },
      { index: 2, x: 900, y: 300, title: 'Far to the right', found: true, color: '#000', opacity: 1 }
    ]);
    const visible = [...root.querySelectorAll('.beacon-label')].filter((el) => !el.hidden).map((el) => el.textContent);
    expect(visible).toEqual(['Nearest beacon', 'Far to the right']);
  });

  it('points the compass and words the guided state plainly', () => {
    hud.setCompass({ title: 'AgriIR', bearing: Math.PI / 2, distance: 30, color: '#d33b30', guided: true });
    expect(root.querySelector('.hud-compass').hidden).toBe(false);
    expect(root.querySelector('.compass-title').textContent).toBe('Guiding you to AgriIR');
    expect(root.querySelector('.compass-arrow').style.transform).toBe('rotate(-90deg)');
    hud.setCompass(null);
    expect(root.querySelector('.hud-compass').hidden).toBe(true);
  });
});
