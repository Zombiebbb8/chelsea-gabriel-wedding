import { readFileSync, existsSync } from 'node:fs';
import { esc, join } from '../../build/lib/html.mjs';
import { icons } from '../partials/icons.mjs';
import { guestBar, heading, lockedCard, photo } from '../partials/shell.mjs';

function illustration({ site, i18n }) {
  if (!site.illustration) return '';
  const file = new URL(`../illustrations/${site.illustration}.html`, import.meta.url);
  if (!existsSync(file)) throw new Error(`Unknown illustration: ${site.illustration}`);
  return `<div class="couple" id="couple" aria-hidden="true">${readFileSync(file, 'utf8')}</div>
${i18n.has('hero.couple') ? i18n.el('p', 'hero.couple', { class: 'couple-line' }) : ''}`;
}

export async function hero(ctx) {
  const { site, i18n, dates, sections } = ctx;
  const img = await photo(ctx, site.images.hero, {
    widths: [640, 960, 1280, 1600], sizes: '(min-width: 900px) 54vw, 100vw', eager: true,
  });
  return `<section id="hero" class="hero">
  <div class="hero-photo">${img}</div>
  <div class="hero-copy">
    ${i18n.el('p', 'hero.eyebrow', { class: 'eyebrow' })}
    <h1 class="hero-names"><span>${esc(site.couple.first)}</span> <i>&amp;</i> <span>${esc(site.couple.second)}</span></h1>
    <p class="hero-date"><span class="sr">${dates.long}</span><span id="heroDate" aria-hidden="true">${dates.numeric}</span></p>
    ${i18n.el('p', 'place.short', { class: 'hero-place' })}
    ${sections.includes('rsvp') ? i18n.el('a', 'hero.cta', { class: 'btn btn-gold only-unanswered', href: '#rsvp' }) : ''}
  </div>
</section>
${guestBar(ctx)}`;
}

export function countdown(ctx) {
  const { i18n } = ctx;
  const unit = (id, digits) => `<div class="count-unit"><span class="count-num" id="count-${id}">${'0'.repeat(digits)}</span>${i18n.el('span', `countdown.${id}`, { class: 'count-name' })}</div>`;
  return `<section id="countdown" class="countdown night">
  ${illustration(ctx)}
  ${i18n.el('p', 'countdown.label', { class: 'eyebrow count-label', id: 'countLabel' })}
  <div class="count" role="timer" aria-live="off">${unit('days', 3)}${unit('hours', 2)}${unit('minutes', 2)}${unit('seconds', 2)}</div>
</section>`;
}

export async function story(ctx) {
  const { site, i18n } = ctx;
  const paragraphs = Array.from({ length: 12 }, (_, i) => `story.p${i + 1}`).filter(i18n.has);
  const slides = await Promise.all(site.images.story.map((item) =>
    photo(ctx, item, { widths: [640, 960, 1280], sizes: '(min-width: 900px) 46vw, 100vw', className: 'slide' })));
  return `<section id="story" class="paper story">
  <div class="story-photos" id="slides">${slides.join('')}<div class="dots" id="dots"></div></div>
  <div class="story-copy">${heading(ctx, 'story')}
    <div class="prose reveal">${paragraphs.map((p) => i18n.el('p', p)).join('')}</div>
  </div>
</section>`;
}

const initials = (name) => {
  const parts = name.trim().split(/\s+/);
  return [parts[0], parts.length > 1 ? parts.at(-1) : ''].map((p) => p.charAt(0)).join('').toUpperCase();
};

export async function party(ctx) {
  const { site, i18n } = ctx;
  const card = async (person) => {
    const face = person.photo
      ? await photo(ctx, { src: person.photo, alt: person.name }, { widths: [320, 640], sizes: '240px' })
      : `<span class="party-mono" aria-hidden="true">${esc(initials(person.name))}</span>`;
    return `<figure class="party-card reveal"><div class="party-face">${face}</div><figcaption>
      ${i18n.el('span', `party.roles.${person.role}`, { class: 'party-role' })}<strong>${esc(person.name)}</strong>${person.note ? `<span>${esc(person.note)}</span>` : ''}
    </figcaption></figure>`;
  };
  const column = async (side) => (site.party[side]?.length
    ? `<div>${i18n.el('h3', `party.sides.${side}`, { class: 'party-side' })}<div class="party-grid">${(await Promise.all(site.party[side].map(card))).join('')}</div></div>`
    : '');
  return `<section id="party" class="paper-alt"><div class="wrap">${heading(ctx, 'party')}
  <div class="party">${await column('bride')}${await column('groom')}</div></div></section>`;
}

