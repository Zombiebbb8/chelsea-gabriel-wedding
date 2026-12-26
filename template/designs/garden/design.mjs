import { readFileSync } from 'node:fs';
import { esc } from '../../../build/lib/html.mjs';
import { guestBar } from '../../partials/shell.mjs';
import { rsvp } from '../../sections/rsvp.mjs';
import { groundProblems, layTheme, nameSizes, readAssets } from '../shared.mjs';
import { BEDS, DEFAULT_BED } from './beds.mjs';
import { flowerbed, flowerImage, seedbox } from './grow.mjs';

const FONTS = { serif: 'Alegreya', sans: 'Alegreya Sans', script: 'Alegreya' };
const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700&family=Alegreya:ital,wght@0,500;0,900;1,500;1,900&display=swap';
const SEEDS = 16;

const bedOf = (site) => BEDS[site.flowers ?? DEFAULT_BED];
const names = ({ first, second }) => `<span>${esc(first)}</span> <i>&amp;</i> <span>${esc(second)}</span>`;

/** A packet of seeds. Tapping it tips the seeds out, and the first screen grows from them. */
function cover({ site, i18n, couple, dates }) {
  const picture = [1, 0, 2].map((i) => `<svg viewBox="-90 -120 180 210"><use href="#flower-${i}"/></svg>`).join('');
  return `<div id="intro" class="plot">${seedbox(bedOf(site))}
  <button type="button" class="packet-open" id="packet" aria-label="Open the invitation from ${esc(couple)}">
    <span class="packet" style="${nameSizes(site.couple)}">
      <span class="packet-art" aria-hidden="true">${picture}</span>
      <span class="packet-names">${names(site.couple)}</span>
      <span class="packet-note">${i18n.el('b', 'intro.sow')} ${i18n.el('span', 'intro.blooms')} ${dates.long}</span>
    </span>
    <span class="seeds" aria-hidden="true">${'<i></i>'.repeat(SEEDS)}</span>
    ${i18n.el('span', 'intro.tap', { class: 'packet-tap' })}
  </button>
</div>`;
}

function hero(ctx) {
  const { site, i18n, dates, sections } = ctx;
  return `<section id="hero" class="garden-hero">
  ${i18n.el('p', 'hero.eyebrow', { class: 'garden-families' })}
  <h1 class="garden-names" style="${nameSizes(site.couple)}">${names(site.couple)}</h1>
  <p class="garden-when">${dates.weekday}, ${dates.long}<br>${i18n.text('place.full')}</p>
  ${sections.includes('rsvp') ? i18n.el('a', 'hero.cta', { class: 'btn garden-yes only-unanswered', href: '#rsvp' }) : ''}
  ${flowerbed(bedOf(site), { seed: 41 })}
</section>
${guestBar(ctx)}`;
}

const theme = (site) => layTheme({ fontsUrl: FONTS_URL, fonts: FONTS, colors: bedOf(site)?.colors }, site.theme);

const problems = (site) => (bedOf(site) ? groundProblems(theme(site).colors)
  : [`unknown flowers "${site.flowers}"; choose from ${Object.keys(BEDS).join(', ')}`]);

async function assets({ site }) {
  const { css, js } = await readAssets(import.meta.url);
  const { flowers } = bedOf(site);
  const vars = flowers.slice(0, 4).flatMap((flower, i) => [`--flower-${i + 1}:${flowerImage(flower)}`, `--petal-${i + 1}:${flower[1].main}`]);
  return { css: `:root{${vars.join(';')}}\n${css}`, js };
}

export const garden = {
  label: 'Garden',
  heroPhoto: false,
  cover,
  // The second bed stays as seeds until the guest says yes.
  sections: { hero, rsvp: (ctx) => rsvp(ctx, flowerbed(bedOf(ctx.site), { seed: 977, count: 34, low: 230, high: 500 })) },
  strings: JSON.parse(readFileSync(new URL('./strings.json', import.meta.url), 'utf8')),
  theme,
  problems,
  assets,
};
