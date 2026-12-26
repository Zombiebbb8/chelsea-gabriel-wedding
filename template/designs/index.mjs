import { boarding } from './boarding/design.mjs';
import { editorial } from './editorial/design.mjs';
import { envelope } from './envelope/design.mjs';
import { garden } from './garden/design.mjs';
import { owambe } from './owambe/design.mjs';

/**
 * A design decides how the invitation opens, its first screen and its look. The words, photos,
 * RSVPs and guest pages work the same in all of them.
 *
 * label: shown to customers. heroPhoto: whether the first screen needs images.hero.
 * cover(ctx): the closed invitation, or a promise of it. sections: replacements for, or additions to, the shared ones.
 * Optional: strings, tokens(site), theme(site), problems(site), and assets({ site, outDir }) → { css, js, ...context }.
 */
export const DESIGNS = { envelope, owambe, garden, editorial, boarding };
export const DEFAULT_DESIGN = 'envelope';
