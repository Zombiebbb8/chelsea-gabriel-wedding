import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { transform } from 'esbuild';
import QRCode from 'qrcode';
import { loadSite } from './lib/config.mjs';
import { createImagePipeline } from './lib/images.mjs';
import { themeCss } from './lib/theme.mjs';
import { renderPages } from '../template/pages/index.mjs';
import { buildProductPage } from '../product/build.mjs';
import { PRODUCT } from '../product/product.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_SITE = process.env.SITE || 'chelsea-gabriel';
const ADMIN_FILES = ['admin.html', 'admin-logins.html', 'admin-orders.html', 'admin-shared.js'];

/** Point a page's own links at the folder it is published in. Links to the product page stay put. */
const rebase = (html, base) => (base
  ? html.replace(/((?:href|src|data-full)="|"apple":")\/(?!\/|create\b)/g, `$1${base}/`)
    .replace(/srcset="[^"]*"/g, (set) => set.replace(/\/img\//g, `${base}/img/`))
  : html);

async function readFolder(dir, ext) {
  const names = (await readdir(dir)).filter((n) => n.endsWith(ext)).sort();
  return (await Promise.all(names.map((n) => readFile(path.join(dir, n), 'utf8')))).join('\n');
}

/** Fingerprinted names mean a deploy can never pair new HTML with a stale script. */
async function writeAsset(outDir, name, source, loader) {
  const { code } = await transform(source, { loader, minify: true, target: loader === 'js' ? 'es2021' : undefined });
  const hash = createHash('sha256').update(code).digest('hex').slice(0, 10);
  const file = `/assets/${name}.${hash}.${loader}`;
  await writeFile(path.join(outDir, file), code);
  return file;
}

/**
 * @param {string} [slug] folder in sites/
 * @param {string} [outDir]
 * @param {{ base: string, url: string }} [inside] set when publishing within another site's address
 */
export async function build(slug = DEFAULT_SITE, outDir = path.join(ROOT, 'dist'), inside) {
  const loaded = await loadSite(ROOT, slug, inside && { url: inside.url });
  const local = Boolean(inside || loaded.site.hostsProduct);
  const ctx = { ...loaded, storage: inside ? `${slug}:` : '', createUrl: local ? '/create' : `${PRODUCT.url}/create` };
  const template = path.join(ROOT, 'template');
  await rm(outDir, { recursive: true, force: true });
  await mkdir(path.join(outDir, 'assets'), { recursive: true });

  const extra = await ctx.design.assets?.({ site: ctx.site, outDir });
  const css = [themeCss(ctx.site.theme), await readFolder(path.join(template, 'css'), '.css'), extra?.css].filter(Boolean).join('\n');
  const js = [await readFolder(path.join(template, 'js'), '.js'), extra?.js].filter(Boolean).join('\n');
  const assets = {
    css: await writeAsset(outDir, 'site', css, 'css'),
    js: await writeAsset(outDir, 'site', js, 'js'),
  };

  const photosDir = path.join(ctx.dir, 'photos');
  const image = createImagePipeline({ photosDir, outDir });
  const pages = await renderPages({ ...ctx, clothImages: extra?.clothImages, assets, image });
  await Promise.all(Object.entries(pages).map(([name, html]) => writeFile(path.join(outDir, `${name}.html`), rebase(html, inside?.base))));

  // Originals keep their public addresses: sent emails and link previews use them.
  await cp(photosDir, path.join(outDir, 'photos'), { recursive: true, filter: (f) => !f.endsWith('.DS_Store') });
  if (ctx.site.music) await cp(path.join(ctx.dir, ctx.site.music.src), path.join(outDir, ctx.site.music.src));
  await writeFile(path.join(outDir, 'event.ics'), ctx.calendar.ics);
  await QRCode.toFile(path.join(outDir, 'qr.png'), ctx.site.url, { width: 800, margin: 2, errorCorrectionLevel: 'M' });

  if (ctx.site.admin) {
    await Promise.all(ADMIN_FILES.filter((f) => existsSync(path.join(ROOT, f))).map((f) => cp(path.join(ROOT, f), path.join(outDir, f))));
  }
  if (ctx.site.hostsProduct) {
    for (const example of PRODUCT.examples) {
      await build(example, path.join(outDir, example), { base: `/${example}`, url: `${ctx.site.url}/${example}` });
    }
    await buildProductPage({ outDir, backend: ctx.site.backend, writeAsset });
  }
  return { slug, outDir, pages: Object.keys(pages), sections: ctx.sections };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const slug = process.argv[2] ?? DEFAULT_SITE;
  try {
    const result = await build(slug, process.argv[3] ? path.resolve(process.argv[3]) : undefined);
    process.stdout.write(`Built ${result.slug} → ${path.relative(process.cwd(), result.outDir)} (${result.pages.join(', ')})\n`);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
