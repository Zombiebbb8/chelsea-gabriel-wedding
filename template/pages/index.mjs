import { esc } from '../../build/lib/html.mjs';
import { giftIsReady } from '../../build/lib/config.mjs';
import { icons } from '../partials/icons.mjs';
import { heading, layout, lockedCard } from '../partials/shell.mjs';
import * as home from '../sections/home.mjs';
import { rsvp } from '../sections/rsvp.mjs';

const SECTIONS = { ...home, rsvp };

async function homePage(ctx) {
  const available = { ...SECTIONS, ...ctx.design.sections };
  const parts = [];
  for (const id of ctx.sections) {
    if (!available[id]) throw new Error(`Unknown section "${id}" in site.json`);
    parts.push(await available[id](ctx));
  }
  return layout(ctx, { id: 'home', path: '/', cover: await ctx.design.cover(ctx) }, parts.join('\n'));
}

/** Swap every catalogue photo for a resized copy before it reaches the browser. */
async function webCatalog(node, image) {
  if (Array.isArray(node)) return Promise.all(node.map((n) => webCatalog(n, image)));
  if (node === null || typeof node !== 'object') return node;
  const entries = await Promise.all(Object.entries(node).map(async ([key, value]) => {
    if (key !== 'image') return [key, await webCatalog(value, image)];
    return [key, (await image(value.replace(/^photos\//, ''), [900])).src];
  }));
  return Object.fromEntries(entries);
}

async function attirePage(ctx) {
  const attire = { ...ctx.site.attire, catalog: await webCatalog(ctx.site.attire.catalog, ctx.image) };
  const body = `<section id="attire" class="night page-top"><div class="wrap narrow">${heading(ctx, 'attire', 'h1')}
  <div id="attire-content">${lockedCard(ctx, 'attire')}</div>
  <div id="attire-order" class="ao-portal" hidden>
    <div id="ao-portal-body">
      <div class="ao-portal-head"><span class="ao-eyebrow">For Confirmed Guests</span><h2 class="ao-heading">Order Your Aso-Ebi</h2></div>
      <ol class="ao-steps" id="ao-steps"></ol>
      <div class="ao-panel" id="ao-panel"></div>
    </div>
  </div></div></section>`;
  return layout(ctx, { id: 'attire', path: '/attire', title: 'Attire', config: { attire } }, body);
}

const travelPage = (ctx) => layout(ctx, { id: 'travel', path: '/travel', title: 'Travel & Stay' },
  `<section id="travel" class="paper page-top"><div class="wrap">${heading(ctx, 'travel', 'h1')}
  <div id="travel-content">${lockedCard(ctx, 'travel')}</div></div></section>`);

function giftCard({ i18n }, gift) {
  const copy = (value) => `<p class="gift-value">${esc(value)}</p><button type="button" class="btn btn-line" data-copy="${esc(value)}">Copy</button>`;
  const body = {
    bank: () => `${icons.bank}<p class="eyebrow">${esc(gift.label)}</p><h3>${esc(gift.name)}</h3>${copy(gift.number)}`,
    registry: () => `${icons.gift}<p class="eyebrow">${esc(gift.label)}</p><h3>${esc(gift.name)}</h3>${i18n.el('p', 'gifts.registryText')}${i18n.el('a', 'gifts.registryLink', { class: 'btn btn-line', href: gift.url, target: '_blank', rel: 'noopener' })}`,
    crypto: () => `${icons.coin}<p class="eyebrow">${esc(gift.label)}</p><h3>${esc(gift.name)}</h3>${copy(gift.address)}`,
  }[gift.type];
  return `<article class="gift reveal">${body()}</article>`;
}

function giftsPage(ctx) {
  const ready = ctx.site.gifts.filter(giftIsReady);
  const note = ready.some((g) => g.type === 'registry') ? 'gifts.noteRegistry' : 'gifts.note';
  return layout(ctx, { id: 'gifts', path: '/gifts', title: 'Gifts' },
    `<section id="gifts" class="night page-top"><div class="wrap narrow">${heading(ctx, 'gifts', 'h1')}
  ${ctx.i18n.el('p', note, { class: 'lede reveal' })}
  <div class="gifts">${ready.map((g) => giftCard(ctx, g)).join('')}</div></div></section>`);
}

const notFoundPage = (ctx) => layout(ctx, { id: 'lost', path: '/404', title: 'Page not found' },
  `<section class="night page-top lost"><div class="wrap narrow"><header class="head"><p class="eyebrow">Page not found</p><h1 class="title">This page has <em>moved</em></h1></header>
  <a class="btn btn-line" href="/">Back to the invitation</a></div></section>`);

const PAGES = { attire: attirePage, travel: travelPage, gifts: giftsPage };

/** Returns { fileName: html } for every page this site has switched on. */
export async function renderPages(ctx) {
  const extra = await Promise.all(ctx.pages.map(async (id) => {
    if (!PAGES[id]) throw new Error(`Unknown page "${id}" in site.json`);
    return [id, await PAGES[id](ctx)];
  }));
  return { index: await homePage(ctx), ...Object.fromEntries(extra), 404: notFoundPage(ctx) };
}
