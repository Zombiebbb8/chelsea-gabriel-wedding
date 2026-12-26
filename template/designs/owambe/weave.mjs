/* Weaves one repeat of an aso-oke strip, thread by thread, into a picture. Runs once, at build time. */
import sharp from 'sharp';
import { COLS, MOTIFS } from './motifs.mjs';
import { STRIPS } from './strips.mjs';

const CELL = 4;
const HOLE = [20, 10, 5];
const [HIGHLIGHT, SHADOW] = [[255, 255, 255], [0, 0, 0]];

function inlayAt({ inlays = [] }, c, r) {
  for (const [name, first, dye, accent = dye] of inlays) {
    const motif = MOTIFS[name];
    const thread = r >= first && r < first + motif.rows ? motif.at(c, r - first) : 0;
    if (thread) return thread === 1 ? dye : accent;
  }
  return null;
}

const isHole = ({ eyelets }, c, r) => Boolean(eyelets) && r % eyelets.every < 2 && c % 4 < 2 && c > 1 && c < COLS - 2;

function isCarried({ carried }, c, r) {
  if (!carried) return false;
  const swing = r % 32 < 16 ? r % 32 : 31 - (r % 32);
  return (c + swing) % 16 < 2;
}

/** Ikat threads are dyed in patches before weaving, so the patches have ragged ends. */
function ikatAt({ ikat }, c, r) {
  if (!ikat || !ikat.from.some((from) => c >= from && c < from + ikat.width)) return null;
  const ragged = ((c * 7) % 11) - 5;
  return ikat.dyes[(r + ragged + 96) % 48 < 24 ? 0 : 1];
}

/** @returns {{ dye: string, across: boolean }} the thread on top at this point, and whether it runs across the strip */
function threadAt(strip, c, r) {
  const inlay = inlayAt(strip, c, r);
  if (inlay) return { dye: inlay, across: true };
  if (isCarried(strip, c, r)) return { dye: strip.carried, across: false };
  const ikat = ikatAt(strip, c, r);
  if (ikat) return { dye: ikat, across: false };
  if (strip.weft && r % strip.weft.every === 0) return { dye: strip.weft.dye, across: true };
  return { dye: strip.warp[c], across: false };
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const blend = (under, over, amount) => under.map((v, i) => Math.round(v + (over[i] - v) * amount));

/** The shades one thread crossing needs: its lit edge, its body, its shaded edge. */
function shades(strip, c, r, dyes) {
  const { dye, across } = threadAt(strip, c, r);
  const thread = rgb(dyes[dye]);
  const body = isHole(strip, c, r) ? blend(thread, HOLE, 0.78) : thread;
  const plain = body !== thread;
  return { across, body, lit: plain ? body : blend(body, HIGHLIGHT, 0.14), shaded: plain ? body : blend(body, SHADOW, 0.16) };
}

/**
 * @param {string} name a strip from strips.mjs
 * @param {Record<string, string>} dyes
 * @returns {sharp.Sharp} one repeat, ready to tile from top to bottom
 */
export function weaveStrip(name, dyes) {
  const strip = STRIPS[name];
  const [width, height] = [COLS * CELL, strip.rows * CELL];
  const data = Buffer.alloc(width * height * 3);
  for (let r = 0; r < strip.rows; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const { across, body, lit, shaded } = shades(strip, c, r, dyes);
      for (let i = 0; i < CELL * CELL; i += 1) {
        const [x, y] = [i % CELL, Math.floor(i / CELL)];
        const edge = across ? y : x;
        const colour = edge === 0 ? lit : edge === CELL - 1 ? shaded : body;
        data.set(colour, ((r * CELL + y) * width + c * CELL + x) * 3);
      }
    }
  }
  return sharp(data, { raw: { width, height, channels: 3 } });
}
