const HEX = /^#[0-9a-f]{6}$/i;

export const isHex = (value) => HEX.test(value ?? '');

const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function luminance(hex) {
  const [r, g, b] = channels(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two #rrggbb colours. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Pairs the stylesheet actually sets text in. Each must stay readable. */
const TEXT_PAIRS = [
  ['ink', 'paper'], ['ink', 'paperAlt'], ['muted', 'paper'], ['muted', 'paperAlt'],
  ['primaryDark', 'paper'], ['primaryDark', 'paperAlt'], ['accentDark', 'paper'],
  ['paper', 'primaryDark'], ['paper', 'night'], ['primaryPale', 'night'], ['accentLight', 'night'],
];

export const REQUIRED_COLORS = [
  'primary', 'primaryDark', 'primaryLight', 'primaryPale', 'accent', 'accentDark',
  'accentLight', 'paper', 'paperAlt', 'paperDeep', 'night', 'ink', 'muted', 'seal',
];

export function themeProblems(colors) {
  const missing = REQUIRED_COLORS.filter((name) => !isHex(colors[name]));
  if (missing.length) return missing.map((n) => `theme.colors.${n} must be a #rrggbb colour`);
  return TEXT_PAIRS.filter(([fg, bg]) => contrast(colors[fg], colors[bg]) < 4.5).map(
    ([fg, bg]) =>
      `theme: "${fg}" text on "${bg}" has contrast ${contrast(colors[fg], colors[bg]).toFixed(2)}, below 4.5`,
  );
}

/** Each colour is emitted whole and as channels, so CSS can write rgb(var(--x-rgb)/.2). */
export function themeCss({ colors, fonts }) {
  const vars = Object.entries(colors).flatMap(([name, hex]) => [
    `--${kebab(name)}:${hex}`,
    `--${kebab(name)}-rgb:${channels(hex).join(' ')}`,
  ]);
  const type = [
    `--serif:'${fonts.serif}',Georgia,serif`,
    `--sans:'${fonts.sans}',system-ui,sans-serif`,
    `--script:'${fonts.script}',cursive`,
  ];
  return `:root{${[...vars, ...type].join(';')}}`;
}
