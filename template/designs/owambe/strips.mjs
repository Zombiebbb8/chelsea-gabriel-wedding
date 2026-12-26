/*
 * The strips each cloth is sewn from. Colours are dye names, looked up in cloths.mjs,
 * so a customer's own colours change the dyes and leave the weaving alone.
 */
import { COLS } from './motifs.mjs';

/** Lengthwise stripes listed from the edge to the middle, then mirrored. */
const mirrored = (...half) => {
  const threads = half.flatMap(([width, dye]) => Array(width).fill(dye));
  return [...threads, ...threads.toReversed()];
};
/** Single contrasting threads at an even spacing. */
const pinned = (every, ground, pin) => Array.from({ length: COLS }, (_, c) => (c % every === Math.floor(every / 2) ? pin : ground));

/**
 * warp: one dye per thread. weft: crossing lines. inlays: [motif, first row, dye, accent].
 * eyelets: rows of small holes (eleya). carried: a raised zigzag thread (njawu). ikat: stripes dyed in patches.
 */
export const STRIPS = {
  alaariStripe: {
    rows: 24,
    warp: mirrored([1, 'main'], [1, 'dark'], [1, 'main'], [1, 'dark'], [4, 'second'], [1, 'main'], [3, 'dark'], [2, 'light'], [1, 'main'], [1, 'light'], [8, 'main']),
  },
  alaariInlay: {
    rows: 232, warp: pinned(3, 'light', 'pale'), weft: { every: 3, dye: 'pale' },
    inlays: [['tail', 8, 'main', 'accent'], ['board', 74, 'main'], ['tailTurned', 124, 'main', 'accent'], ['bars', 190, 'main', 'accent']],
  },
  alaariIkat: {
    rows: 96, warp: mirrored([1, 'dark'], [5, 'main'], [1, 'light'], [10, 'main'], [2, 'dark'], [5, 'main']), weft: { every: 4, dye: 'dark' },
    ikat: { from: [16, 28], width: 4, dyes: ['light', 'second'] },
  },
  etuCheck: { rows: 48, warp: pinned(8, 'main', 'second'), weft: { every: 8, dye: 'second' } },
  etuCarried: { rows: 64, warp: pinned(12, 'main', 'second'), eyelets: { every: 32 }, carried: 'light' },
  etuIkat: {
    rows: 96, warp: mirrored([3, 'main'], [1, 'light'], [3, 'main'], [5, 'second'], [12, 'main']), weft: { every: 8, dye: 'dark' },
    ikat: { from: [19], width: 10, dyes: ['pale', 'main'] },
  },
  sanyanShine: {
    rows: 112, warp: mirrored([5, 'main'], [1, 'dark'], [7, 'main'], [1, 'dark'], [7, 'main'], [1, 'dark'], [2, 'main']),
    inlays: [['shine', 42, 'shine', 'shineDark']],
  },
  sanyanOpenwork: {
    rows: 60, warp: mirrored([18, 'main'], [1, 'accent'], [1, 'light'], [1, 'accent'], [3, 'light']), eyelets: { every: 20 },
  },
  sanyanStripe: { rows: 24, warp: mirrored([3, 'main'], [2, 'light'], [6, 'main'], [2, 'light'], [6, 'main'], [2, 'light'], [3, 'main']) },
  shineDark: {
    rows: 120, warp: pinned(6, 'dark', 'second'), inlays: [['shine', 20, 'shine', 'shineDark']],
  },
  shineBright: {
    rows: 168, warp: mirrored([2, 'main'], [1, 'light'], [6, 'main'], [1, 'second'], [6, 'main'], [1, 'light'], [7, 'main']),
    eyelets: { every: 84 }, inlays: [['board', 32, 'second'], ['shine', 112, 'shine', 'shineDark']],
  },
  shineAccent: { rows: 24, warp: mirrored([2, 'dark'], [6, 'accent'], [1, 'light'], [3, 'dark'], [1, 'light'], [11, 'accent']) },
};
