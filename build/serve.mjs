import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const [dir = 'dist', port = '4173'] = process.argv.slice(2);
const root = path.resolve(dir);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.m4a': 'audio/mp4', '.ics': 'text/calendar',
};

const isFile = (f) => stat(f).then((s) => s.isFile(), () => false);

/** Mirrors Netlify: /attire serves attire.html, / serves index.html. */
async function resolveFile(url) {
  const clean = path.normalize(decodeURIComponent(new URL(url, 'http://x').pathname));
  const base = path.join(root, clean);
  if (!base.startsWith(root)) return null;
  for (const file of [base, `${base}.html`, path.join(base, 'index.html')]) if (await isFile(file)) return file;
  return null;
}

createServer(async (req, res) => {
  const file = await resolveFile(req.url);
  if (!file) return res.writeHead(404).end('Not found');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(await readFile(file));
}).listen(Number(port), '127.0.0.1', () => process.stdout.write(`http://localhost:${port}\n`));
