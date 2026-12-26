import { readFileSync } from 'node:fs';
import { esc } from '../../../build/lib/html.mjs';
import { isHex } from '../../../build/lib/theme.mjs';
import { guestBar, heading } from '../../partials/shell.mjs';
import { rsvp } from '../../sections/rsvp.mjs';
import { groundProblems, layTheme, nameSizes } from '../shared.mjs';
import { assets } from './assets.mjs';
import { CLOTHS, DEFAULT_CLOTH } from './cloths.mjs';

const FONTS = { serif: 'Schibsted Grotesk', sans: 'Schibsted Grotesk', script: 'Danfo' };
const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Danfo&family=Schibsted+Grotesk:wght@400;500;700&display=swap';
/** Enough strips for a very wide screen. CSS shows as many as fit. */
const HANGING = 28;

const clothOf = (site) => CLOTHS[site.cloth ?? DEFAULT_CLOTH];

const strips = (count) => `<span class="strips" aria-hidden="true">${'<i></i>'.repeat(count)}</span>`;

/** Strips of cloth hanging over the page. Tapping them draws them apart. */
function cover({ i18n, couple }) {
  return `<div id="intro" class="curtain">
  <button type="button" class="curtain-open" id="curtain" aria-label="Open the invitation from ${esc(couple)}">
    ${strips(HANGING)}
    <span class="patch">${i18n.el('b', 'intro.invited')}${i18n.el('span', 'intro.tap')}</span>
  </button>
</div>`;
}

function hero(ctx) {
  const { site, i18n, dates, sections, clothImages } = ctx;
  const dots = clothOf(site).swatches.map((dye) => `<i style="background:var(--dye-${dye})"></i>`).join('');
  return `<section id="hero" class="party-hero">
  ${i18n.el('p', 'hero.eyebrow', { class: 'party-families' })}
  <h1 class="party-names" style="${nameSizes(site.couple)}"><span>${esc(site.couple.first)}</span> <i>&amp;</i> <span>${esc(site.couple.second)}</span></h1>
  <p class="party-when">${dates.weekday}, ${dates.long} ${i18n.el('span', 'place.full')}</p>
  ${sections.includes('rsvp') ? i18n.el('a', 'hero.cta', { class: 'btn party-yes only-unanswered', href: '#rsvp' }) : ''}
  <p class="party-colours"><span class="party-dots" aria-hidden="true">${dots}</span>${i18n.el('span', 'hero.colours')} ${i18n.el('strong', 'colours.names')}</p>
  <canvas id="fan" aria-hidden="true"></canvas>
  <span id="fanCloth" hidden>${clothImages.map((src) => `<img src="${src}" alt="">`).join('')}</span>
</section>
${guestBar(ctx)}`;
}

/** Who wears what, each beside a length of the cloth itself. */
function colours(ctx) {
  const card = ({ who, wear }) => `<li class="wear reveal"><span class="wear-cloth">${strips(3)}</span>
    <div><h3>${esc(who)}</h3><p>${esc(wear)}</p></div></li>`;
  return `<section id="colours" class="paper"><div class="wrap split">
  <div>${heading(ctx, 'colours')}${ctx.i18n.el('p', 'colours.intro', { class: 'lede reveal' })}</div>
  <ul class="wears">${ctx.dress.map(card).join('')}</ul></div></section>`;
}

/** The customer picks a cloth; anything they set in "theme" or "dyes" wins over it. */
const theme = (site) => layTheme({ fontsUrl: FONTS_URL, fonts: FONTS, colors: clothOf(site)?.colors }, site.theme);

function problems(site) {
  const cloth = clothOf(site);
  if (!cloth) return [`unknown cloth "${site.cloth}"; choose from ${Object.keys(CLOTHS).join(', ')}`];
  const dyes = Object.entries(site.dyes ?? {});
  const found = [
    ...dyes.filter(([name]) => !Object.hasOwn(cloth.dyes, name)).map(([name]) => `${cloth.label} has no "${name}" thread; choose from ${Object.keys(cloth.dyes).join(', ')}`),
    ...dyes.filter(([, value]) => !isHex(value)).map(([name]) => `dyes.${name} must be a #rrggbb colour`),
  ];
  return [...found, ...groundProblems(theme(site).colors)];
}

export const owambe = {
  label: 'Owambe',
  heroPhoto: false,
  cover,
  sections: { hero, colours, rsvp: (ctx) => rsvp(ctx, strips(HANGING)) },
  strings: JSON.parse(readFileSync(new URL('./strings.json', import.meta.url), 'utf8')),
  tokens: (site) => ({ colours: clothOf(site).colours }),
  theme,
  problems,
  assets: ({ site, outDir }) => assets({ cloth: clothOf(site), dyes: { ...clothOf(site).dyes, ...site.dyes }, outDir }),
};
