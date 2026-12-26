import { readFileSync } from 'node:fs';
import { esc, json, join } from '../../build/lib/html.mjs';
import { icons } from './icons.mjs';
import { dotMark } from './brand.mjs';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const BOOT = read('partials/boot.js').trim();

const NAV_ORDER = ['story', 'party', 'details', 'colours', 'attire', 'venue', 'travel', 'timeline', 'gallery', 'rsvp', 'photos', 'faq', 'gifts'];
const LANGUAGE_NAMES = { en: 'English', ig: 'Igbo', yo: 'Yorùbá', fr: 'Français', es: 'Español', pt: 'Português' };

/** Eyebrow, title and rule shared by every section. */
export const heading = ({ i18n }, key, level = 'h2') => `<header class="head reveal">
  ${i18n.el('p', `${key}.eyebrow`, { class: 'eyebrow' })}
  ${i18n.el(level, `${key}.title`, { class: 'title' })}
</header>`;

/** Placeholder shown until a confirmed guest arrives on their private link. */
export function lockedCard({ i18n }, key) {
  const cta = i18n.has(`${key}.lockedCta`) ? `${key}.lockedCta` : 'attire.lockedCta';
  return `<div class="locked reveal">
  ${icons.lock}
  ${i18n.el('h3', `${key}.lockedTitle`, { class: 'locked-title' })}
  ${i18n.el('p', `${key}.locked`, { class: 'locked-when' })}
  ${i18n.el('p', `${key}.lockedText`, { class: 'locked-msg' })}
  ${i18n.el('a', cta, { class: 'btn btn-line locked-cta', href: '/#rsvp' })}
</div>`;
}

export async function photo({ image }, item, { widths, sizes, eager = false, className }) {
  const img = await image(item.src, widths);
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img${className ? ` class="${className}"` : ''} src="${img.src}" srcset="${img.srcset}" sizes="${sizes}" width="${img.width}" height="${img.height}" alt="${esc(item.alt)}" style="object-position:${esc(item.focus ?? '50% 50%')}" ${loading} decoding="async">`;
}

function head(ctx, page) {
  const { site, couple, dates, place, assets } = ctx;
  const title = page.title ? `${page.title} · ${couple}` : `${couple} · ${dates.long} · ${place}`;
  const description = page.description ?? `Join us as ${couple} celebrate their wedding on ${dates.long} in ${place}.`;
  const url = `${site.url}${page.path}`;
  const share = `${site.url}/photos/${site.images.share}`;
  const meta = (attr, name, content) => `<meta ${attr}="${name}" content="${esc(content)}">`;
  return join(
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(title)}</title>`,
    meta('name', 'description', description),
    meta('property', 'og:type', 'website'), meta('property', 'og:url', url),
    meta('property', 'og:title', title), meta('property', 'og:description', description),
    meta('property', 'og:image', share), meta('name', 'twitter:card', 'summary_large_image'),
    `<link rel="canonical" href="${url}">`,
    `<link rel="apple-touch-icon" href="/photos/${site.images.icon}"><link rel="icon" href="/photos/${site.images.icon}">`,
    meta('name', 'theme-color', site.theme.colors.night),
    `<script>window.PAGE=${json({ id: page.id, gated: Boolean(site.access) && page.id !== 'lost', storage: ctx.storage })};${BOOT}</script>`,
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    `<link rel="stylesheet" href="${esc(site.theme.fontsUrl)}">`,
    `<link rel="stylesheet" href="${assets.css}">`,
  );
}

function languages({ site }) {
  if (site.languages.length < 2) return '';
  const buttons = site.languages.map((l, i) =>
    `<button type="button" class="lang" data-lang="${l}" lang="${l}" aria-pressed="${i === 0}" aria-label="${LANGUAGE_NAMES[l] ?? l}">${l.toUpperCase()}</button>`);
  return `<div class="langs" role="group" aria-label="Language">${buttons.join('')}</div>`;
}

function nav(ctx, page) {
  const { i18n, site, sections, pages } = ctx;
  const items = NAV_ORDER.filter((id) => sections.includes(id) || pages.includes(id)).map((id) => {
    const isPage = pages.includes(id);
    const href = isPage ? `/${id}` : page.id === 'home' ? `#${id}` : `/#${id}`;
    const current = isPage && page.id === id;
    return i18n.el('a', `nav.${id}`, { href, 'data-section': isPage ? null : id, 'aria-current': current ? 'page' : null });
  });
  const rsvp = page.id === 'home' ? '#rsvp' : '/#rsvp';
  return `<header id="nav" class="nav${page.id === 'home' ? ' nav-over' : ''}">
  <a class="nav-mono" href="/" aria-label="${esc(ctx.couple)}, home">${esc(site.couple.monogram)}</a>
  ${languages(ctx)}
  <div class="menu" id="menu">
    <button type="button" class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="menuList">${i18n.el('span', 'nav.explore', { id: 'menuLabel' })}${icons.chevron}</button>
    <nav class="menu-list" id="menuList" aria-label="Sections">${items.join('')}</nav>
  </div>
  ${sections.includes('rsvp') ? i18n.el('a', 'nav.rsvp', { class: 'btn btn-solid nav-rsvp only-unanswered', href: rsvp }) : ''}
</header>`;
}

