import { readFileSync } from 'node:fs';
import { esc } from '../../../build/lib/html.mjs';
import { guestBar, photo } from '../../partials/shell.mjs';
import { groundProblems, layTheme, letters, nameSizes, readAssets } from '../shared.mjs';

const THEME = {
  fontsUrl: 'https://fonts.googleapis.com/css2?family=Libre+Bodoni:ital,wght@0,400;0,500;1,400;1,500&family=Libre+Franklin:wght@400;500;700&display=swap',
  fonts: { serif: 'Libre Bodoni', sans: 'Libre Franklin', script: 'Libre Bodoni' },
  colors: {
    ground: '#f7bccb', groundInk: '#17090c', night: '#b00f27', ink: '#17090c', muted: '#6a5559',
    primary: '#b00f27', primaryDark: '#b00f27', primaryLight: '#e2607a', primaryPale: '#ffdbe2',
    accent: '#e01f3d', accentDark: '#b00f27', accentLight: '#ffc9d4',
    paper: '#ffffff', paperAlt: '#fdeff2', paperDeep: '#f7d5dc', seal: '#8a0b1e',
  },
};
const COVER_LINES = 3;
/** Longer pairs of names are set on two lines, as a masthead must stay big. */
const ONE_LINE = 11;

/** Everything after the first screen is a page of the magazine. The numbers match those CSS prints on each section. */
const pagesOf = ({ sections, i18n }) => sections.filter((id) => id !== 'hero' && id !== 'countdown')
  .map((id, i) => ({ id, number: i + 1, line: i18n.has(`lines.${id}`) ? `lines.${id}` : `nav.${id}` }));

/** The front of a magazine. images.cutout, the couple on a clear background, stands in front of the masthead. */
async function cover(ctx) {
  const { site, i18n, couple, dates } = ctx;
  const { first, second } = site.couple;
  const picture = { widths: [640, 960, 1280], sizes: '(min-width: 700px) 70vh, 100vw' };
  const front = await photo(ctx, { ...site.images.hero, alt: '' }, { ...picture, eager: true, className: 'issue-photo' });
  const cutout = site.images.cutout
    ? await photo(ctx, { ...site.images.hero, src: site.images.cutout, alt: '' }, { ...picture, eager: true, className: 'issue-photo issue-cutout' }) : '';
  const stacked = letters(first) + letters(second) > ONE_LINE;
  const lines = pagesOf(ctx).filter(({ id }) => id !== 'rsvp').slice(0, COVER_LINES);
  return `<div id="intro" class="stand">
  <button type="button" class="issue" id="issue" aria-label="Open the invitation from ${esc(couple)}">
    <span class="issue-page"></span>
    <span class="issue-cover">
      ${front}
      <span class="masthead${stacked ? ' masthead-two' : ''}" style="${nameSizes(site.couple)}"><span>${esc(first)}</span> <span>&amp; ${esc(second)}</span></span>
      ${cutout}
      <span class="issue-foot">
        <span class="issue-stories">${lines.map(({ line }) => i18n.el('span', line)).join('')}</span>
        <span class="issue-line">${i18n.el('b', 'intro.issue')} <span>${dates.long}</span></span>
      </span>
      <img class="issue-code" src="/qr.png" width="72" height="72" alt="">
      <span class="issue-turn">${i18n.el('span', 'intro.tap')}</span>
    </span>
  </button>
</div>`;
}

function hero(ctx) {
  const { site, i18n, sections } = ctx;
  const contents = pagesOf(ctx).map(({ id, number, line }) => `<li><a href="#${id}"><span>${number}</span>${i18n.el('span', line)}</a></li>`);
  return `<section id="hero" class="opener">
  ${i18n.el('h1', 'hero.headline', { class: 'headline', style: nameSizes(site.couple) })}
  <div class="opener-side">
    ${i18n.el('p', 'hero.eyebrow', { class: 'standfirst' })}
    ${sections.includes('rsvp') ? i18n.el('a', 'hero.cta', { class: 'btn btn-solid only-unanswered', href: '#rsvp' }) : ''}
  </div>
  <nav class="contents" aria-labelledby="contentsTitle">${i18n.el('h2', 'hero.contents', { id: 'contentsTitle' })}<ol>${contents.join('')}</ol></nav>
</section>
${guestBar(ctx)}`;
}

const theme = (site) => layTheme(THEME, site.theme);

export const editorial = {
  label: 'Editorial',
  heroPhoto: true,
  cover,
  sections: { hero },
  strings: JSON.parse(readFileSync(new URL('./strings.json', import.meta.url), 'utf8')),
  tokens: (site) => ({
    weekday: new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: site.event.timezone }).format(new Date(site.event.start)),
  }),
  theme,
  problems: (site) => groundProblems(theme(site).colors),
  assets: () => readAssets(import.meta.url),
};
