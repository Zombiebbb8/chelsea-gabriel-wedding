import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { build } from '../build/build.mjs';
import { CURRENCIES, DESIGN_CHOICES, EVENT_TYPES, SERVICES } from '../product/choices.mjs';
import { DESIGNS } from '../template/designs/index.mjs';
import { CURRENCIES as SERVER_CURRENCIES, DESIGNS as SERVER_DESIGNS, SERVICES as SERVER_SERVICES, EVENT_TYPES as SERVER_EVENT_TYPES, ownerEmail, parseLead } from '../supabase/functions/waitlist-join/lead.ts';

let dir;
const real = () => path.join(dir, 'real');
const demo = () => path.join(dir, 'demo');
const party = () => path.join(dir, 'owambe');
const EXAMPLES = ['demo', 'owambe', 'garden', 'editorial', 'boarding'];
const examples = () => EXAMPLES.map((name) => path.join(dir, name));
const page = (site, name) => readFile(path.join(site, `${name}.html`), 'utf8');
const pagesOf = async (site) => (await readdir(site)).filter((f) => f.endsWith('.html') && !f.startsWith('admin'));

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'invitation-'));
  await build('chelsea-gabriel', real());
  for (const name of EXAMPLES) await build(name, path.join(dir, name));
});
after(() => rm(dir, { recursive: true, force: true }));

test('only the website is published, never source or guest data', async () => {
  const files = await readdir(real());
  for (const name of ['supabase', 'drafts', 'sites', 'template', 'build', 'package.json']) assert.ok(!files.includes(name), name);
});

test('every local file a page asks for exists', async () => {
  for (const site of [real(), ...examples()]) {
    for (const file of await pagesOf(site)) {
      const html = await readFile(path.join(site, file), 'utf8');
      const urls = [...html.matchAll(/(?:src|href|data-full)="(\/[^"#?]*)/g)].map((m) => m[1])
        .concat([...html.matchAll(/srcset="([^"]*)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])));
      for (const url of new Set(urls)) {
        const target = path.join(site, url === '/' ? 'index.html' : url);
        assert.ok(existsSync(target) || existsSync(`${target}.html`), `${file} → ${url}`);
      }
    }
  }
});

test('in-page links point at sections that are there', async () => {
  for (const site of [real(), ...examples()]) {
    const html = await page(site, 'index');
    for (const [, id] of html.matchAll(/href="\/?#([\w-]+)"/g)) assert.ok(html.includes(`id="${id}"`), `#${id}`);
  }
});