function gate({ site, i18n }) {
  if (!site.access) return '';
  const hint = site.access.hint;
  const langs = Object.entries(hint).map(([l, v]) => ` data-${l}="${esc(v)}"`).join('');
  return `<div id="gate" class="cover">
  <p class="gate-mono" aria-hidden="true">${esc(site.couple.monogram)}</p>
  <form id="gateForm" class="gate-form" novalidate>
    ${i18n.el('label', 'gate.title', { for: 'gateInput', class: 'gate-title' })}
    <input id="gateInput" class="gate-input" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="gateError gateHint">
    ${i18n.el('p', 'gate.error', { id: 'gateError', class: 'gate-error', role: 'alert', hidden: true })}
    ${i18n.el('button', 'gate.submit', { class: 'btn btn-line', type: 'submit' })}
    <p id="gateHint" class="gate-hint"${langs}>${esc(hint[site.languages[0]])}</p>
  </form>
</div>`;
}

function music({ site, i18n }) {
  if (!site.music) return '';
  const { src, title, artist, volume } = site.music;
  return `<button type="button" id="music" class="music" aria-pressed="false" title="${esc(`${title} — ${artist}`)}">
  <span class="music-play">${icons.play}</span><span class="music-pause">${icons.pause}</span>
  ${i18n.el('span', 'music.play', { class: 'music-label' })}
</button>
<audio id="audio" src="/${src}" loop preload="none" data-volume="${volume}"></audio>`;
}

const guestBar = ({ pages, i18n }) => `<aside id="guestBar" class="guest-bar" hidden>
  <p><strong id="guestName"></strong> <span id="guestStatus"></span></p>
  <p id="guestDays"></p>
  ${pages.includes('attire') ? `<a class="btn btn-line" href="/attire" id="guestAttire" hidden>Order aso-ebi</a>` : ''}
</aside>`;

/** The small "made with" line. A customer can switch it off with "credit": false. */
export const credit = ({ i18n, site, createUrl }, className, first, second) => (site.credit === false ? '' :
  `<p class="${className}">${i18n.el('span', first)} ${i18n.el('a', second, { href: `${createUrl}?from=${site.slug}` })}</p>`);

const footer = (ctx) => {
  const { i18n, couple, dates, site } = ctx;
  return `<footer class="foot">
  <p class="foot-names">${esc(couple)}</p>
  <p class="foot-line">${dates.long} · ${i18n.el('span', 'place.full')}</p>
  <figure class="foot-qr">
    <img src="/qr.png" width="120" height="120" loading="lazy" alt="QR code for ${esc(new URL(site.url).host)}">
    <figcaption>${i18n.el('span', 'footer.qr')}<a href="/qr.png" download="${site.slug}-qr.png">${i18n.text('footer.download')}</a></figcaption>
  </figure>
  ${site.credit === false ? '' : `<div class="foot-credit">${dotMark}${credit(ctx, 'foot-credit-line', 'credit.by', 'credit.create')}</div>`}
</footer>`;
};

/** Only what the browser needs. Anything here is readable by every visitor. */
export const clientConfig = ({ site, dates, calendar }, extra) => ({
  couple: site.couple, start: site.event.start, numericDate: dates.numeric, longDate: dates.long,
  code: site.access?.code?.trim().toLowerCase() ?? null, backend: site.backend ?? null, effects: site.effects ?? [], url: site.url,
  venue: site.venue, calendar: { apple: calendar.apple }, ...extra,
});

export function layout(ctx, page, body) {
  const home = page.id === 'home';
  return `<!DOCTYPE html>
<html lang="${ctx.site.languages[0]}">
<head>
${head(ctx, page)}
</head>
<body class="page-${page.id}">
<a class="skip" href="#main">Skip to content</a>
${join(home && gate(ctx), home && page.cover)}
<div id="site">
${nav(ctx, page)}
<main id="main">
${home ? body : `${guestBar(ctx)}\n${body}`}
</main>
${footer(ctx)}
</div>
${music(ctx)}
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<script type="application/json" id="config">${json(clientConfig(ctx, page.config))}</script>
<script src="${ctx.assets.js}" defer></script>
${home && ctx.site.backend?.turnstileKey ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>' : ''}
</body>
</html>
`;
}

export { guestBar };
