import { cp, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { createImagePipeline } from '../build/lib/images.mjs';
import { createPage } from './page.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const BRAND = path.join(DIR, '..', 'brand');

/** Publish the "Create yours" page as create.html, next to the invitation that hosts it. */
export async function buildProductPage({ outDir, backend, writeAsset }) {
  const [css, js] = await Promise.all(['page.css', 'page.js'].map((f) => readFile(path.join(DIR, f), 'utf8')));
  const assets = { css: await writeAsset(outDir, 'create', css, 'css'), js: await writeAsset(outDir, 'create', js, 'js') };
  const image = createImagePipeline({ photosDir: path.join(DIR, 'images'), outDir });
  await cp(path.join(BRAND, 'favicon-180.png'), path.join(outDir, 'assets', 'rsvphub-icon.png'));
  await sharp(path.join(BRAND, 'rsvphub-logo-trim.png')).resize(1200, 630, { fit: 'contain', background: '#fff', withoutEnlargement: true })
    .png().toFile(path.join(outDir, 'assets', 'rsvphub-share.png'));
  await writeFile(path.join(outDir, 'create.html'), await createPage({ assets, image, backend }));
}
