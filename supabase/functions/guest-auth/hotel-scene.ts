import type { Hotel } from './hotels.ts';

const SKIES = ['day', 'dusk', 'night'] as const;
const GROUND = 196;

interface Block { x: number; width: number; height: number; tone?: 'side' }

/** Four silhouettes, so neighbouring cards never look the same. */
const BUILDINGS: Block[][] = [
  [{ x: 92, width: 72, height: 74, tone: 'side' }, { x: 164, width: 86, height: 140 }, { x: 250, width: 62, height: 52, tone: 'side' }],
  [{ x: 86, width: 74, height: 84 }, { x: 240, width: 74, height: 84 }, { x: 160, width: 80, height: 108, tone: 'side' }],
  [{ x: 80, width: 34, height: 52, tone: 'side' }, { x: 286, width: 34, height: 52, tone: 'side' }, { x: 114, width: 38, height: 88 }, { x: 248, width: 38, height: 88 }, { x: 152, width: 96, height: 124, tone: 'side' }],
  [{ x: 90, width: 74, height: 118 }, { x: 164, width: 72, height: 80, tone: 'side' }, { x: 236, width: 74, height: 118 }],
];

function block({ x, width, height, tone }: Block, seed: number): string {
  const top = GROUND - height;
  const columns = Math.floor((width - 12) / 18);
  const rows = Math.floor((height - 26) / 20);
  const inset = (width - (columns * 18 - 8)) / 2;
  const windows = Array.from({ length: columns * rows }, (_, i) => {
    const lit = (i * 7 + seed * 5) % 4 !== 0;
    return `<rect class="${lit ? 's-lit' : 's-dim'}" x="${x + inset + (i % columns) * 18}" y="${top + 13 + Math.floor(i / columns) * 20}" width="10" height="12"/>`;
  }).join('');
  return `<rect class="${tone === 'side' ? 's-side' : 's-wall'}" x="${x}" y="${top}" width="${width}" height="${height}"/>`
    + `<rect class="s-roof" x="${x - 3}" y="${top - 5}" width="${width + 6}" height="5"/>${windows}`;
}

const palm = (x: number, height: number): string => {
  const y = GROUND - height;
  const fronds = [[-26, 6], [-20, -11], [0, -18], [20, -11], [26, 6]]
    .map(([dx, dy]) => `M${x} ${y}q${dx * 0.5} ${dy - 9} ${dx} ${dy + 5}`).join('');
  return `<path class="s-trunk" d="M${x} ${GROUND + 6}q-5 ${-height / 2} 0 ${-height - 6}"/><path class="s-frond" d="${fronds}"/>`;
};

const POOL = '<ellipse class="s-deck" cx="200" cy="218" rx="118" ry="14"/><ellipse class="s-water" cx="200" cy="217" rx="104" ry="9.5"/><path class="s-ripple" d="M150 216h34M206 219h42"/>';
const PATH = '<path class="s-deck" d="M188 196h24l22 44h-68z"/>';

const umbrellas = (seed: number): string => {
  const { x, width, height } = BUILDINGS[seed % BUILDINGS.length].reduce((a, b) => (b.height > a.height ? b : a));
  const y = GROUND - height - 5;
  return [0.28, 0.72].map((at) => {
    const cx = x + width * at;
    return `<path class="s-trunk" d="M${cx} ${y}v-15"/><path class="s-shade" d="M${cx - 13} ${y - 12}q13 -14 26 0z"/>`;
  }).join('');
};

/** A drawing for hotels without a photo we may use. It shows a pool or a sky bar only where there is one. */
export function hotelScene(hotel: Hotel, index: number): string {
  const has = (what: RegExp): boolean => (hotel.amenities ?? []).some((a) => what.test(a));
  const building = BUILDINGS[index % BUILDINGS.length];
  return `<svg class="hotel-scene" data-sky="${SKIES[index % SKIES.length]}" viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">`
    + `<circle class="s-sun" cx="${index % 2 ? 334 : 60}" cy="88" r="17"/>`
    + '<path class="s-far" d="M0 150q60 -52 128 -22t118 -20 154 26v110H0z"/><path class="s-near" d="M0 176q84 -34 172 -10t228 -14v92H0z"/>'
    + `<rect class="s-lawn" y="${GROUND}" width="400" height="44"/>`
    + building.map((b, i) => block(b, index + i)).join('')
    + `<path class="s-door" d="M190 ${GROUND}v-19q10 -8 20 0v19z"/>`
    + (has(/sky bar/i) ? umbrellas(index) : '')
    + (has(/pool/i) ? POOL : PATH)
    + palm(48 + (index % 3) * 8, 64) + palm(348 - (index % 2) * 10, 80)
    + '</svg>';
}