test('every page has one main heading, and every image has alt text', async () => {
  for (const site of [real(), ...examples()]) {
    for (const file of await pagesOf(site)) {
      const html = await readFile(path.join(site, file), 'utf8');
      assert.equal(html.match(/<h1/g)?.length, 1, `${file} h1`);
      for (const [tag] of html.matchAll(/<img[^>]*>/g)) assert.match(tag, / alt=/, file);
      assert.ok(!html.includes('undefined') && !/\{\w+\}<\//.test(html), `${file} has an unfilled value`);
    }
  }
});

test("one customer's details never reach another customer's site", async () => {
  const [assets] = [await readdir(path.join(demo(), 'assets'))];
  const text = (await Promise.all([
    ...(await pagesOf(demo())).map((f) => readFile(path.join(demo(), f), 'utf8')),
    ...assets.map((f) => readFile(path.join(demo(), 'assets', f), 'utf8')),
  ])).join('\n');
  for (const word of ['Chelsea', 'Gabriel', 'Enugu', 'supabase.co', 'Wema', 'GTBank', '#6b7045']) {
    assert.ok(!text.includes(word), `demo contains "${word}"`);
  }
  assert.ok(!existsSync(path.join(demo(), 'admin.html')));
});

test('each site carries only the effects it chose', async () => {
  const effects = async (site) => JSON.parse((await page(site, 'index')).match(/id="config">(.*?)<\/script>/s)[1]).effects;
  assert.deepEqual(await effects(real()), ['petals', 'fireflies', 'sparkles', 'grain']);
  assert.deepEqual(await effects(demo()), ['grain']);
});

test('a customer without extras gets no dead ends', async () => {
  const html = await page(demo(), 'index');
  for (const part of ['id="gate"', 'id="music"', 'data-lang=', 'href="/attire"', 'cf-turnstile']) assert.ok(!html.includes(part), part);
  assert.ok(html.includes('Zuri Bell'));
});

test('guests can find the page for getting their own invitation', async () => {
  const html = await page(real(), 'index');
  assert.equal(html.match(/href="\/create\?from=chelsea-gabriel"/g).length, 2, 'footer and thank-you');
  for (const name of ['attire', 'travel', 'gifts']) assert.match(await page(real(), name), /href="\/create\?from=/, name);
  assert.match(await page(demo(), 'index'), /href="https:\/\/rsvphub\.cc\/create\?from=demo"/);
});

test('the product page says nothing about the couple hosting it', async () => {
  const html = await page(real(), 'create');
  for (const word of ['Chelsea', 'Gabriel', 'Enugu', 'breezymail']) assert.ok(!html.includes(word), word);
  assert.ok(!existsSync(path.join(demo(), 'create.html')));
});

for (const example of EXAMPLES) {
  test(`the ${example} example inside the main site is separate from the wedding`, async () => {
    const html = await page(path.join(real(), example), 'index');
    const urls = [...html.matchAll(/(?:src|href|data-full)="(\/[^"#?]*)/g)].map((m) => m[1])
      .concat([...html.matchAll(/srcset="([^"]*)"/g)].flatMap((m) => m[1].split(',').map((u) => u.trim().split(' ')[0])));
    for (const url of new Set(urls)) {
      if (url === '/create') continue;
      assert.ok(url.startsWith(`/${example}/`), url);
      assert.ok(existsSync(path.join(real(), url)), url);
    }
    assert.ok(html.includes(`"storage":"${example}:"`));
    assert.ok(html.includes(`webcal://rsvphub.cc/${example}/event.ics`));
    assert.match(await page(real(), 'index'), /"storage":""/, 'returning guests keep their saved state');
  });
}

const assetsOf = async (site, ext) => {
  const names = (await readdir(path.join(site, 'assets'))).filter((f) => f.startsWith('site.') && f.endsWith(ext));
  return (await Promise.all(names.map((f) => readFile(path.join(site, 'assets', f), 'utf8')))).join('');
};

test('Owambe opens with cloth, and every picture its styles ask for exists', async () => {
  const html = await page(party(), 'index');
  assert.ok(html.includes('id="curtain"') && html.includes('id="colours"') && !html.includes('id="envelope"'));
  const css = await assetsOf(party(), '.css');
  const files = [...css.matchAll(/url\(["']?\.\.\/(img\/[^"')]+)/g)].map((m) => m[1]);
  assert.equal(files.length, 8, 'four strips, hanging and lying');
  for (const file of files) assert.ok(existsSync(path.join(party(), file)), file);
});

test('a site carries only the design it chose', async () => {
  const buttons = { demo: 'envelope', owambe: 'curtain', garden: 'packet', editorial: 'issue', boarding: 'pass' };
  for (const [name, button] of Object.entries({ ...buttons, real: 'envelope' })) {
    const site = path.join(dir, name);
    const [html, js] = [await page(site, 'index'), await assetsOf(site, '.js')];
    assert.ok(html.includes(`id="${button}"`), `${name} opens with #${button}`);
    for (const other of Object.values(buttons).filter((id) => id !== button)) {
      assert.ok(!html.includes(`id="${other}"`), `${name} has no #${other}`);
      if (other !== 'envelope') assert.ok(!js.includes(`$("${other}")`), `${name} has no script for #${other}`);
    }
    assert.equal((await assetsOf(site, '.css')).includes('--cloth-1'), name === 'owambe', name);
  }
});

test('the magazine contents match the numbers on its pages', async () => {
  const html = await page(path.join(dir, 'editorial'), 'index');
  const listed = [...html.matchAll(/<li><a href="#(\w+)"><span>(\d+)<\/span>/g)].map(([, id, n]) => [id, Number(n)]);
  const numbered = [...html.matchAll(/<section id="(\w+)"/g)].map(([, id]) => id).filter((id) => !['hero', 'countdown'].includes(id));
  assert.deepEqual(listed, numbered.map((id, i) => [id, i + 1]));
});

test('the departures board reads as words, not letters, to a screen reader', async () => {
  const html = await page(path.join(dir, 'boarding'), 'index');
  assert.match(html, /<h1[^>]*><span class="sr">Zuri &amp; Kofi<\/span><span class="flaps" aria-hidden="true">/);
});

test('files with a fingerprint in their name are cached for good, in every example', async () => {
  const config = await readFile(new URL('../netlify.toml', import.meta.url), 'utf8');
  for (const example of EXAMPLES) for (const kind of ['assets', 'img']) assert.ok(config.includes(`for = "/${example}/${kind}/*"`), `${example} ${kind}`);
});

test('an example never claims an RSVP was received', async () => {
  for (const site of examples()) {
    const html = await page(site, 'index');
    assert.ok(html.includes('nothing was sent') && !html.includes('has been received'));
  }
  assert.ok((await page(real(), 'index')).includes('has been received'));
});

test('the product page offers every design, with a working example of each', async () => {
  const html = await page(real(), 'create');
  assert.deepEqual(Object.keys(DESIGN_CHOICES), Object.keys(DESIGNS));
  assert.deepEqual(DESIGN_CHOICES, { ...SERVER_DESIGNS });
  assert.deepEqual(DESIGN_CHOICES, Object.fromEntries(Object.entries(DESIGNS).map(([id, { label }]) => [id, label])));
  const table = await readFile(new URL('../supabase/migrations/20261226120000_create_waitlist.sql', import.meta.url), 'utf8');
  for (const id of Object.keys(DESIGNS)) assert.match(table, new RegExp(`design in \\([^)]*'${id}'`), id);
  for (const id of Object.keys(DESIGNS)) assert.ok(html.includes(`data-design="${id}"`) && html.includes(`<option value="${id}">`), id);
  const local = [...html.matchAll(/(?:src|href)="(\/[^"#?]*)/g)].map((m) => m[1])
    .concat([...html.matchAll(/srcset="([^"]*)"/g)].flatMap((m) => m[1].split(',').map((u) => u.trim().split(' ')[0])));
  for (const url of new Set(local)) {
    const target = path.join(real(), url);
    assert.ok(existsSync(target) && (path.extname(url) || existsSync(path.join(target, 'index.html'))), url);
  }
});

const signUp = { name: ' Ada  Obi ', email: 'Ada@Mail.com', event_type: 'wedding', event_date: '2028-02-29', design: 'owambe', service: 'self_service', pay_in: 'naira', source: 'chelsea-gabriel' };

test('a sign-up is cleaned, and anything unexpected is refused', () => {
  assert.deepEqual(EVENT_TYPES, { ...SERVER_EVENT_TYPES });
  assert.deepEqual(parseLead(signUp).lead, { ...signUp, name: 'Ada Obi', email: 'ada@mail.com' });
  assert.equal(parseLead({ ...signUp, event_date: '', source: '<script>' }).lead.source, null);
  assert.equal(parseLead({ ...signUp, design: '' }).lead.design, null);
  for (const bad of [null, 'x', { ...signUp, name: '' }, { ...signUp, name: 'x'.repeat(121) }, { ...signUp, email: 'no' },
    { ...signUp, email: { a: 1 } }, { ...signUp, event_type: 'toString' }, { ...signUp, design: 'toString' }, { ...signUp, service: 'toString' }, { ...signUp, pay_in: 'toString' }, { ...signUp, event_date: '2027-02-30' }]) {
    assert.equal(parseLead(bad).ok, false, JSON.stringify(bad));
  }
});

test('people can choose who sets it up and what they pay in, or skip both', async () => {
  assert.deepEqual(SERVICES, { ...SERVER_SERVICES });
  assert.deepEqual(CURRENCIES, { ...SERVER_CURRENCIES });
  const { service, pay_in, ...before } = signUp;
  const { lead } = parseLead(before); // the page as it was before these questions existed
  assert.equal(lead.service, null);
  assert.equal(lead.pay_in, null);
  const html = await page(real(), 'create');
  const table = await readFile(new URL('../supabase/migrations/20261227000000_waitlist_service_and_currency.sql', import.meta.url), 'utf8');
  for (const id of Object.keys(SERVICES)) assert.ok(html.includes(`data-service="${id}"`), id);
  for (const id of [...Object.keys(SERVICES), ...Object.keys(CURRENCIES)]) assert.ok(html.includes(`<option value="${id}">`) && table.includes(`'${id}'`), id);
  assert.ok(ownerEmail(parseLead(signUp).lead).html.includes('Nigerian naira'));
});

test('the owner email cannot be used to inject markup', () => {
  const { lead } = parseLead({ ...signUp, name: '<img src=x>\r\nBcc: a@b.co' });
  const { subject, html } = ownerEmail(lead);
  assert.ok(!html.includes('<img') && !/[\r\n]/.test(subject));
});
