import { FLOWERS, LEAVES } from './flowers.mjs';

export const BED = { width: 1600, height: 700 };

/** Small repeatable random numbers, so a bed looks the same on every build. */
function seeded(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const round = (n) => Math.round(n * 10) / 10;

/** Where a stem that leans over by `lean` has got to, t of the way up. */
const along = (height, lean, t) => {
  const [a, b, c] = [3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
  return [round(lean * (b + c)), round(-height * (0.4 * a + 0.7 * b + c))];
};

/** Every flower once, to be placed as often as needed with <use>. */
export function seedbox({ flowers, leaf, greens }) {
  const heads = flowers.map(([kind, colours], i) => `<g id="flower-${i}">${FLOWERS[kind](colours)}</g>`);
  return `<svg class="seedbox" width="0" height="0" aria-hidden="true"><defs>${heads.join('')}<g id="leaf-0">${LEAVES[leaf](greens[0], greens[1])}</g><g id="leaf-1">${LEAVES[leaf](greens[2], greens[0])}</g></defs></svg>`;
}

function plant(bed, { x, height, lean, index, wait, random }) {
  const flower = index % bed.flowers.length;
  const [kind, , size] = bed.flowers[flower];
  const leaves = [0.18, 0.42, 0.62].slice(0, bed.leaf === 'slim' ? 3 : 2).map((t, i) => {
    const [lx, ly] = along(height, lean, t);
    const side = (i + index) % 2 ? 1 : -1;
    return `<g transform="translate(${lx} ${ly}) rotate(${round(side * (bed.leaf === 'blade' ? 16 + random() * 12 : 44 + random() * 24))}) scale(${round(0.7 + random() * 0.4)})"><use class="leaf" href="#leaf-${(i + index) % 2}"/></g>`;
  });
  const tilt = round((lean / height) * 60 + (random() - 0.5) * 24);
  const upright = kind === 'tulip' || kind === 'lavender' || kind === 'strelitzia';
  return `<g class="plant" transform="translate(${round(x)} ${BED.height})" style="--w:${Math.round(wait)}ms">
<path class="stem" pathLength="1" d="M0 0C0 ${round(-height * 0.4)} ${round(lean)} ${round(-height * 0.7)} ${round(lean)} ${round(-height)}" stroke="${bed.greens[index % 2]}"/>
${leaves.join('')}<g transform="translate(${round(lean)} ${round(-height)}) rotate(${upright ? tilt * 0.6 : tilt}) scale(${round(size * (0.85 + random() * 0.3))})"><use class="bloom" href="#flower-${flower}"/></g></g>`;
}

/**
 * A row of flowers along the bottom edge: low in the middle, where the words are, and tall at the sides.
 * CSS keeps them as seeds until the page says grow.
 */
export function flowerbed(bed, { seed, count = 30, low = 190, high = 560 }) {
  const random = seeded(seed);
  const plants = Array.from({ length: count }, (_, index) => {
    const x = ((index + 0.5 + (random() - 0.5) * 0.7) / count) * BED.width;
    const edge = Math.abs(x - BED.width / 2) / (BED.width / 2);
    const height = (low + (high - low) * edge ** 1.2) * (0.72 + random() * 0.42);
    return { x, height, lean: (random() - 0.5) * height * 0.3, index, wait: random() * 700, random };
  });
  const tallestFirst = [...plants].sort((a, b) => b.height - a.height);
  return `<svg class="bed" viewBox="0 0 ${BED.width} ${BED.height}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${tallestFirst.map((p) => plant(bed, p)).join('')}</svg>`;
}

/** One flower as a picture CSS can use. */
export function flowerImage([kind, colours]) {
  const box = kind === 'lavender' ? '-70 -130 140 160' : kind === 'tulip' ? '-60 -114 120 126' : kind === 'strelitzia' ? '-70 -114 210 134' : '-86 -86 172 172';
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${FLOWERS[kind](colours)}</svg>`).replace(/'/g, '%27')}")`;
}
