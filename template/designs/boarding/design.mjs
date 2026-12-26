import { readFileSync } from 'node:fs';
import { esc } from '../../../build/lib/html.mjs';
import { guestBar } from '../../partials/shell.mjs';
import { rsvp } from '../../sections/rsvp.mjs';
import { groundProblems, layTheme, letters, nameSizes, readAssets } from '../shared.mjs';

const THEME = {
  fontsUrl: 'https://fonts.googleapis.com/css2?family=Overpass+Mono:wght@600&family=Overpass:wght@400;600;800;900&display=swap',
  fonts: { serif: 'Overpass', sans: 'Overpass', script: 'Overpass' },
  colors: {
    ground: '#9fd6f2', groundInk: '#14233f', night: '#14233f', ink: '#14233f', muted: '#4a5a75',
    primary: '#d9401c', primaryDark: '#b8330f', primaryLight: '#ff8a5f', primaryPale: '#cfe6f3',
    accent: '#ff6a3d', accentDark: '#b8330f', accentLight: '#ffc24a',
    paper: '#ffffff', paperAlt: '#eaf5fb', paperDeep: '#d3e9f5', seal: '#a3201a',
  },
};
const PLANE = '<svg class="plane" viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M61 32c0 3-4 5-9 5H40L25 60h-6l7-23H14l-6 7H3l4-12L3 20h5l6 7h12L19 4h6l15 23h12c5 0 9 2 9 5Z"/></svg>';
const graphemes = new Intl.Segmenter('en', { granularity: 'grapheme' });

/** One small board per letter. Screen readers are given the whole words instead. */
const flaps = (text) => `<span class="flaps" aria-hidden="true">${[...graphemes.segment(text.toLocaleUpperCase('en'))]
  .map(({ segment }) => (segment === ' ' ? '<i class="gap"></i>' : `<i>${esc(segment)}</i>`)).join('')}</span>`;

const clock = ({ event }) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: event.timezone }).format(new Date(event.start));
const shortDate = ({ event }) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: event.timezone })
  .format(new Date(event.start)).replace('Sept', 'Sep');

/** A boarding pass with a stub to tear off. */
function cover({ site, i18n, couple }) {
  const cell = (label, value) => `<span>${i18n.el('small', label)}<b>${value}</b></span>`;
  return `<div id="intro" class="terminal">
  <button type="button" class="pass" id="pass" aria-label="Open the invitation from ${esc(couple)}">
    <span class="pass-main">
      <span class="pass-top">${PLANE}<b>${esc(couple)}</b>${i18n.el('span', 'intro.title')}</span>
      <span class="pass-route"><span>${i18n.el('b', 'intro.fromCode')}${i18n.el('small', 'intro.from')}</span>${PLANE}<span><b>${esc(site.airport.code)}</b><small>${esc(site.venue.city)}</small></span></span>
      <span class="pass-cells">${cell('intro.passenger', i18n.text('intro.guest'))}${cell('intro.seat', i18n.text('intro.seatValue'))}${cell('intro.date', shortDate(site))}${cell('intro.time', clock(site))}</span>
    </span>
    <span class="pass-stub"><img src="/qr.png" width="84" height="84" alt=""><span>${i18n.el('b', 'intro.tap')}<small>${esc(new URL(site.url).host)}</small></span></span>
  </button>
</div>`;
}

/** An old departures board that clatters round to the couple's names. */
function hero(ctx) {
  const { site, i18n, couple, sections } = ctx;
  const rows = [['hero.to', site.venue.city], ['hero.date', shortDate(site)], ['hero.time', clock(site)], ['hero.status', i18n.text('hero.statusValue')]];
  const cells = Math.max(...rows.map(([, value]) => letters(value)));
  const row = ([label, value]) => `<div>${i18n.el('dt', label)}<dd><span class="sr">${esc(value)}</span>${flaps(value)}</dd></div>`;
  return `<section id="hero" class="departures">
  <div class="board" style="${nameSizes(site.couple)};--cells:${cells}">
    ${i18n.el('p', 'hero.eyebrow', { class: 'board-eyebrow' })}
    <h1 class="board-names"><span class="sr">${esc(couple)}</span>${flaps(site.couple.first)}<span class="board-and" aria-hidden="true">&amp;</span>${flaps(site.couple.second)}</h1>
    <dl class="board-rows">${rows.map(row).join('')}</dl>
  </div>
  ${sections.includes('rsvp') ? i18n.el('a', 'hero.cta', { class: 'btn board-yes only-unanswered', href: '#rsvp' }) : ''}
</section>
${guestBar(ctx)}`;
}

const theme = (site) => layTheme(THEME, site.theme);

const problems = (site) => [
  ...(/^[A-Z]{3}$/.test(site.airport?.code ?? '') ? [] : ['airport.code must be the three letters of the nearest airport, e.g. "ZNZ"']),
  ...groundProblems(theme(site).colors),
];

export const boarding = {
  label: 'Boarding Pass',
  heroPhoto: false,
  cover,
  sections: { hero, rsvp: (ctx) => rsvp(ctx, ctx.i18n.el('span', 'rsvp.stamp', { class: 'stamp', 'aria-hidden': 'true' })) },
  strings: JSON.parse(readFileSync(new URL('./strings.json', import.meta.url), 'utf8')),
  theme,
  problems,
  assets: () => readAssets(import.meta.url),
};
