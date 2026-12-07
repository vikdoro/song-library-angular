# Entry rendering

Status: done

Milestone 1, feature 7. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Previous feature: [06-row-layout.md](06-row-layout.md).

## Goal

Port the old app's `src/components/KalimbaEntry.vue` (in `~/dev/song-library`) to an Angular component that draws one entry, read-only: the 17-tine layout with the played tines coloured and the ruler to middle C, the left and right thumb columns with note letter, octave dots and number, the duration sign, lyrics, glissandos, rests and hidden entries. The score page (feature 8) puts one per entry in its rows.

"Port, don't redesign": the component renders the same DOM and the same pixels as the old one. Both are checked automatically against the old app (see Test plan).

The 13 duration SVGs are copied into `public/notation/`, and the song list preloads them, as the old list page did, so a score opens without the duration signs popping in.

## Decisions

- **Audio and editing are out.** The `playing` prop and everything that only serves it are dropped: the `playing` class on `.kalimba-layout`, the `note-jump` keyframes, `.thumb-playing-indicator` and `NOTE_COLORS`/`getNoteColor`. Audio is in the backlog. The old component had no editor UI of its own.
- **A4 and A5 render entries alike.** The old component has no size or width rules; the sizes differ only in the page around entries (title size, row length, the `.first-page-row` overrides in `KalimbaPrintSong.vue`). Those belong to feature 8 and milestone 5. The old score page reaches into the entry with `:deep(.bw-note-container)` and friends, so the class names below are a contract: feature 8 will need `::ng-deep` (or an input) for them.
- **The note SVGs in `src/assets/notes/` are not copied.** `KalimbaEntry.vue` draws notes as coloured `div`s; the note SVGs were only preloaded by the old list, never shown. `notation/dotted-half.png` is unused too and is not copied.
- **Preload from the song list**, as the old `Songs.vue` did with `new Image()`, but only the 13 notation SVGs (plus nothing for `arrow-left.svg`, which the list itself shows). The dotted SVGs are 170-370 kB each, so they are the ones that would flicker.
- **`alt=""` on the two `img` elements** (decorative; the accessibility lint requires `alt`). The old images had none; the DOM comparison ignores `alt`, and the pixel comparison shows no difference.
- **`:host { display: contents; }`**, so the `.entry` element is the flex item inside the score's `.entry-wrapper` (`display: flex`), exactly as the old DOM had no extra element there.

## Non-goals

- The score page, rows, bar lines, repeat signs, time signature, section labels, the `.first-page-row` overrides (feature 8).
- The playing indicator, note jump animation, note colours for audio, any click handling (backlog / milestone 2).
- The old Intro page that shows example entries (milestone 5).
- Any change to `src/app/music/` or `src/app/print/`.

## Behavior

Inputs: `entry: Entry` (required) and `noLyrics: boolean` (default `false`, accepts the bare attribute). Tines are `TINE_NOTES` from `src/app/print/layout.ts`: `d2 b1 g1 e1 c1 a f d c e g b d1 f1 a1 c2 e2`, middle C at index 8. "Left side" means a tine index below 8.