export function details(ctx) {
  const { i18n } = ctx;
  const card = (icon, title, body) => `<article class="fact reveal">${icons[icon]}
    ${i18n.el('h3', `details.${title}`)}${i18n.el('p', `details.${body}`)}</article>`;
  return `<section id="details" class="paper-alt"><div class="wrap split">${heading(ctx, 'details')}
  <div class="facts">${card('calendar', 'date', 'dateBody')}${card('pin', 'location', 'locationBody')}${card('glass', 'reception', 'receptionBody')}</div></div></section>`;
}

export function venue(ctx) {
  const { site, i18n, place } = ctx;
  const { lat, lon, name, city, country } = site.venue;
  const pad = name ? 0.01 : 0.09;
  const box = [lon - pad, lat - pad, lon + pad, lat + pad].map((n) => n.toFixed(4)).join(',');
  // A pin claims an exact spot, so it is only drawn once the venue is known.
  const marker = name ? `&marker=${lat},${lon}` : '';
  const row = (icon, key) => (i18n.has(key) ? `<li>${icons[icon]}${i18n.el('span', key)}</li>` : '');
  return `<section id="venue" class="night"><div class="wrap">${heading(ctx, 'venue')}
  <div class="venue reveal">
    <iframe class="venue-map" loading="lazy" title="Map of ${esc(place)}" src="https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(box)}&amp;layer=mapnik${esc(marker)}"></iframe>
    <div class="venue-copy">
      <h3>${esc(name ?? `${city}, ${country}`)}</h3>
      ${i18n.has('venue.blurb') ? i18n.el('p', 'venue.blurb') : ''}
      <ul>${row('pin', 'venue.region')}${row('clock', 'venue.times')}${row('car', 'venue.transport')}
        ${site.venue.weather ? `<li id="weather" hidden>${icons.sun}<span>${i18n.text('venue.weather')}: <b id="weatherNow"></b></span></li>` : ''}</ul>
      ${i18n.el('a', 'venue.maps', { class: 'btn btn-line', href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`, target: '_blank', rel: 'noopener' })}
    </div>
  </div></div></section>`;
}

const lockedSection = (key, tone) => (ctx) => `<section id="${key}" class="${tone}"><div class="wrap split">${heading(ctx, key)}
  <div id="${key}-content" data-opens="${esc(ctx.dates[key])}">${lockedCard(ctx, key)}</div></div></section>`;

export const timeline = lockedSection('timeline', 'paper');
export const photos = lockedSection('photos', 'paper');

export async function gallery(ctx) {
  const items = ctx.site.images.gallery;
  const cell = async (item, index, copy) => {
    const large = await ctx.image(item.src, [1600]);
    const img = await photo(ctx, copy ? { ...item, alt: '' } : item, { widths: [360, 640], sizes: '(min-width: 900px) 320px, 240px' });
    return `<button type="button" class="shot" data-index="${index}" data-full="${large.src}" data-alt="${esc(item.alt)}"${copy ? ' data-clone tabindex="-1" aria-hidden="true"' : ` aria-label="Open photo ${index + 1} of ${items.length}: ${esc(item.alt)}"`}>${img}</button>`;
  };
  // The strip holds the set twice so it can slide by exactly half and loop.
  const strip = await Promise.all([false, true].flatMap((copy) => items.map((item, i) => cell(item, i, copy))));
  return `<section id="gallery" class="night gallery">${heading(ctx, 'gallery')}
  <div class="strip" id="strip"><div class="strip-track">${strip.join('')}</div></div>
  <dialog id="lightbox" class="lightbox" aria-label="Photo viewer">
    <img id="lightboxImg" alt="">
    <p id="lightboxCount" class="lightbox-count" aria-live="polite"></p>
    <button type="button" class="round lightbox-close" data-action="close" aria-label="Close">${icons.close}</button>
    <button type="button" class="round lightbox-prev" data-action="prev" aria-label="Previous photo">${icons.left}</button>
    <button type="button" class="round lightbox-next" data-action="next" aria-label="Next photo">${icons.right}</button>
  </dialog></section>`;
}

export function faq(ctx) {
  const item = ({ q, a }) => `<details class="qa" name="faq"><summary>${esc(q)}<span class="qa-mark" aria-hidden="true"></span></summary><p>${a}</p></details>`;
  return `<section id="faq" class="night"><div class="wrap split">${heading(ctx, 'faq')}<div class="reveal">${join(ctx.faq.map(item))}</div></div></section>`;
}
