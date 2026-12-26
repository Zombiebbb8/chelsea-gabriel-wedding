import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build as bundle } from 'esbuild';
import { contrast, isHex } from '../../build/lib/theme.mjs';

/** Letter counts let CSS shrink long names to fit. Accents are not letters of their own. */
export const letters = (name) => [...name.normalize('NFD').replace(/\p{M}/gu, '')].length;

/** Sizes for a pair of names, stacked or on one line. */
export const nameSizes = ({ first, second }) =>
  `--longest:${Math.max(letters(first), letters(second))};--together:${letters(first) + letters(second) + 2}`;

/** A design's own colours and fonts, with anything the customer set in "theme" laid over them. */
export const layTheme = (base, theme) => ({
  ...base, ...theme,
  fonts: { ...base.fonts, ...theme?.fonts },
  colors: { ...base.colors, ...theme?.colors },
});

/** First screens set their text in groundInk on ground, so those two must stay readable. */
export function groundProblems({ ground, groundInk }) {
  if (!isHex(ground) || !isHex(groundInk)) return ['theme.colors.ground and groundInk must be #rrggbb colours'];
  return contrast(ground, groundInk) < 4.5 ? ['theme: "groundInk" text on "ground" is too faint to read'] : [];
}

/**
 * A design's stylesheets, and its browser code. That code calls the template's shared functions,
 * so it is bundled as a plain script and joined to them.
 * @param {string} moduleUrl import.meta.url of a file in the design's folder
 * @returns {Promise<{ css: string, js: string }>}
 */
export async function readAssets(moduleUrl) {
  const dir = path.dirname(fileURLToPath(moduleUrl));
  const names = (await readdir(path.join(dir, 'css'))).sort();
  const [css, { outputFiles }] = await Promise.all([
    Promise.all(names.map((n) => readFile(path.join(dir, 'css', n), 'utf8'))),
    bundle({ entryPoints: [path.join(dir, 'main.js')], bundle: true, format: 'iife', write: false, target: 'es2021' }),
  ]);
  return { css: css.join('\n'), js: outputFiles[0].text };
}