1. **Rest.** An entry is a rest when it has no notes or its first note is `rest` (later notes do not matter). A rest renders only `.entry > .rest-container > img.rest-notation`, with `fixMeHidden` on `.rest-container` when `entry.hidden`. The image is chosen from the first note's time by the old `restTimeMap`: `half`/`halfRest` → `half-rest`, `dottedHalf`/`dottedHalfRest` → `dotted-half-rest`, `fourth`/`fourthRest` → `fourth-rest`, `dottedFourth`/`dottedFourthRest` → `dotted-fourth-rest`, `eighth`/`eighthRest` → `eighth-rest`; any other time falls back to its own note image (`full` → `full`, `dottedEighth` → `dotted-eighth`, `sixteenth` → `sixteenth`). An entry with no notes has an `img` with no `src` attribute.
2. **Tine layout** (non-rest). `.bw-note-container > .kalimba-layout` holds 17 `.kalimba-tine`, the one at index 8 also `middle-c`. A tine whose note is played (any non-rest note of the entry) holds `div.note-image.<note>` (e.g. `note-image c1`). Every other tine holds `div.tine-tick` with `title` = its display letter, plus `in-segment` when the tine lies between middle C and any played tine, inclusive.
3. **Thumb sides** (non-rest). `.thumb-columns` holds `.thumb-column.thumb-column-left`, `.thumb-column-divider`, `.thumb-column.thumb-column-right`. `.thumb-columns` has `fixMeHidden` when `entry.hidden` and `no-lyrics` when `noLyrics`. Played notes go left when their tine is left of middle C, otherwise right, in entry order. Middle C: alone, it goes right unless `middleCSide === 'left'`; in a chord, it goes to the left thumb if some other note is on the right, and to the right thumb if some other note is on the left (so to both when both sides play).
4. **Column content.** An empty side has an empty column. Otherwise the column holds one `.thumb-column-content` with, for a single note (or several non-neighbouring notes, of which only the first in entry order is shown): `.display-note` (letter in capitals), `.note-dot-container` with one `.note-dot` per octave digit (`c1` one, `e2` two), `.display-number` (`c`..`b` → `1`..`7`), then `img.time-notation` for the first note's time, with `time-notation--full` when that time is `full`, then, when any note of this side has non-empty lyrics, `.lyric-container > .lyric` with the first such lyric.
5. **Glissando.** When a side has two or more notes and their tines, sorted, are all neighbours, the column shows `.glissando-notes` with the lowest-index tine as a `.glissando-note` (display note, dots, number), the wavy `svg.glissando-sign` (same `viewBox`, `preserveAspectRatio` and `path` as the old one), and the highest-index tine as a second `.glissando-note`; then the same single `img.time-notation` and lyric as in 4.
6. **Notation images** are `notation/<file>.svg`, relative to the app base, from `public/notation/`: `full`, `half`, `dotted-half`, `fourth`, `dotted-fourth`, `eighth`, `dotted-eighth`, `sixteenth`, `half-rest`, `dotted-half-rest`, `fourth-rest`, `dotted-fourth-rest`, `eighth-rest`.
7. **The exact DOM** for 22 fixtures is pinned in `kalimba-entry.golden.ts` (the old app's output). Element nesting, element names, classes, `title`, `src` and text must match it; comment nodes, whitespace and attribute order do not matter.
8. **Preload.** Opening the song list starts loading the 13 notation images, once per page load (opening it again creates no new images).
9. **Styles** are the old component's `<style lang="scss" scoped>` block, verbatim except the removals in Decisions, plus `:host { display: contents; }`. Dead rules (`.note-image.hidden`, `.lyric + .lyric`, sharp-note colours) stay; they are part of the verbatim copy.

## Design

### Files

| File | State | Content |
|---|---|---|
| `src/app/score/kalimba-entry/entry-view.ts` | stub | Framework-free logic of the old component. Keep the exports and signatures, replace the bodies, and delete the stub's `eslint-disable` line and STUB comment. |
| `src/app/score/kalimba-entry/kalimba-entry.ts` | stub | The component. Keep class name `KalimbaEntry`, selector `app-kalimba-entry`, and the two inputs. Add `templateUrl`, `styleUrl`, view state. |
| `src/app/score/kalimba-entry/kalimba-entry.html` | new | Template. |
| `src/app/score/kalimba-entry/kalimba-entry.scss` | new | Styles, per Behavior 9. |
| `src/app/score/kalimba-entry/kalimba-entry.fixtures.ts` | done | The 22 fixtures. Do not edit. Type-only imports, because the pixel script runs it with Node. |
| `src/app/score/kalimba-entry/kalimba-entry.golden.ts` | done | Old DOM per fixture. Generated; do not edit. |
| `src/app/score/kalimba-entry/*.spec.ts` | done | Tests; do not edit. |
| `public/notation/*.svg` | new | Copy the 13 SVGs from `~/dev/song-library/src/assets/notation/` byte for byte (`cp`, not re-saved). Not the PNG. |
| `src/app/song-list/song-list.ts` | edit | Call `preloadNotation()` in the constructor. Nothing else changes. |
| `src/app/song-list/song-list.preload.spec.ts`, `tests/scaffold/entry-assets.test.mjs` | done | Tests; do not edit. |

### `entry-view.ts`

```ts
export const NOTATION_SRC: Record<NoteTime, string>;     // 'fourth' -> 'notation/fourth.svg', …
export const MIDDLE_C_INDEX = 8;                          // TINE_NOTES.indexOf('c')
export function isRest(entry: Entry): boolean;
export function activeNotes(entry: Entry): string[];      // non-rest note names, entry order
export function leftThumbs(entry: Entry): ThumbNote[];    // old getLeftThumbs
export function rightThumbs(entry: Entry): ThumbNote[];   // old getRightThumbs
export function isGlissando(thumbNotes: ThumbNote[]): boolean;
export function glissandoEnds(thumbNotes: ThumbNote[]): [ThumbNote, ThumbNote]; // old getGlissandoFirst/Last
export function entryLyrics(thumbNotes: ThumbNote[]): string | undefined;
export function isInRulerSegment(tineIndex: number, active: string[]): boolean; // old isInRulerSegmentMulti
export function displayNote(note: string): string;
export function dotCount(note: string): number;           // old getDots
export function displayNumber(note: string): string;
export function notationSrc(time: string): string | null; // NOTATION_SRC[time] ?? null
export function restNotationSrc(entry: Entry): string | null;
export function preloadNotation(): readonly HTMLImageElement[];
```

- Port each old function's logic as is, using `TINE_NOTES` from `../../print/layout` instead of the old local `notes` array. Keep the old quirks (Behavior 1, 3, 4).
- `preloadNotation()`: on first call, create one `new Image()` per distinct `NOTATION_SRC` value and set its `src`; cache the array in a module-level variable and return it; later calls return the same array without creating images. Use the global `Image` (the test spies on `window.Image`).

### Component

- `entry = input.required<Entry>()`, `noLyrics = input(false, { transform: booleanAttribute })`, as in the stub.
- Derive what the template needs with `computed()` from `entry()` (e.g. rest flag, rest image, per-tine view, left and right column views). Keep logic out of the template; the template should only read those values.
- Template: build it from the old template and the goldens. `@if`/`@for` are fine (comments are ignored). Use `[attr.src]` for the two images so a `null` source leaves the attribute out (Behavior 1), and `alt=""` on both. The tick's letter is a `[title]` binding. `[class.fixMeHidden]`, `[class.no-lyrics]`, `[class.in-segment]`, `[class.middle-c]` and `[class.time-notation--full]` keep the old class names. The note image class is the note name (`class="note-image {{ note }}"` or `[class]`). Write the SVG inline like the old one.
- Default change detection and emulated encapsulation, like the other components.

### Styles and budget

`angular.json` warns above 4 kB per component stylesheet (error at 8 kB), measured on the minified CSS. The old block minifies to 4.11 kB (over the warning); with the playing rules removed and `:host` added it is 3.76 kB. Do not raise the budget. If the build warns, something extra was copied.

### Why this shape

- Pure functions in `entry-view.ts` carry the old logic in a testable, framework-free form (plan: "Carry the tests"; the old component had none, so these are new).
- Goldens taken from the old app make "looks the same" a test rather than an opinion: same DOM plus same CSS plus same artwork gives the same pixels, and the pixel script confirms the CSS and artwork half.

## Test plan

| File | Covers |
|---|---|
| `src/app/score/kalimba-entry/entry-view.spec.ts` | Behavior 1, 3, 5, 6, ruler, labels, lyrics, preload caching. |
| `src/app/score/kalimba-entry/kalimba-entry.spec.ts` | The milestone's cases: left note, right note, chord, glissando, rest, hidden entry, lyrics; plus one-side chord, rest without notes, hidden rest, `noLyrics`, middle C both ways and in a chord, octave dots, full note, dotted durations, input change, no playing indicator. |
| `src/app/score/kalimba-entry/kalimba-entry.parity.spec.ts` | Behavior 7: canonical DOM of each of the 22 fixtures equals the old app's. |
| `src/app/song-list/song-list.preload.spec.ts` | Behavior 8. |
| `tests/scaffold/entry-assets.test.mjs` | `public/notation/` holds exactly the 13 SVGs with the old files' SHA-256; no `public/notes/`, no PNG. |
| Pixel script (Appendix) | Old component vs the ported SCSS, `src/styles.scss` and `public/notation/` on the old DOM, in headless Chrome, all fixtures. Not part of `npm test`: it needs the private old app. |

The behaviour assertions in `kalimba-entry.spec.ts` were checked against the goldens (all pass when the golden DOM is fed to them), and the pixel script was checked with the old styles reduced as in Behavior 9 (all 22 identical) and with one margin changed by 1px (21 differ).

At `HEAD` plus the stubs: `npm test` runs 212 tests, 54 fail (all in the four new spec files, on the stubs), 158 pass (the 155 existing ones and three new guard tests). `npm run test:scaffold` fails only the `public/notation` test. `npm run lint` passes.

## Acceptance criteria

Baseline before this feature: `npm test` 155 passed, `npm run lint` "All files pass linting.", `npm run build` with no warnings, `npm run test:scaffold` passing.

- [ ] `npm test` passes: all 212 tests, none edited.
- [ ] `npm run lint` prints `All files pass linting.` The stub's `eslint-disable` line in `entry-view.ts` is gone, and no new `eslint-disable` is added (the final bodies use every parameter, so none is needed).
- [ ] `npm run build` succeeds with no warnings; in particular no budget warning for `kalimba-entry.scss`.
- [ ] `npm run test:scaffold` passes. Run it after `npm run build`; its SPA-fallback tests read `dist/`.
- [ ] Pixel script (Appendix) prints `PASS: all 22 fixtures pixel-identical`. Put the script in your scratch directory, not the repo. Start the old app read-only first (`cd ~/dev/song-library && npx vite --port 1234 --strictPort`; it writes only Vite's cache in `node_modules/.vite`; do not edit or commit anything there) and stop it afterwards. Run: `node <scratch>/entry-pixel-parity.mjs . <scratch>/entry-px` from this repo.
- [ ] `git status` shows only: the files in the Design table, `public/notation/` (13 files), and the README status line. No `public/notes/`, nothing under `~/dev/song-library` changed (`git -C ~/dev/song-library status` as before you started).
- [ ] Manual check, non-blocking (for the user's eyes): open the `*.old.png` / `*.ng.png` pairs the pixel script wrote for `glissando-left`, `hidden`, `chord-lyrics`, `dotted-half` and `rest-dotted-half` and confirm they look like kalimba notation as in the old score (the script already proved they match; this is a sanity look at what was compared). The entry is not shown on any page until feature 8, so there is no URL to check yet; the in-page comparison against `/:lang/kalimba-print/:key?size=a4` belongs to features 8 and 9.

## Appendix: pixel script

It mounts the old `KalimbaEntry.vue` for each fixture on the old app's dev server, screenshots it, then puts the same DOM (Vue attributes stripped, images replaced by this repo's `public/notation/` files) in a shadow root styled only by this repo's compiled `src/styles.scss` and `kalimba-entry.scss` (`:host` mapped to a wrapper), screenshots that at the same position, and compares the PNGs pixel by pixel. Together with the DOM parity spec, a pass means the Angular entry renders like the old one. It uses `puppeteer-core` from the old repo's `node_modules` and `sass` from this repo, so it adds no dependency. Node 23.6+ is needed to import the `.ts` fixtures directly.

```js
// Pixel parity for milestone 1, feature 7: old KalimbaEntry vs the ported styles and artwork.
// Usage: node entry-pixel-parity.mjs <angular-repo> <out-dir> [scss-path]
// Needs the old app's dev server on http://localhost:1234
// (cd ~/dev/song-library && npx vite --port 1234 --strictPort). Env: OLD_APP, CHROME, NOTATION_DIR.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
const NG = resolve(process.argv[2]);
const OLD = process.env.OLD_APP ?? `${homedir()}/dev/song-library`;
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const { default: puppeteer } = await import(`${OLD}/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js`);
const sass = createRequire(`${NG}/package.json`)('sass');
const { ENTRY_FIXTURES } = await import(`${NG}/src/app/score/kalimba-entry/kalimba-entry.fixtures.ts`);

const NOTATION_DIR = process.env.NOTATION_DIR ?? `${NG}/public/notation`;
const out = process.argv[3];
const scssPath = process.argv[4] ?? `${NG}/src/app/score/kalimba-entry/kalimba-entry.scss`;
mkdirSync(out, { recursive: true });
const entryCss = sass.compile(scssPath).css.replace(/:host/g, '.ng-host');
const globalCss = sass.compile(`${NG}/src/styles.scss`).css.replace(/:root/g, ':host').replace(/\bbody\b/g, '.ng-body');
const notation = Object.fromEntries(
  readdirSync(NOTATION_DIR).map((f) => [
    f,
    'data:image/svg+xml;base64,' + readFileSync(`${NOTATION_DIR}/${f}`).toString('base64'),
  ]),
);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
});
const page = await browser.newPage();
await page.setViewport({ width: 400, height: 300, deviceScaleFactor: 2 });
await page.goto('http://localhost:1234/en/intro', { waitUntil: 'networkidle0' });

const results = [];
for (const fx of ENTRY_FIXTURES) {
  await page.evaluate(async (fx, entryCss, globalCss, notation) => {
    const { createApp, h } = await import('/@id/vue');
    const mod = await import('/components/KalimbaEntry.vue');
    window.__app?.unmount();
    document.body.innerHTML =
      '<div id="old" style="display:inline-flex;padding:8px;background:#fff"></div><div id="ng-shadow"></div>';
    window.__app = createApp({ render: () => h(mod.default, { entry: fx.entry, noLyrics: !!fx.noLyrics }) });
    window.__app.mount('#old');
    const entry = document.querySelector('#old .entry').cloneNode(true);
    for (const el of [entry, ...entry.querySelectorAll('*')]) {
      for (const a of [...el.attributes]) if (a.name.startsWith('data-v-')) el.removeAttribute(a.name);
      if (el.localName === 'img' && el.getAttribute('src'))
        el.setAttribute('src', notation[el.getAttribute('src').replace(/^.*\/assets\/notation\//, '')]);
    }
    const root = document.getElementById('ng-shadow').attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${globalCss}\n${entryCss}</style><div class="ng-body"><div id="ng" style="display:inline-flex;padding:8px;background:#fff"><div class="ng-host"></div></div></div>`;
    root.querySelector('.ng-host').appendChild(entry);
    await document.fonts.ready;
    const imgs = [...document.images, ...root.querySelectorAll('img')];
    await Promise.all(imgs.map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r)))));
  }, fx, entryCss, globalCss, notation);
  const oldPng = await (await page.$('#old')).screenshot({ encoding: 'base64' });
  // Same position on the page for both shots, so subpixel rounding matches.
  await page.evaluate(() => { document.getElementById('old').style.display = 'none'; });
  const ngHandle = await page.evaluateHandle(() => document.getElementById('ng-shadow').shadowRoot.getElementById('ng'));
  const ngPng = await ngHandle.asElement().screenshot({ encoding: 'base64' });
  writeFileSync(`${out}/${fx.name}.old.png`, Buffer.from(oldPng, 'base64'));
  writeFileSync(`${out}/${fx.name}.ng.png`, Buffer.from(ngPng, 'base64'));
  const diff = await page.evaluate(async (a, b) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return { size: `${ia.width}x${ia.height} vs ${ib.width}x${ib.height}`, pixels: -1 };
    const px = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
    const da = px(ia), db = px(ib);
    let pixels = 0;
    for (let i = 0; i < da.length; i += 4) if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2] || da[i + 3] !== db[i + 3]) pixels++;
    return { size: `${ia.width}x${ia.height}`, pixels };
  }, oldPng, ngPng);
  results.push({ fixture: fx.name, ...diff });
}
await browser.close();
console.table(results);
const bad = results.filter((r) => r.pixels !== 0);
console.log(bad.length ? `FAIL: ${bad.length} fixture(s) differ` : `PASS: all ${results.length} fixtures pixel-identical`);
process.exit(bad.length ? 1 : 0);
```
