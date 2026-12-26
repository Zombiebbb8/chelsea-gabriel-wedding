import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { readAssets } from '../shared.mjs';
import { weaveStrip } from './weave.mjs';

async function save(outDir, name, picture) {
  const data = await picture.webp({ lossless: true }).toBuffer();
  const file = `img/${name}.${createHash('sha256').update(data).digest('hex').slice(0, 8)}.webp`;
  await writeFile(path.join(outDir, file), data);
  return file;
}

/**
 * Weave the cloth and hand the build its pictures, styles and script.
 * Stylesheets live in /assets, so their picture addresses are relative and work in any folder.
 */
export async function assets({ cloth, dyes, outDir }) {
  await mkdir(path.join(outDir, 'img'), { recursive: true });
  const upright = await Promise.all(cloth.strips.map((name, i) => save(outDir, `cloth-${i + 1}`, weaveStrip(name, dyes))));
  const lying = await Promise.all(cloth.strips.map(async (name, i) =>
    save(outDir, `band-${i + 1}`, weaveStrip(name, dyes).rotate(90))));
  const vars = [
    ...upright.map((file, i) => `--cloth-${i + 1}:url(../${file})`),
    ...lying.map((file, i) => `--band-${i + 1}:url(../${file})`),
    ...Object.entries(dyes).map(([name, hex]) => `--dye-${name}:${hex}`),
  ];
  const { css, js } = await readAssets(import.meta.url);
  return { css: `:root{${vars.join(';')}}\n${css}`, js, clothImages: upright.map((file) => `/${file}`) };
}
