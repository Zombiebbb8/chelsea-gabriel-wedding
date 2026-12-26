import { esc } from '../../build/lib/html.mjs';
import { icons } from '../partials/icons.mjs';
import { credit } from '../partials/shell.mjs';

const options = (values) => values.map((v) => `<option>${esc(v)}</option>`).join('');

function field({ i18n }, name, { type = 'text', half = false, optional = false, ...attrs } = {}) {
  const extra = Object.entries(attrs).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
  return `<div class="field${half ? ' half' : ''}">${i18n.el('label', `rsvp.${name}`, { for: `f-${name}` })}
    <input id="f-${name}" name="${name}" type="${type}"${optional ? '' : ' required'}${extra}></div>`;
}

/** @param {string} [backdrop] a design's own artwork behind the form */
export function rsvp(ctx, backdrop = '') {
  // Without a backend nothing is sent, so the thank-you must not say it was.
  const live = Boolean(ctx.site.backend);
  const { site, i18n, calendar } = ctx;
  const guests = Array.from({ length: site.rsvp.maxGuests }, (_, i) => String(i + 1));
  const radio = (value, checked) => `<label class="choice"><input type="radio" name="attending" value="${value}"${checked ? ' checked' : ''}><span class="choice-dot"></span>${i18n.el('span', `rsvp.${value}`)}</label>`;
  const head = (cls, eyebrow, title) => `<header class="head reveal ${cls}">${i18n.el('p', eyebrow, { class: 'eyebrow' })}${i18n.el('h2', title, { class: 'title' })}</header>`;
  const cal = (label, href, blank) => `<a class="chip" href="${esc(href)}"${blank ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
  const turnstile = site.backend?.turnstileKey
    ? `<div class="cf-turnstile" data-sitekey="${site.backend.turnstileKey}" data-callback="onTurnstileSuccess" data-expired-callback="onTurnstileExpired" data-theme="light"></div>` : '';

  return `<section id="rsvp" class="paper-alt rsvp">${backdrop}<div class="wrap split">
  <div>${head('ask', 'rsvp.deadline', 'rsvp.title')}${head('done', live ? 'rsvp.doneEyebrow' : 'rsvp.exampleEyebrow', 'rsvp.doneTitle')}
    ${i18n.el('p', 'rsvp.intro', { class: 'lede ask' })}</div>
  <div>
    <form id="rsvpForm" class="form ask" novalidate>
      <fieldset class="field"><legend>${i18n.el('span', 'rsvp.attendance')}</legend><div class="choices">${radio('yes', true)}${radio('no')}</div></fieldset>
      ${field(ctx, 'first', { half: true, autocomplete: 'given-name' })}
      ${field(ctx, 'last', { half: true, optional: true, autocomplete: 'family-name' })}
      ${field(ctx, 'email', { type: 'email', autocomplete: 'email' })}
      ${field(ctx, 'phone', { type: 'tel', optional: true, autocomplete: 'tel' })}
      <div class="field half when-yes">${i18n.el('label', 'rsvp.guests', { for: 'f-guests' })}<select id="f-guests" name="guests">${options(guests)}</select></div>
      <div class="field half when-yes">${i18n.el('label', 'rsvp.meal', { for: 'f-meal' })}<select id="f-meal" name="meal">${options(site.rsvp.meals)}</select></div>
      <div class="field when-yes">${i18n.el('label', 'rsvp.song', { for: 'f-song' })}<input id="f-song" name="song" type="text"></div>
      <div class="field">${i18n.el('label', 'rsvp.message', { for: 'f-message' })}<textarea id="f-message" name="message" rows="3"></textarea></div>
      <div class="trap" aria-hidden="true"><input type="text" id="f-website" name="website" tabindex="-1" autocomplete="off"></div>
      ${turnstile}
      <p class="form-error" id="rsvpError" role="alert" hidden></p>
      ${i18n.el('button', 'rsvp.submit', { class: 'btn btn-solid', type: 'submit', id: 'rsvpSubmit' })}
    </form>
    <div class="done thanks" id="rsvpThanks" tabindex="-1">${i18n.el('p', live ? 'rsvp.received' : 'rsvp.example', { class: 'lede if-coming' })}${i18n.el('p', live ? 'rsvp.declined' : 'rsvp.example', { class: 'lede if-declined' })}${credit(ctx, 'thanks-credit if-coming', 'credit.love', 'credit.get')}</div>
    <div class="extras"><p class="extras-label">${icons.calendar}${i18n.text('rsvp.calendar')}</p>
      ${cal('Google', calendar.google, true)}${cal('Apple', calendar.apple)}${cal('Outlook', calendar.outlook, true)}
      <button type="button" class="chip" id="share">${icons.share}${i18n.el('span', 'rsvp.share')}</button></div>
  </div></div></section>`;
}
