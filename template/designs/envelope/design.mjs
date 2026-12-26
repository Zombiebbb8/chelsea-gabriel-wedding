import { readFileSync } from 'node:fs';
import { esc } from '../../../build/lib/html.mjs';

const ENVELOPE = readFileSync(new URL('../../illustrations/envelope.html', import.meta.url), 'utf8');

/** The sealed envelope that covers the page until the guest taps it. */
function cover({ site, i18n, couple, dates }) {
  const line = `${site.venue.city} · ${site.venue.country} · ${dates.numeric.replace(/-/g, '.')}`.toUpperCase();
  const art = ENVELOPE.replace('{{couple}}', esc(couple)).replace('{{line}}', esc(line))
    .replace('{{monogram}}', esc(site.couple.monogram));
  return `<div id="intro" class="cover">
  <canvas id="dust" aria-hidden="true"></canvas>
  ${i18n.el('p', 'intro.eyebrow', { class: 'intro-eyebrow' })}
  <button type="button" class="env" id="envelope" aria-label="Open the invitation">
    <span class="env-body">${art}</span>
    <span class="env-letter"><span class="env-names">${esc(couple)}</span>${i18n.el('span', 'intro.invitation', { class: 'env-date' })}<span class="env-date">${dates.long}</span></span>
  </button>
  ${i18n.el('p', 'intro.tap', { class: 'intro-tap', 'aria-hidden': 'true' })}
</div>`;
}

/** Colours and fonts come entirely from the customer's site.json. */
export const envelope = { label: 'Envelope', heroPhoto: true, cover, sections: {} };
