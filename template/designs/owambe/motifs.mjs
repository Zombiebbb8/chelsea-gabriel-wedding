/*
 * Inlay shapes found on real aso-oke, drawn for a strip that runs top to bottom.
 * Sources: Saint Louis Art Museum, "Aso Oke: Prestige Cloth from Nigeria" (wrappers 13:2023 and
 * 190:2011) and Duncan Clarke, Adire African Textiles. The shapes are redrawn, not copied from photographs.
 * Each at(c, r) gives 0 for bare cloth, 1 for the inlay thread, 2 for its accent thread.
 */
export const COLS = 48;

const fromEdge = (c) => Math.min(c, COLS - 1 - c);
const fromCentre = (c) => Math.abs(c - (COLS - 1) / 2);
const bars = (r) => (r === 4 || r === 9 ? 2 : 1);

const TAIL_ROWS = 27;
function tail(c, r) {
  if (r >= 13) return bars(r - 13);
  const top = 10 - 2 * Math.floor(fromCentre(c) / 4);
  return r >= top && r < top + 3 ? 1 : 0;
}

export const MOTIFS = {
  /** Koranic writing board: a rectangle with a notch cut into each side. */
  board: { rows: 18, at: (c, r) => (Math.floor(fromEdge(c) / 2) * 2 < 11 * (1 - Math.abs(r - 8.5) / 9) ? 0 : 1) },
  bars: { rows: 14, at: (c, r) => bars(r) },
  /** Hawk's tail: a stepped chevron meeting three parallel lines. Weavers face it either way. */
  tail: { rows: TAIL_ROWS, at: tail },
  tailTurned: { rows: TAIL_ROWS, at: (c, r) => tail(c, TAIL_ROWS - 1 - r) },
  /** A block of metallic thread with a fringed edge. */
  shine: {
    rows: 28,
    at: (c, r) => {
      if (fromEdge(c) < 2 || (fromEdge(c) < 9 && r % 4 > 1)) return 0;
      return r % 7 === 6 ? 2 : 1;
    },
  },
};
