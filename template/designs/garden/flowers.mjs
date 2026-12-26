/** Flowers drawn as flat paper shapes. Each is centred on its stem at 0,0 and about 130 units across. */

const petal = (length, width) =>
  `M0 0C${-width} ${-length * 0.3} ${-width * 0.95} ${-length} 0 ${-length}C${width * 0.95} ${-length} ${width} ${-length * 0.3} 0 0Z`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
const line = (d, stroke, width) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}"/>`;
const turned = (angle, art) => `<g transform="rotate(${angle})">${art}</g>`;
/** The same art repeated around the centre. */
const around = (count, art, start = 0) => Array.from({ length: count }, (_, i) => turned(start + (360 / count) * i, art)).join('');
const ring = (count, radius, r, fill) => Array.from({ length: count }, (_, i) => {
  const angle = (Math.PI * 2 * i) / count;
  return dot(Math.cos(angle) * radius, Math.sin(angle) * radius, r, fill);
}).join('');

const POPPY = 'M0 4C-58 -4 -74 -52 -34 -64C-22 -74 -8 -64 0 -70C8 -64 22 -74 34 -64C74 -52 58 -4 0 4Z';
const HIBISCUS = 'M0 0C-20 -16 -54 -42 -42 -68C-32 -84 -14 -74 0 -82C14 -74 32 -84 42 -68C54 -42 20 -16 0 0Z';

function poppy({ main, dark, core }) {
  const veins = (colour) => line('M0 -16L0 -52M-10 -18L-24 -50M10 -18L24 -50', colour, 2);
  return around(2, path(POPPY, dark), 8) + around(2, path(POPPY, main) + veins(dark), 98)
    + ring(16, 23, 2.6, core) + dot(0, 0, 14, core) + around(6, line('M0 0L0 -10', main, 1.6));
}

const daisy = ({ main, dark, core }) => around(9, path(petal(58, 13), dark), 20) + around(9, path(petal(60, 13), main) + line('M0 -26L0 -46', dark, 1.6))
  + dot(0, 0, 17, core) + ring(9, 10, 2, dark);

const cornflower = ({ main, dark, core }) => around(11, path('M0 0L-13 -48L-6 -42L0 -58L6 -42L13 -48Z', main))
  + around(9, path('M0 0L-7 -28L0 -34L7 -28Z', dark), 12) + ring(7, 9, 3, core) + dot(0, 0, 5, core);

const tulip = ({ main, dark, core }) => path('M-3 4C-52 -6 -52 -66 -36 -104C-18 -92 -8 -72 0 -50C8 -72 18 -92 36 -104C52 -66 52 -6 3 4Z', dark)
  + path('M0 5C-38 -10 -34 -68 0 -96C34 -68 38 -10 0 5Z', main) + line('M0 -18L0 -66M-9 -22L-13 -54M9 -22L13 -54', core, 2);

const lavender = ({ main, dark }) => Array.from({ length: 8 }, (_, i) => {
  const [y, size] = [8 - i * 17, 1 - i * 0.075];
  return `<g transform="translate(0 ${y}) scale(${size.toFixed(2)})">${turned(-52, path(petal(27, 10), dark))}${turned(52, path(petal(27, 10), dark))}${turned(-18, path(petal(27, 9), main))}${turned(18, path(petal(27, 9), main))}</g>`;
}).join('');

const hibiscus = ({ main, dark, core }) => around(5, path(HIBISCUS, main) + line('M0 -22L0 -62M-8 -24L-22 -56M8 -24L22 -56', dark, 2.4), 6)
  + around(5, path(petal(30, 9), dark), 6) + line('M0 0Q14 -26 34 -50', core, 6)
  + [[34, -52], [26, -50], [40, -44], [29, -41], [38, -59]].map(([x, y]) => dot(x, y, 4, core)).join('');

const strelitzia = ({ main, dark, core }) => [-34, -8, 20].map((a) => turned(a, path(petal(104, 14), main) + line('M0 -20L0 -84', dark, 2))).join('')
  + turned(42, path(petal(84, 9), core)) + path('M-20 6C10 -20 78 -22 128 -8C82 10 20 18 -20 6Z', '#2f7a58') + line('M-6 1C30 -10 74 -13 112 -8', dark, 3);

export const FLOWERS = { poppy, daisy, cornflower, tulip, lavender, hibiscus, strelitzia };

/** Leaves grow from the stem at 0,0, pointing up. */
export const LEAVES = {
  slim: (fill, vein) => path(petal(92, 13), fill) + line('M0 -8L0 -74', vein, 2),
  blade: (fill, vein) => path('M0 0C-26 -50 -22 -120 12 -176C22 -118 24 -50 0 0Z', fill) + line('M0 -12Q2 -90 10 -150', vein, 2),
  palm: (fill, vein) => [-84, -62, -40, -20, 0, 20, 40, 62, 84].map((a) => turned(a, path(petal(136 - Math.abs(a) * 0.4, 13), fill) + line('M0 -14L0 -92', vein, 1.8))).join(''),
};
