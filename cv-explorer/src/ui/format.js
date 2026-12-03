import { PM_PER_UNIT } from '../world/constants.js';

/** Escapes CV text before it goes anywhere near innerHTML. */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** A world distance as a C60-scale length: picometres, rounded to 10 pm. */
export function formatDistance(units) {
  const pm = Math.max(0, Math.round((units * PM_PER_UNIT) / 10) * 10);
  return `${pm} pm`;
}

/** "A · B · C" becomes "A, B and C". */
export function listToSentence(text) {
  const parts = String(text ?? '')
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

/** External links open in a new tab and say so to screen readers. */
export function linkHtml({ label, url }, className = '') {
  const external = /^https?:/i.test(url);
  const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
  const hint = external ? '<span class="sr-only"> (opens in a new tab)</span>' : '';
  return `<a class="${className}" href="${escapeHtml(url)}"${attrs}>${escapeHtml(label)}${hint}</a>`;
}
