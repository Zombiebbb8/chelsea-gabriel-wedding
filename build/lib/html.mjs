const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for use in HTML text or a quoted attribute. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** Serialise data for a <script> tag without letting it close the tag. */
export const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

/** Join template output, dropping anything empty or switched off. */
export const join = (...parts) => parts.flat(Infinity).filter(Boolean).join('\n');

export function attrs(map = {}) {
  return Object.entries(map)
    .filter(([, value]) => value !== undefined && value !== null && value !== false)
    .map(([name, value]) => (value === true ? ` ${name}` : ` ${name}="${esc(value)}"`))
    .join('');
}
