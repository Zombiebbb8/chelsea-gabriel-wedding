import { attrs } from './html.mjs';

const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Deep merge that returns a new object; the site's copy wins over the template's. */
export function merge(base, override) {
  if (!isPlain(base) || !isPlain(override)) return override === undefined ? base : override;
  const keys = new Set([...Object.keys(base), ...Object.keys(override)]);
  return Object.fromEntries([...keys].map((k) => [k, merge(base[k], override[k])]));
}

const lookup = (tree, path) => path.split('.').reduce((node, key) => node?.[key], tree);

export const fill = (text, tokens) =>
  text.replace(/\{(\w+)\}/g, (match, name) => (name in tokens ? tokens[name] : match));

/**
 * Copy is trusted markup written by the site owner (it carries <em> and <br>),
 * so it is emitted as HTML and only quoted for use inside data attributes.
 */
export function createTranslator({ strings, languages, tokens }) {
  const [primary, ...others] = languages;

  const all = (path) => {
    const entry = lookup(strings, path);
    if (entry === undefined) throw new Error(`Missing copy: "${path}"`);
    if (typeof entry === 'string') return { [primary]: fill(entry, tokens) };
    if (!entry[primary]) throw new Error(`Copy "${path}" has no "${primary}" text`);
    return Object.fromEntries(
      languages.filter((l) => entry[l]).map((l) => [l, fill(entry[l], tokens)]),
    );
  };

  const text = (path) => all(path)[primary];

  /** Every language as data-<lang> attributes, omitted when there is only one. */
  const langAttrs = (path) => {
    const copy = all(path);
    if (!others.some((l) => copy[l])) return '';
    return Object.entries(copy)
      .map(([l, v]) => ` data-${l}="${v.replace(/"/g, '&quot;')}"`)
      .join('');
  };

  const el = (tag, path, attributes = {}) =>
    `<${tag}${attrs(attributes)}${langAttrs(path)}>${text(path)}</${tag}>`;

  const has = (path) => lookup(strings, path) !== undefined;

  return { el, text, has, all };
}
