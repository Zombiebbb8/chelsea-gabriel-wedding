import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { esc, json } from '../build/lib/html.mjs';
import { createTranslator, fill, merge } from '../build/lib/i18n.mjs';
import { calendar } from '../build/lib/calendar.mjs';
import { contrast, themeProblems } from '../build/lib/theme.mjs';
import { CLOTHS } from '../template/designs/owambe/cloths.mjs';
import { STRIPS } from '../template/designs/owambe/strips.mjs';
import { weaveStrip } from '../template/designs/owambe/weave.mjs';
import { owambe } from '../template/designs/owambe/design.mjs';
import { BEDS } from '../template/designs/garden/beds.mjs';
import { garden } from '../template/designs/garden/design.mjs';
import { clientConfig } from '../template/partials/shell.mjs';
import { FLOWERS, LEAVES } from '../template/designs/garden/flowers.mjs';
import { flowerbed } from '../template/designs/garden/grow.mjs';
import { boarding } from '../template/designs/boarding/design.mjs';
import { editorial } from '../template/designs/editorial/design.mjs';
import { findPlaceholders, giftIsReady, validate, visiblePages, visibleSections } from '../build/lib/config.mjs';

const siteDir = new URL('../sites/chelsea-gabriel/', import.meta.url);
const site = JSON.parse(await readFile(new URL('site.json', siteDir), 'utf8'));
const content = JSON.parse(await readFile(new URL('content.json', siteDir), 'utf8'));
const check = (changes, copy = content) => validate({ ...site, ...changes }, copy, siteDir.pathname);

