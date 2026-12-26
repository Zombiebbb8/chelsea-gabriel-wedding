import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';

const QUALITY = 78;

/**
 * Resize photos to WebP at the widths the layout uses. File names carry a hash
 * of the source and settings, so a replaced photo is never served from cache.
 */
export function createImagePipeline({ photosDir, outDir }) {
  const cache = new Map();

  async function render(src, widths) {
    const input = await readFile(path.join(photosDir, src));
    const { width, height } = await sharp(input).metadata();
    const hash = createHash('sha256').update(input).update(`q${QUALITY}`).digest('hex').slice(0, 8);
    const sizes = [...new Set(widths.map((w) => Math.min(w, width)))].sort((a, b) => a - b);
    await mkdir(path.join(outDir, 'img'), { recursive: true });
    const variants = await Promise.all(sizes.map(async (w) => {
      const name = `img/${path.parse(src).name}-${w}.${hash}.webp`;
      const data = await sharp(input).rotate().resize({ width: w }).webp({ quality: QUALITY }).toBuffer();
      await writeFile(path.join(outDir, name), data);
      return { url: `/${name}`, width: w, bytes: data.length };
    }));
    return {
      variants, width, height,
      src: variants.at(-1).url,
      srcset: variants.map((v) => `${v.url} ${v.width}w`).join(', '),
    };
  }

  return function image(src, widths) {
    const key = `${src}|${widths.join()}`;
    if (!cache.has(key)) cache.set(key, render(src, widths));
    return cache.get(key);
  };
}
