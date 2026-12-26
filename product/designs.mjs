import { esc } from '../build/lib/html.mjs';
import { boarding } from '../template/designs/boarding/design.mjs';
import { editorial } from '../template/designs/editorial/design.mjs';
import { BEDS } from '../template/designs/garden/beds.mjs';
import { CLOTHS } from '../template/designs/owambe/cloths.mjs';
import { DESIGN_CHOICES } from './choices.mjs';

const stripes = ({ main, dark, light }) => `repeating-linear-gradient(90deg,${dark} 0 4px,${main} 4px 15px,${light} 15px 17px,${main} 17px 22px)`;
const blooms = ([a, b, c]) => [[a, '32% 34%'], [b, '70% 40%'], [c, '46% 72%']]
  .map(([[, { main }], at]) => `radial-gradient(circle at ${at},${main} 0 25%,transparent 26%)`).join(',');

const looksOf = (source, describe) => Object.entries(source).map(([id, look]) => ({ id, label: look.label, colors: look.colors, ...describe(look) }));

/**
 * What the page says about each design. shots: [screen, what the picture shows, caption].
 * A design that comes in several looks lists them, and has every screen photographed in each one.
 */
const DESIGN_PAGES = {
  envelope: {
    path: '/demo', text: 'Quiet and formal. Guests break a wax seal, and your names appear over your favourite photo.',
    shots: [['closed', 'a sealed envelope with a wax seal', 'They open the envelope'], ['open', 'the names Imani and Tomas over an illustrated sunset', 'They see your day'],
      ['yes', 'the RSVP form', 'They reply in a minute']],
  },
  owambe: {
    path: '/owambe', text: 'For a proper Nigerian party. Strips of aso-oke part to show your names, your aso-ebi colours get a section of their own, and guests who say yes get sprayed.',
    pick: 'Pick a cloth', looks: looksOf(CLOTHS, ({ colours, dyes }) => ({ note: colours, swatch: stripes(dyes) })),
    shots: [['closed', 'a curtain of woven strips', 'They part the cloth'], ['open', 'the names Bisola and Kunle above a pleated fan', 'They see your day'],
      ['yes', 'banknotes falling after an RSVP', 'They say yes and get sprayed']],
  },
  garden: {
    path: '/garden', text: 'For a day outdoors. Guests tip out a packet of seeds and flowers grow up around your names. Every yes makes another bed bloom.',
    pick: 'Pick your flowers', looks: looksOf(BEDS, ({ note, flowers }) => ({ note, swatch: blooms(flowers) })),
    shots: [['closed', 'a packet of flower seeds', 'They plant the seeds'], ['open', 'the names Florence and Emeka above growing flowers', 'Your day comes into bloom'],
      ['yes', 'flowers and petals around a thank-you', 'They say yes and it blooms']],
  },
  editorial: {
    path: '/editorial', text: 'You, on the cover. Guests turn the page on your own wedding magazine, with a contents list, your story and a reply card to fill in.',
    colors: editorial.theme({}).colors,
    shots: [['closed', 'a magazine cover with the names Ada and Luca', 'They turn the page'], ['open', 'the headline Ada marries Luca above a contents list', 'They read all about it'],
      ['yes', 'camera flashes around a thank-you', 'They say yes and the cameras flash']],
  },
  boarding: {
    path: '/boarding', text: 'For a wedding worth flying to. Guests tear their boarding pass, and a departures board spins round to your names.',
    colors: boarding.theme({}).colors,
    shots: [['closed', 'a boarding pass from you to Zanzibar', 'They tear the pass'], ['open', 'a departures board showing the names Zuri and Kofi', 'The board calls your day'],
      ['yes', 'paper planes and a Confirmed stamp', 'They say yes and it is stamped']],
  },
};

async function picture(image, file, alt, { sizes = '(max-width: 700px) 64vw, 280px', widths = [360, 720], look } = {}) {
  const img = await image(file, widths);
  return `<img src="${img.src}" srcset="${img.srcset}" sizes="${sizes}" width="${img.width}" height="${img.height}" alt="${esc(alt)}" loading="lazy" decoding="async"${look ? ` data-look="${look}"` : ''}>`;
}

/** One screen, or the same screen in every look; CSS shows the one that is picked. */
const screens = (image, id, looks, screen, shows) => Promise.all(looks
  ? looks.map((look) => picture(image, `${id}-${look.id}-${screen}.webp`, `Phone showing ${shows}, ${look.label}`, { look: look.id }))
  : [picture(image, `${id}-${screen}.webp`, `Phone showing ${shows}`)]);

const picker = (id, pick, looks) => `<form class="looks" data-for="${id}" autocomplete="off"><fieldset><legend>${pick}</legend><div>${looks.map(({ id: look, label, note, swatch }, i) =>
  `<label class="look"><input type="radio" name="look" value="${look}"${i === 0 ? ' checked' : ''}><span style="background:${swatch}"></span>${label}<small>${note}</small></label>`).join('')}</div></fieldset></form>`;

/** Each design sits on its own colours, and those change with the look. */
const colouring = (id, { colors, looks }) => {
  const paint = (selector, c) => `${selector}{--ground:${c.ground};--on:${c.groundInk}}`;
  if (!looks) return colors ? paint(`#${id}`, colors) : '';
  return looks.map((look) => `${paint(`#${id}[data-look="${look.id}"]`, look.colors)}#${id}[data-look="${look.id}"] img:not([data-look="${look.id}"]){display:none}`).join('');
};

async function article(image, [id, design]) {
  const { path, text, pick, looks, colors, shots } = design;
  const label = DESIGN_CHOICES[id];
  const phones = await Promise.all(shots.map(async ([screen, shows, caption]) => `<li>${(await screens(image, id, looks, screen, shows)).join('')}<p>${caption}</p></li>`));
  return `<article class="design${colors || looks ? ' coloured' : ''}" id="${id}"${looks ? ` data-look="${looks[0].id}"` : ''}><div class="design-text"><h3>${label}</h3>
    <p>${text}</p>
    ${looks ? picker(id, pick, looks) : ''}<div class="actions"><a class="btn" href="${path}">Open the ${label} example</a><a class="link" href="#join" data-design="${id}">I'd like this one</a></div></div>
  <ul class="phones">${phones.join('')}</ul></article>`;
}

/** Every design side by side, so nobody has to scroll past four to find the fifth. */
async function overview(image, pages) {
  const items = await Promise.all(pages.map(async ([id, { looks }]) => {
    const cover = await picture(image, `${id}-${looks ? `${looks[0].id}-` : ''}closed.webp`, '', { sizes: '(max-width: 700px) 38vw, 200px' });
    return `<li><a href="#${id}">${cover}<span>${DESIGN_CHOICES[id]}</span></a></li>`;
  }));
  return `<nav class="overview" aria-label="Designs"><ul>${items.join('')}</ul></nav>`;
}

/** @returns {Promise<string>} every design a customer can choose, with its example */
export async function designs(image) {
  const pages = Object.entries(DESIGN_PAGES);
  const [nav, ...articles] = await Promise.all([overview(image, pages), ...pages.map((page) => article(image, page))]);
  return `<style>${pages.map(([id, page]) => colouring(id, page)).join('')}</style><section class="designs" id="designs"><h2>Choose your design</h2>
${nav}
${articles.join('\n')}</section>`;
}