test('text and embedded config cannot break out of the page', () => {
  assert.equal(esc('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
  assert.ok(!json({ note: '</script><script>alert(1)' }).includes('</script>'));
});

test('a site can override one line of copy without touching the template', () => {
  const base = { rsvp: { title: { en: 'A', ig: 'B' }, submit: 'Send' } };
  const merged = merge(base, { rsvp: { title: 'Mine' } });
  assert.deepEqual(merged, { rsvp: { title: 'Mine', submit: 'Send' } });
  assert.deepEqual(base.rsvp.title, { en: 'A', ig: 'B' });
});

test('tokens are filled and unknown ones are left visible', () => {
  assert.equal(fill('{first} in {place}', { first: 'Ada' }), 'Ada in {place}');
});

test('translations are attached only when the site has more than one language', () => {
  const strings = { hi: { en: 'Hello', ig: 'Nnọọ' } };
  const one = createTranslator({ strings, languages: ['en'], tokens: {} });
  const two = createTranslator({ strings, languages: ['en', 'ig'], tokens: {} });
  assert.equal(one.el('p', 'hi'), '<p>Hello</p>');
  assert.equal(two.el('p', 'hi'), '<p data-en="Hello" data-ig="Nnọọ">Hello</p>');
  assert.throws(() => one.text('missing.key'), /Missing copy/);
});

test('calendar entries hold the right instant, wherever the guest is', () => {
  const { ics, google } = calendar({ event: site.event, place: 'Enugu, Nigeria', url: site.url, slug: site.slug });
  assert.match(ics, /DTSTART:20270320T110000Z/); // 12:00 in Lagos
  assert.match(ics, /DTEND:20270320T184500Z/);
  assert.ok(ics.includes('\r\n'));
  assert.match(decodeURIComponent(google), /20270320T110000Z\/20270320T184500Z/);
});

test('a palette with unreadable text is refused', () => {
  assert.equal(Math.round(contrast('#000000', '#ffffff')), 21);
  assert.deepEqual(themeProblems(site.theme.colors), []);
  assert.ok(themeProblems({ ...site.theme.colors, ink: '#e8e4d8' }).length > 0);
  assert.ok(themeProblems({}).length > 0);
});

test('unfinished text is found wherever it hides', () => {
  assert.deepEqual(findPlaceholders({ a: [{ name: 'Sample Name' }], b: 'Real' }), ['a.0.name: "Sample Name"']);
});

test('gifts and party stay hidden until they are real', () => {
  assert.equal(giftIsReady({ type: 'crypto', address: null }), false);
  assert.equal(giftIsReady({ type: 'bank', number: '1' }), true);
  assert.ok(!visibleSections({ ...site, hasFaq: true }).includes('party'));
  assert.ok(visibleSections({ ...site, hasFaq: true, party: { bride: [{ name: 'A' }], groom: [] } }).includes('party'));
  assert.deepEqual(visiblePages({ ...site, attire: null, gifts: [] }), ['travel']);
});

test('the real site is valid and common mistakes are named', () => {
  assert.deepEqual(check({}), []);
  assert.match(check({ url: 'http://x.com/' }).join(), /https/);
  assert.match(check({ event: { ...site.event, start: '2027-03-20T12:00:00' } }).join(), /UTC offset/);
  assert.match(check({ images: { ...site.images, share: 'nope.jpg' } }).join(), /photo not found/);
  assert.match(check({ effects: ['snow'] }).join(), /unknown effect "snow"/);
  assert.deepEqual(check({ effects: undefined }), []);
  assert.match(check({ credit: 'no' }).join(), /credit must be true or false/);
  assert.match(check({}, { ...content, x: 'Coming soon' }).join(), /placeholder/);
});

test('every cloth is readable and can be woven from its own threads', async () => {
  for (const [cloth, { strips, dyes, swatches }] of Object.entries(CLOTHS)) {
    const { colors } = owambe.theme({ cloth });
    assert.deepEqual([...owambe.problems({ cloth }), ...themeProblems(colors)], [], cloth);
    for (const dye of swatches) assert.ok(dyes[dye], `${cloth} ${dye}`);
    for (const name of strips) {
      const { info } = await weaveStrip(name, dyes).raw().toBuffer({ resolveWithObject: true });
      assert.deepEqual([info.width, info.height], [192, STRIPS[name].rows * 4], name);
    }
  }
});

test('a customer can dye the threads in their own colours, and mistakes are named', () => {
  assert.deepEqual(check({ design: 'owambe', cloth: 'etu', theme: undefined, dyes: { main: '#123456' } }), []);
  assert.match(check({ design: 'origami' }).join(), /unknown design "origami"/);
  const odd = (changes) => check({ design: 'owambe', theme: undefined, ...changes }).join();
  assert.match(odd({ cloth: 'denim' }), /unknown cloth "denim"/);
  assert.match(odd({ dyes: { glitter: '#123456' } }), /no "glitter" thread/);
  assert.match(odd({ dyes: { main: 'red' } }), /dyes.main/);
  assert.match(odd({ theme: { colors: { ground: '#451329' } } }), /too faint/);
  assert.equal(owambe.theme({ cloth: 'etu', theme: { colors: { ground: '#000000' } } }).colors.ground, '#000000');
});

test('every flowerbed is readable and planted with flowers that exist', () => {
  for (const [flowers, bed] of Object.entries(BEDS)) {
    assert.deepEqual([...garden.problems({ flowers }), ...themeProblems(garden.theme({ flowers }).colors)], [], flowers);
    assert.ok(LEAVES[bed.leaf], `${flowers} ${bed.leaf}`);
    for (const [kind] of bed.flowers) assert.ok(FLOWERS[kind], `${flowers} ${kind}`);
    assert.equal(flowerbed(bed, { seed: 5 }), flowerbed(bed, { seed: 5 }), 'the same seed grows the same bed');
  }
  assert.match(garden.problems({ flowers: 'cactus' }).join(), /unknown flowers "cactus"/);
});

test('Editorial and Boarding Pass are readable, and mistakes are named', () => {
  for (const design of [editorial, boarding]) assert.deepEqual(themeProblems(design.theme({}).colors), [], design.label);
  assert.deepEqual(boarding.problems({ airport: { code: 'ZNZ' } }), []);
  for (const airport of [undefined, {}, { code: 'znz' }, { code: 'ZANZ' }]) assert.match(boarding.problems({ airport }).join(), /three letters/);
  const cutout = { ...site.images, cutout: 'nope.png' };
  assert.match(check({ design: 'editorial', theme: undefined, images: cutout }).join(), /photo not found/);
});

test('an invitation code works however the customer typed it', () => {
  const codeOf = (access) => clientConfig({ site: { ...site, access }, dates: {}, calendar: {} }).code;
  assert.equal(codeOf({ code: ' Ada2027 ' }), 'ada2027', 'guests\' answers are lowercased before they are compared');
  assert.equal(codeOf(null), null);
});
