import { esc, json } from '../build/lib/html.mjs';
import { dotMark } from '../template/partials/brand.mjs';
import { CURRENCIES, DESIGN_CHOICES, EVENT_TYPES, SERVICES } from './choices.mjs';
import { designs } from './designs.mjs';
import { PRODUCT } from './product.mjs';

const TITLE = 'RSVPhub · Your own invitation website';
const DESCRIPTION = 'An online invitation with your names, your colours and RSVPs in one place. Five designs, from a sealed envelope to a boarding pass. Join the waiting list.';
const FONTS = 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Pinyon+Script&display=swap';

const PALETTES = { olive: 'Olive and gold', sea: 'Sea and clay', wine: 'Wine and rose', indigo: 'Indigo and marigold' };

const CHOICES = [
  ['Colours and fonts', 'Match your outfits, your flowers or your aso-ebi.'],
  ['Your photos and story', 'Your pictures, sized to load quickly on a phone.'],
  ['More than one language', 'Guests switch with one tap, so family abroad and at home both feel invited.'],
  ['Music and movement', 'A song when it opens. Petals, fireflies or a calm, still page.'],
  ['What guests can do', 'RSVP, choose a meal, find the venue, save the date.'],
  ['Who gets in', 'Add an entry code if the invitation is only for your guests.'],
];

const scene = `<svg class="scene" viewBox="0 0 360 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <rect class="sky" width="360" height="640"/><circle class="sun" cx="236" cy="398" r="50"/>
  <path class="h1" d="M0 398C70 352 128 372 188 392S300 416 360 366V640H0Z"/>
  <path class="h2" d="M0 446C60 428 110 402 176 430S290 474 360 432V640H0Z"/>
  <path class="h3" d="M0 506C80 470 150 494 214 512S320 520 360 492V640H0Z"/>
  <path class="h4" d="M0 566C60 548 150 546 222 566S330 582 360 560V640H0Z"/></svg>`;

const preview = `<div class="try">
  <div class="phone" id="preview" data-palette="olive">
    ${scene}
    <div class="fall" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
    <p class="phone-text"><span>Together with their families</span><strong><b id="nameA">Imani</b> &amp; <b id="nameB">Tomas</b></strong><span>request the pleasure of your company</span></p>
  </div>
  <form class="controls" id="controls" autocomplete="off">
    <p class="controls-title">Try it with your names</p>
    <div class="pair">
      <label>Your name<input name="a" maxlength="14" placeholder="Imani"></label>
      <label>Partner's name<input name="b" maxlength="14" placeholder="Tomas"></label>
    </div>
    <fieldset><legend>Colours</legend><div class="swatches">${Object.entries(PALETTES).map(([id, label], i) =>
      `<label class="swatch" data-palette="${id}"><input type="radio" name="palette" value="${id}"${i === 0 ? ' checked' : ''}><span class="chip"></span><span class="sr">${label}</span></label>`).join('')}</div></fieldset>
    <label class="toggle"><input type="checkbox" name="petals" checked><span></span>Falling petals</label>
  </form>
</div>`;

const ways = `<section class="ways" id="ways"><h2>Two ways to get yours</h2>
  <div class="way-list">
    <article><h3>We make it for you</h3><p>Send us your names, photos and colours. We set everything up and show you before any guest sees it.</p>
      <p class="when">Opening first</p><a class="btn" href="#join" data-service="done_for_you">Make it for me</a></article>
    <article><h3>Make it yourself</h3><p>Pick a design, add your own details and change them whenever you like.</p>
      <p class="when">Coming later. We'll write when it's ready.</p><a class="btn btn-line" href="#join" data-service="self_service">I'll make it myself</a></article>
  </div>
  <p class="pay">You'll be able to pay in Nigerian naira or another currency, and you'll see the price before you pay anything.</p></section>`;

const options = (choices) => Object.entries(choices).map(([id, label]) => `<option value="${id}">${label}</option>`).join('');

const waitlistForm = (backend) => `<form id="waitlist" class="form" novalidate>
  <label>Your name<input name="name" autocomplete="name" maxlength="120" required></label>
  <label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
  <label>What are you celebrating?<select name="event_type">${options(EVENT_TYPES)}</select></label>
  <label>Which design do you like?<select name="design"><option value="">Not sure yet</option>${options(DESIGN_CHOICES)}</select></label>
  <label>Who should set it up?<select name="service"><option value="">Not sure yet</option>${options(SERVICES)}</select></label>
  <label>What would you like to pay in?<select name="pay_in"><option value="">Not sure yet</option>${options(CURRENCIES)}</select></label>
  <label>Event date <small>If you know it</small><input name="event_date" type="date"></label>
  <div class="trap" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <div class="cf-turnstile" data-sitekey="${esc(backend.turnstileKey)}" data-theme="light"></div>
  <p class="error" id="error" role="alert" hidden></p>
  <button class="btn" type="submit">Join the waiting list</button>
  <p class="fine">We only use this to write to you about your invitation.</p>
</form>
<div id="joined" class="joined" tabindex="-1" hidden><h3>You're on the list</h3><p>Thank you, <span id="joinedName"></span>. We'll write to you as soon as we're ready to make yours.</p><a class="link" href="#designs">Look at the designs again</a></div>`;

/** @returns {Promise<string>} the complete HTML of the "Create yours" page */
export async function createPage({ assets, image, backend }) {
  const url = `${PRODUCT.url}/create`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TITLE}</title>
<meta name="description" content="${DESCRIPTION}">
<meta name="referrer" content="no-referrer">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:title" content="${TITLE}"><meta property="og:description" content="${DESCRIPTION}">
<meta property="og:image" content="${PRODUCT.url}/assets/rsvphub-share.png">
<link rel="canonical" href="${url}"><link rel="icon" href="/assets/rsvphub-icon.png"><link rel="apple-touch-icon" href="/assets/rsvphub-icon.png">
<meta name="theme-color" content="#ffffff">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(FONTS)}">
<link rel="stylesheet" href="${assets.css}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><p class="brand">${dotMark}RSVPhub</p><a class="link" href="#join">Join the waiting list</a></header>
<main id="main">
<section class="hero">
  <div class="hero-text"><h1>An invitation that opens like a real one</h1>
    <p class="lead">Guests tap to open it, find your story inside, and RSVP from their phone. It's your own website, in your colours.</p>
    <div class="actions"><a class="btn" href="#join">Join the waiting list</a><a class="link" href="#designs">See the designs</a></div></div>
  ${preview}
</section>
${await designs(image)}
<section class="choices"><h2>What you choose</h2><dl>${CHOICES.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></section>
${ways}
<section class="join" id="join"><div class="join-text">${dotMark}<h2>Be one of the first</h2>
  <p>We're making invitations for a small group first. Tell us about your event and we'll write to you when it's your turn. Joining is free and you're not committing to anything.</p></div>
  <div class="card">${waitlistForm(backend)}</div></section>
</main>
<footer class="end"><p class="brand">${dotMark}RSVPhub</p><a class="link" href="#designs">Designs</a></footer>
<script type="application/json" id="config">${json({ url: backend.url, anonKey: backend.anonKey })}</script>
<script src="${assets.js}" defer></script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
</body>
</html>
`;
}
