import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { merge, createTranslator } from './i18n.mjs';
import { themeProblems } from './theme.mjs';
import { DEFAULT_DESIGN, DESIGNS } from '../../template/designs/index.mjs';
import { calendar } from './calendar.mjs';

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));

const PLACEHOLDER = /sample name|coming soon|lorem ipsum|\bTODO\b|example\.com/i;
export const EFFECTS = ['petals', 'fireflies', 'sparkles', 'grain'];
const NEEDS_OFFSET = /T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/;

/** Walk a JSON tree and report anything that is obviously unfinished. */
export function findPlaceholders(node, trail = '') {
  if (typeof node === 'string') return PLACEHOLDER.test(node) ? [`${trail}: "${node}"`] : [];
  if (node === null || typeof node !== 'object') return [];
  return Object.entries(node).flatMap(([k, v]) => findPlaceholders(v, trail ? `${trail}.${k}` : k));
}

/** A gift only appears once the detail a guest would act on is filled in. */
export const giftIsReady = (gift) => Boolean({ bank: gift.number, registry: gift.url, crypto: gift.address }[gift.type]);

export function visibleSections(site) {
  const hasParty = Object.values(site.party ?? {}).some((people) => people.length > 0);
  const ready = {
    party: hasParty,
    story: site.images.story.length > 0,
    gallery: site.images.gallery.length > 0,
    faq: site.hasFaq,
    colours: site.hasDress,
  };
  return site.sections.filter((id) => ready[id] !== false);
}

export function visiblePages(site) {
  const ready = { gifts: site.gifts.some(giftIsReady), attire: Boolean(site.attire) };
  return site.pages.filter((id) => ready[id] !== false);
}

/** A design may bring its own colours and fonts, which the site can still override. */
const themeOf = (site) => DESIGNS[site.design ?? DEFAULT_DESIGN]?.theme?.(site) ?? site.theme;

export function validate(site, content, siteDir) {
  const problems = [];
  const need = (ok, message) => ok || problems.push(message);

  need(/^[a-z0-9-]+$/.test(site.slug ?? ''), 'slug must be lowercase letters, numbers and hyphens');
  need(/^https:\/\/[^/]+$/.test(site.url ?? ''), 'url must be https with no trailing slash');
  need(site.couple?.first && site.couple?.second, 'couple.first and couple.second are required');
  need(site.languages?.length > 0, 'at least one language is required');
  for (const field of ['start', 'end']) {
    need(NEEDS_OFFSET.test(site.event?.[field] ?? ''), `event.${field} needs a time and UTC offset, e.g. 2027-03-20T12:00:00+01:00`);
  }
  need(new Date(site.event?.end) > new Date(site.event?.start), 'event.end must be after event.start');
  for (const name of site.effects ?? []) {
    need(EFFECTS.includes(name), `unknown effect "${name}"; choose from ${EFFECTS.join(', ')}`);
  }
  need([undefined, true, false].includes(site.credit), 'credit must be true or false');
  const design = DESIGNS[site.design ?? DEFAULT_DESIGN];
  need(design, `unknown design "${site.design}"; choose from ${Object.keys(DESIGNS).join(', ')}`);
  problems.push(...(design?.problems?.(site) ?? []));
  problems.push(...themeProblems(themeOf(site)?.colors ?? {}));
  problems.push(...findPlaceholders(site).map((p) => `site.json placeholder at ${p}`));
  problems.push(...findPlaceholders(content).map((p) => `content.json placeholder at ${p}`));

  const { hero, cutout, share, icon, story = [], gallery = [] } = site.images ?? {};
  const files = [hero?.src, cutout, share, icon, ...story.map((i) => i.src), ...gallery.map((i) => i.src)];
  for (const file of files.filter(Boolean)) {
    need(existsSync(path.join(siteDir, 'photos', file)), `photo not found: photos/${file}`);
  }
  if (design?.heroPhoto) need(hero?.src && hero.alt, 'images.hero needs a src and an alt');
  return problems;
}

const longDate = (iso, timeZone) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone }).format(new Date(iso));
const weekday = (iso, timeZone) =>
  new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone }).format(new Date(iso));
const numericDate = (iso, timeZone) =>
  new Intl.DateTimeFormat('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone })
    .format(new Date(iso)).replace(/\//g, '-');

/**
 * Load one site folder into everything the templates need.
 * @param {{ url?: string }} [overrides] a different address, for a site published inside another
 */
export async function loadSite(root, slug, overrides = {}) {
  const dir = path.join(root, 'sites', slug);
  const source = await readJson(path.join(dir, 'site.json'));
  const content = await readJson(path.join(dir, 'content.json'));
  const problems = validate(source, content, dir);
  if (problems.length) throw new Error(`sites/${slug} is not ready:\n  - ${problems.join('\n  - ')}`);
  const design = DESIGNS[source.design ?? DEFAULT_DESIGN];
  const site = { ...source, theme: themeOf(source), ...overrides };

  const { timezone } = site.event;
  const dates = {
    long: longDate(site.event.start, timezone),
    weekday: weekday(site.event.start, timezone),
    numeric: numericDate(site.event.start, timezone),
    rsvpDeadline: longDate(`${site.rsvp.deadline}T12:00:00Z`, 'UTC'),
    timeline: longDate(`${site.unlocks.timeline}T12:00:00Z`, 'UTC'),
    photos: longDate(`${site.unlocks.photos}T12:00:00Z`, 'UTC'),
  };
  const shared = merge(await readJson(path.join(root, 'template', 'strings.json')), design.strings);
  const strings = merge(shared, content);
  const tokens = {
    first: site.couple.first, second: site.couple.second, date: dates.long,
    city: site.venue.city, country: site.venue.country, rsvpDeadline: dates.rsvpDeadline,
    timelineDate: dates.timeline, photosDate: dates.photos,
    ...design.tokens?.(site),
  };
  const i18n = createTranslator({ strings, languages: site.languages, tokens });
  const place = [site.venue.name, site.venue.address, site.venue.city, site.venue.country]
    .filter(Boolean).join(', ');
  const dress = content.dress ?? [];
  const full = { ...site, hasFaq: (content.questions ?? []).length > 0, hasDress: dress.length > 0 };

  return {
    dir, dates, i18n, place, design, dress,
    site: full,
    faq: content.questions ?? [],
    couple: `${site.couple.first} & ${site.couple.second}`,
    sections: visibleSections(full),
    pages: visiblePages(full),
    calendar: calendar({ event: site.event, place, url: site.url, slug: site.slug }),
  };
}
