# RSVPhub invitations

A wedding invitation template. Shared pages and designs (`template/`) plus one folder
per couple (`sites/<name>/`) builds a complete website into `dist/`.

## Quick start

```bash
npm install
npm run build          # builds chelsea-gabriel into dist/
npm run preview        # http://localhost:4173
npm test
```

Build another couple with `npm run build -- demo`, or by setting `SITE=demo`.

## Add a customer

1. Copy `sites/demo` to `sites/<name>` and put their pictures in `photos/`.
2. Fill in `site.json` (facts and design) and `content.json` (their words).
3. Run `npm run build -- <name>`. The build stops and lists anything missing,
   left as placeholder text, or too faint to read.

### What a customer can change without code

| Want to change | Where |
|---|---|
| How it opens and looks | `site.json` → `design`: `envelope` (default), `owambe`, `garden`, `editorial` or `boarding` |
| Names, date, venue, RSVP deadline, meals | `site.json` |
| Colours and fonts | `site.json` → `theme` |
| Photos, cropping (`focus`) and descriptions (`alt`) | `site.json` → `images` |
| Which sections show, and in what order | `site.json` → `sections` |
| Extra pages: attire orders, travel, gifts | `site.json` → `pages` |
| Entry code, music, illustration, wedding party | `site.json` (`null` or empty hides it) |
| Falling petals, fireflies, cursor sparkles, film grain | `site.json` → `effects`; list the ones to show |
| "Invitation by RSVPhub" line | `site.json` → `credit`: `false` hides it |
| Languages | `site.json` → `languages`; the first is the default |
| Any wording | `content.json`, using the same keys as `template/strings.json` |

Sections: `hero countdown story party details colours venue timeline gallery rsvp photos faq`.
Wedding party roles: `moh best bmaid gman`.
Text can use `{first} {second} {date} {city} {country} {rsvpDeadline}`.

### The Owambe design

A curtain of aso-oke parts to show the names, a fan of the same cloth opens
below them, and guests who accept are sprayed. Copy `sites/owambe` to start one.

| Setting | What it does |
|---|---|
| `site.json` → `cloth` | `shine` (default), `alaari`, `etu` or `sanyan`. Sets the cloth, colours and fonts |
| `site.json` → `dyes` | Replaces thread colours, e.g. `{ "main": "#0a7d5a" }`. The page around the cloth keeps its colours |
| `site.json` → `theme` | Optional. Replaces page colours, e.g. `{ "colors": { "ground": "#0a5c44" } }` |
| `content.json` → `colours.names` | The colours of the day in words. Change it when you change the dyes |
| `content.json` → `dress` | Who wears what, for the `colours` section: `[{ "who": "…", "wear": "…" }]` |

It needs no hero photo. The cloth is woven at build time by `weave.mjs` from the
patterns in `strips.mjs`.

### Garden, Editorial and Boarding Pass

Copy the example in `sites/` with the same name to start one.

| Design | Its own settings in `site.json` |
|---|---|
| `garden` | `flowers`: `meadow` (default), `tulips` or `tropics`. Sets the flowers and colours. Needs no hero photo |
| `editorial` | `images.hero` is the cover, best upright with space above the heads. `images.cutout` is optional: the same photo as a PNG with the background removed, so the couple stand in front of their names |
| `boarding` | `airport.code`: the three letters of the nearest airport, e.g. `{ "code": "ZNZ" }`. Needs no hero photo |

### Adding a design

Give it a folder in `template/designs/` and an example in `sites/`, then list it in
`template/designs/index.mjs`, `product/` (`choices`, `designs`, `product`), `netlify.toml`,
`waitlist-join/lead.ts` and the `waitlist` table. `npm test` names most of what is missing.

A gift card without an account number, link or address stays hidden, and so does
an empty wedding party.

## Folders

| Folder | Contents |
|---|---|
| `template/` | Shared pages, sections, styles, scripts and default wording |
| `template/designs/` | One folder per design: how it opens, its first screen and its look |
| `sites/` | One folder per couple |
| `product/` | RSVPhub's own "Create yours" page, with its own look |
| `build/` | The build, image resizing and checks |
| `supabase/functions/` | Email and guest functions |
| `tests/` | `npm test` |

## The "Create yours" page

A site with `"hostsProduct": true` also publishes `/create` (from `product/`) and
an example of each design at `/demo`, `/owambe`, `/garden`, `/editorial` and `/boarding` (from `sites/`). Every invitation links to
`/create?from=<slug>`, so each sign-up shows which invitation it came from.

Sign-ups go to the `waitlist-join` function, which saves them in the `waitlist`
table and emails the owner. Before the page goes live, run the migration in
`supabase/migrations/` and deploy the function.

## Deploying

A push to `main` runs the tests, builds, and publishes `dist/` to Netlify.
Only `dist/` is public. Never commit `drafts/`; it holds private guest links.

## Before selling this to a second couple

The website is per customer, but the backend still serves one wedding. The
database tables, emails and admin pages need a customer id on every row, with
access rules to match, before a second couple can take real RSVPs. A site with
`"backend": null` works as a demo and sends nothing.

The entry code is readable in the page source. It keeps casual visitors out; it
does not protect anything private.
