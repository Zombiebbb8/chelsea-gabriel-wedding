/** Centre x, centre y and radius of each dot, measured from brand/rsvphub-mark.png. */
const ROWS = [
  [20.5, [[144.5, 10], [224.5, 10]]],
  [64, [[65.5, 19], [145, 19], [224.5, 19], [304, 19]]],
  [141, [[20.5, 10], [65.5, 19], [140.5, 32], [229, 32], [304, 19], [348.5, 10]]],
  [226, [[20.5, 10], [65.5, 19], [140.5, 32], [229, 32], [304, 19], [348.5, 10]]],
  [303.5, [[65.5, 19], [145, 19], [224.5, 19], [304, 19]]],
  [347, [[144.5, 10], [224.5, 10]]],
];

/** The RSVPhub dots in the surrounding text colour, so they sit quietly on any theme. */
export const dotMark = `<svg class="dot-mark" viewBox="0 0 370 368" fill="currentColor" aria-hidden="true">${
  ROWS.flatMap(([y, dots]) => dots.map(([x, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)).join('')}</svg>`;
