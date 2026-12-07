# Score page

Status: done

Milestone 1, feature 8. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Previous feature: [07-entry-rendering.md](07-entry-rendering.md).

## Goal

Replace the placeholder at `/:lang/song/:key` with the read-only score, ported from the old app's read-only rendering: `KalimbaPrintSong.vue` at `/:lang/kalimba-print/:key?size=a4|a5` (in `~/dev/song-library`). The page shows the title and subtitle, the time signature, the rows from `computeRows` (feature 6) with one `app-kalimba-entry` (feature 7) per entry, bar lines, the final double bar, repeat signs and the extra verses. An unknown key shows a "not found" message with a link back to the list.

"Port, don't redesign": the page renders the same DOM and the same pixels as the old read-only page, for every demo song, at both sizes, at desktop and phone width. Both are checked against the old app (see Test plan).

## Decisions

- **A4 is the default; A5 via `?size=a5`.** The user's decision. The old page did the opposite (`?size=a4` gave A4, any other value A5, no value opened the editor). Here `size` is `a5` when the query value lowercased is `a5`, otherwise `a4`. The size picks the row packing (`computeRows`' row length and forced row starts), the number of first-page rows, and the title size (22px at A4, 18px at A5).
- **Section labels are not drawn, as in the old page.** The old template has a `.section-label` block, but its `getRowSection()` reads `entry.section`, a field that is in neither the `Entry` type nor any song (songs carry `sectionStart`/`sectionLabel`, which only the mobile player reads). So the old score never shows a section label; the goldens captured from it confirm this for Ode to Joy and the two-part Tavaszi szél. This page does the same: no `.section-label` element and no CSS for it. The user decided to match the old app: "section labels" is removed from this feature's description and done check in the milestone README, and drawing them is a backlog item (`docs/backlog.md`). That follow-up (draw `sectionLabel` before the row of a `sectionStart` entry, with the old `.section-label` CSS) deliberately departs from the old rendering and needs new goldens.
- **The first-page rules stay.** The old page gives the first `FIRST_PAGE_ROWS[size]` rows (`a4` 7, `a5` 5) the `first-page-row` class, which tightens spacing inside the entries on screen too, and puts an empty `.first-page-break` (`break-before: page`) before the next row. They change what the screen shows, so they are needed for parity. `FIRST_PAGE_ROWS` moves into `src/app/print/page-sizes.ts` now. Pagination, print preview, page geometry and print styles beyond these two rules are milestone 5.
- **Not found and errors.** The old page rendered an empty title for an unknown key. Here, when the store resolves to no song, or rejects, the page shows `.song-not-found` with `song.not-found` and a link `song.back-to-list` to `/:lang` (texts from feature 2). Separate error handling for an unreachable database is milestone 3. While the song loads, nothing is shown.
- **Escape goes back to the list**, as in the old read-only page (`router.push('/' + lang)`). No other keys.
- **Dropped from the old page:** the editor and everything only it uses (inputs, tag chips, lyrics editor, insert/delete buttons, editor panel, selection, `sessionStorage`), audio (play button, playing/playback-cursor classes, Space key), the print preview (toolbar, sheets, `blockStyle`/pagination, `ResizeObserver`, the `?sheets=1` embed mode, `localStorage` size), the `beforeprint`/`afterprint` sticky-title fix (the title is only sticky in the editor), the `data-print-block`/`data-keep-next`/`data-break-before` attributes and the verse groups' `break-inside` inline style (pagination plumbing; milestone 5 adds them back). The DOM comparison ignores `style` and `data-*` attributes.
- **The size class lives on the host.** The old `App.vue` set `size-a4`/`size-a5` on `body` from the query, and the page's `h1` rule reads `.size-a4 h1`. Here the `ScorePage` host gets `size-a4` or `size-a5` and the rule is `:host(.size-a4) h1`. Nothing else on this page reads the body class.

## Non-goals

- Editing, audio, print preview, pagination, page geometry, print styles (milestones 2 and 5, backlog).
- Section labels (see Decisions).
- Document title, meta tags, any new interface text.
- Changes to `src/app/music/`, `src/app/print/layout.ts`, `src/app/score/kalimba-entry/`, global styles or `index.html`.

## Behavior

Route `/:lang/song/:key` (`lang` is `hu` or `en`, `key` is the decoded segment, spaces allowed). Query `size`.

1. **Loading.** The page calls `SongStore.get(key)` once per key (a size change does not reload). Until it settles, the host is empty: no `.menu-container`, no `.song-not-found`.
2. **Not found.** When `get` resolves to `undefined` or rejects, the host holds only `div.song-not-found > p` (text `song.not-found`) and `a` (text `song.back-to-list`, `routerLink` to `['/', lang]`, so `href="/en"` or `/hu`).
3. **Score DOM.** When the song is found, the host's only element child is the old page's tree (every class below is the old name):
   ```
   div.menu-container
     div                                  (no class)
       div.song-container
         div.title-container
           h1: "<title>" [span.subtitle: " (<subtitle>)"]   (span only when subtitle is non-empty)
           div.title-controls             (always present, always empty)
         div.note-container
           per row r:
             [div.first-page-break]       (only when r === FIRST_PAGE_ROWS[size])
             div.row [+ .first-page-row when r < FIRST_PAGE_ROWS[size]]
               [div.time > div "<measure>", div.time-divider, div "<unit>"]   (row 0 only)
               per entry: div.bar
                 [div.start-repeat-sign]  (entry.startsRepeat)
                 div.entry-wrapper > app-kalimba-entry [entry]
                 div.end-repeat-sign      (entry.endsRepeat)
                 or else div.bar-divider-container > div.bar-divider [+ div.second-bar-divider]
                                          (entry is a bar end; the second divider only on the
                                           last entry of the last row)
         [div.remaining-verses > div.verse-group* > div.remaining-verse*]   (only with verses)
   ```
   - Rows and entries are `computeRows(song, { size })` (not editing). Every group in its rows holds one entry, so a `.bar` is one entry; the flat entry index is the running count across rows. "Bar end" means the flat index is in `barEndIndices`. The repeat flags are read from the copies `computeRows` returns.
   - The time signature is the old `beatMeasure`/`beatUnit`: `time.split('/')`, each part `null` (renders empty) when missing.
   - `.remaining-verse` text is the verse string exactly, newlines kept (CSS `white-space: pre-line` breaks the lines), with no whitespace added around it in the template.
   - The exact DOM for every demo song and both fixtures at both sizes is pinned in `score-page.golden.ts` (Test plan).
4. **Verse groups** are the old `verseGroups` algorithm, unchanged: walk the verses counting lines (`split('\n').length`); before adding a verse, close the current group if it is non-empty and would exceed 8 lines; after adding, close it once it has 4 or more lines; close the last open group. Then, with two or more groups, if the last group has fewer than 4 lines, move verses from the end of the previous group to the front of the last one while the previous group keeps at least one verse and the last group stays at 4 lines or fewer.
5. **Size.** Query `size` lowercased equal to `a5` gives A5; anything else (missing, `a4`, `letter`, `' a5'`) gives A4. Changing it re-lays the rows without reloading the song. The host has class `size-a4` or `size-a5`.
6. **Key change.** Navigating to another key on the same page loads and shows that song.
7. **Escape.** A `keydown` with key `Escape` on `document` navigates to `/:lang` (on the score and on the not-found page). Other keys do nothing. The listener goes away with the page.
8. **Styles** (`score-page.scss`) are the old `<style lang="scss" scoped>` rules that apply to the read-only DOM above, copied verbatim (values, nesting and dead declarations such as `height: 242px; height: auto;`, `margin: 0 16px; margin: 0;` and the `.time` media query included), with only these changes:
   - `:deep(.x)` becomes `::ng-deep .x` (inside `.first-page-row`, so the compiled selector stays scoped to this component).
   - `h1 { … .size-a4 & { font-size: 22px; } }` becomes `:host(.size-a4) &` in the same place.
   - Kept in full: `.first-page-row` (all five inner rules), `.first-page-break`, `.title-container` (base), `.title-controls`, `h1`, `.subtitle`, and `.menu-container` with `.time`, `.row`, `.bar`, `.entry-wrapper` (base), `.bar-divider-container`, `.bar-divider`, both repeat signs with their `:before`/`:after` dots, `.second-bar-divider`, `.note-container`, `.remaining-verses`, `.verse-group`, `.remaining-verse`.
   - Rules for removed elements are left out: `*[hidden]`, `.title-container--editing`, everything inside `.title-container` except `.title-controls`, the preview rules (`.preview-*`, `.preview-root .first-page-break`), `a`, `.back-arrow`, `.section-label`, `.insert-btn-wrap`, the `.entry-wrapper` modifiers (`.entry-editable`, `.entry-clickable`, `.entry-selected`, `.phrase-start`, `.playing`, `.playback-cursor`) and `.entry-delete-btn`, `.note-image-container`, and all editor-panel rules from `// --- Editor panel ---` down.
   - Add `.song-not-found { padding: 1rem; text-align: center; }` (new; the old app had no such page).
   - A trial port with exactly this set built without a budget warning (`anyComponentStyle` warns at 4 kB). If the build warns, something extra was copied; do not raise the budget.

## Design

### Files

| File | State | Content |
|---|---|---|
| `src/app/print/page-sizes.ts` | stub line | Replace the `FIRST_PAGE_ROWS` stub (and its STUB comment) with `export const FIRST_PAGE_ROWS: Record<PrintSize, number> = { a4: 7, a5: 5 };` and a one-line comment that it is ported from the old `pageSizes.js`. |
| `src/app/score/score-view.ts` | stub | Framework-free logic. Keep the exports, types and signatures; replace the bodies; delete the `eslint-disable` line and the STUB comment. |
| `src/app/score/score-page/score-page.ts` | stub | The component. Keep class `ScorePage` and selector `app-score-page`; add `templateUrl`, `styleUrl`, state, host bindings. |
| `src/app/score/score-page/score-page.html` | new | Template (Behavior 2, 3). |
| `src/app/score/score-page/score-page.scss` | new | Styles (Behavior 8). |
| `src/app/app.routes.ts` | edit | `song/:key` → `ScorePage`; drop the `SongPlaceholder` import. |
| `src/app/song-placeholder/` | delete | `git rm -r` the folder; nothing else imports it. |
| `src/app/score/score-page/score-page.fixtures.ts`, `score-page.golden.ts` | done | Test data. Do not edit. The golden is generated. |
| `src/app/score/score-view.spec.ts`, `src/app/score/score-page/*.spec.ts` | done | Tests. Do not edit. |
| `src/app/song-list/song-list.spec.ts`, `src/app/app.routes.spec.ts` | done | Updated for the placeholder's replacement (two tests in the first, a title and comment in the second). Do not edit. |

### `score-view.ts`

```ts
export interface ScoreEntryView {
  entry: Entry;            // the copy from computeRows (middleCSide set)
  startsRepeat: boolean;
  endsRepeat: boolean;
  barDivider: boolean;     // bar end and not endsRepeat
  finalDoubleBar: boolean; // barDivider and last entry of last row
}
export interface ScoreRowView {
  firstPage: boolean;       // index < FIRST_PAGE_ROWS[size]
  pageBreakBefore: boolean; // index === FIRST_PAGE_ROWS[size]
  showTime: boolean;        // index === 0
  entries: ScoreEntryView[];
}
export function printSizeFromQuery(value: string | null | undefined): PrintSize;
export function timeSignature(time: string): { measure: string | null; unit: string | null };
export function verseGroups(verses: readonly string[]): string[][];
export function scoreRows(song: Song, size: PrintSize): ScoreRowView[];
```

- `scoreRows` calls `computeRows(song, { size })` once and walks its rows, keeping a flat index. Port the old `shouldStartRepeat` (`bar[0].startsRepeat`), `shouldEndRepeat` (`bar[bar.length - 1].endsRepeat`) and `shouldShowBarDivider` (`barEndIndices.has(flatIndex)`) as is. Careful: advance the flat index for every entry, also when `endsRepeat` short-circuits the bar-end check (a trial port that wrote `!endsRepeat && barEndIndices.has(flat++)` failed the bar-line tests).
- `verseGroups` is the old function body (Behavior 4) and must not mutate its input array.

### Component

- Read `key` from `paramMap` and `size` from `queryParamMap` (through `printSizeFromQuery`) as signals (`toSignal`, as in the old placeholder). Load with `resource({ params: () => key(), loader: ({ params }) => store.get(params) })`, as the song list does. Use `hasValue()` before `value()` (it throws on error). Derive `song`, `notFound` (status `error`, or `resolved` with no value), `rows` (`scoreRows(song, size())`), `time` and `verseGroups` with `computed()`; keep logic out of the template.
- Host metadata: `'[class.size-a4]'`, `'[class.size-a5]'`, and `'(document:keydown.escape)'` calling a method that does `router.navigate(['/', i18n.lang()])`.
- Template: `@if (song(); as song) { …score… } @else if (notFound()) { …not found… }`. Use `@for … track $index` for rows, entries, groups and verses (rows are rebuilt on every size change; entries have no ids). Write `<div class="remaining-verse">{{ verse }}</div>` on one line. The subtitle span is `<span class="subtitle"> ({{ song.subtitle }})</span>` (its text must be `" (<subtitle>)"`, leading space included). `RouterLink` for the back link; `KalimbaEntry` for entries (no `noLyrics`).
- Default change detection, emulated encapsulation, like the other components.

### Why this shape

- `score-view.ts` holds the old page's display helpers as pure functions, testable without Angular, the same split as feature 7's `entry-view.ts`.
- Goldens from the old app make "renders the same" a test, entries included (each entry's canonical DOM is hashed, so a wrong `middleCSide` or a missing lyric shows up). The pixel script then confirms the CSS half, at both widths.

## Test plan

| File | Covers |
|---|---|
| `src/app/score/score-view.spec.ts` (39) | `FIRST_PAGE_ROWS`; `printSizeFromQuery`; `timeSignature`; `verseGroups` (9 cases whose expectations were produced by running the old function, plus order/no-mutation); `scoreRows`: row packing per size, order and copies, middle C side, first-page flags and page break, time in row 0, repeats, bar lines, final double bar (present, absent on an unfinished bar, absent on an end repeat), empty song, no mutation. |
| `src/app/score/score-page/score-page.spec.ts` (33) | Behavior 1, 2, 3 (title, subtitle, empty controls, time, rows, first-page rows and break, bar lines, double bar, repeats, no section labels, verses with newlines), 5, 6, 7, the route, decoded keys with spaces, store errors, the not-found link in both languages, and clicking a list row (published and draft demo songs) opens its score. |
| `src/app/score/score-page/score-page.parity.spec.ts` (17) | Behavior 3 exactly: the canonical DOM of `.menu-container` equals the old app's for all 6 demo songs and both fixtures at A4 (no query) and A5 (`?size=a5`). |
| `src/app/song-list/song-list.spec.ts`, `src/app/app.routes.spec.ts` | Updated: clicking a row opens the score page; an unknown key shows the not-found message. |
| Pixel script (Appendix) | Old page vs this page, all 6 demo songs × A4/A5 × desktop 1280 / phone 390, full-page screenshots, pixel-identical. Needs the private old app, so it is not part of `npm test`. |

**Fixtures** (`score-page.fixtures.ts`): `score fixture one` (key with spaces; 3/4, `rowLength` 3, 24 entries: repeat 3–8, `sectionStart`/`sectionLabel` at 12, a rest, a hidden entry, an A5-only forced row start, subtitle, three verses, ends on a bar end) and `score-fixture-two` (4/4, solo middle C, a chord, ends mid-bar on an end repeat, no subtitle or verses, a draft).

**Goldens** were captured from the old app's dev server in headless Chrome: each song was injected into the old song index (`/music/index.ts`, `getAllSongs()[0]` replaced in place), the old router navigated to `/en/kalimba-print/<key>?size=a4|a5`, and `.menu-container` was serialized with the same `canonicalScoreDom` as the parity spec.

**Validation of the tests.** A trial implementation (not kept) following this spec passed all 301 tests, `npm run lint`, `npm run build` with no budget warning, and the pixel script (`PASS: all 24 cases pixel-identical`). The pixel script compares the old app with itself cleanly (`old` mode) and failed all 12 A4 cases when the A4 title size was changed by 1px.

**State at hand-off** (the previous feature plus the stubs and tests): `npm test` 301 tests, 90 fail (all in the three new spec files and the two updated song-list tests), 211 pass. `npm run lint` passes. `npm run build` passes without warnings. `npm run test:scaffold` 26 pass. `npx prettier --check src tests` clean.

## Acceptance criteria

Baseline before this feature: `npm test` 212 passed, `npm run lint` "All files pass linting.", `npm run build` with no warnings, `npm run test:scaffold` 26 passed, `npx prettier --check src tests` clean.

- [ ] `npm test` passes: all 301 tests, no spec, fixture or golden file edited.
- [ ] `npm run lint` prints `All files pass linting.` The stub's `eslint-disable` line in `score-view.ts` is gone and no new one is added.
- [ ] `npm run build` succeeds with no warnings; in particular no budget warning for `score-page.scss`.
- [ ] `npm run test:scaffold` passes (26). Run it after `npm run build`.
- [ ] `npx prettier --check src tests` passes.
- [ ] Pixel script (Appendix) prints `PASS: all 24 cases pixel-identical`. Put it in your scratch directory, not the repo. Start the old app read-only (`cd ~/dev/song-library && npx vite --port 1234 --strictPort`; it writes only Vite's cache; edit or commit nothing there) and this app (`npx ng serve --port 4200`), wait until both serve, run `node <scratch>/score-pixel-parity.mjs . <scratch>/score-px` from this repo, then stop both servers. If a case errors with a navigation timeout, the dev server was probably rebuilding; run again. If it fails, open the `<case>.old.png` / `<case>.ng.png` pair it names.
- [ ] `git status` shows only: the files in the Design table (including the deleted `src/app/song-placeholder/`), this spec, the README (status line, and "section labels" removed from feature 8's description and done check) and one added line in `docs/backlog.md`. `git -C ~/dev/song-library status` is as before you started (it already shows two modified files that are not yours: `scripts/lib/booklet-pages.mjs` and `src/booklet-pages/christmas-cover.html`).
- [ ] Manual check, non-blocking (for the user's eyes), with `npx ng serve`:
  - `http://localhost:4200/en/song/ode-to-joy`: repeat signs around the second half (start sign before the 31st entry, end sign after the last one), no final double bar, time signature 4/4 left of the first row, title at 22px.
  - `http://localhost:4200/en/song/ode-to-joy?size=a5`: 4 entries per row instead of 5, smaller title.
  - `http://localhost:4200/en/song/twinkle-twinkle-little-star`: the extra verse under the score with its line breaks, final double bar.
  - `http://localhost:4200/hu/song/tavaszi-szel-vizet-araszt-ketszolamu`: chords, no section labels (as in the old app), 7 tighter first-page rows.
  - `http://localhost:4200/hu/song/nincs-ilyen`: "Ez a dal nem található." and "Vissza a dalokhoz" going back to `/hu`; Escape on a score goes back to the list.
  - Each at phone width (390px) too.

## Appendix: pixel script

Uses `puppeteer-core` from the old repo's `node_modules` and `esbuild` from this repo (to load the demo songs), so it adds no dependency. One tab only: `requestAnimationFrame` does not run in a background tab.

```js
// Pixel parity for milestone 1, feature 8: the old read-only score vs the Angular score page.
// Usage: node score-pixel-parity.mjs <angular-repo> <out-dir> [ng-base-url]
//   Old app on http://localhost:1234 (cd ~/dev/song-library && npx vite --port 1234 --strictPort).
//   Angular app on ng-base-url (default http://localhost:4200: npx ng serve --port 4200).
//   ng-base-url `old` compares the old app with itself (a check of the script).
//   Env: OLD_APP, CHROME.
// For each demo song, both sizes, desktop (1280x900) and phone (390x844): a full-page
// screenshot of the old page with the song injected into its song index, and one of
// /<lang>/song/<key>?size=<size> in the Angular app, compared pixel by pixel.
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
const REPO = resolve(process.argv[2]);
const OLD = process.env.OLD_APP ?? `${homedir()}/dev/song-library`;
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const { default: puppeteer } = await import(`${OLD}/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js`);
const esbuild = createRequire(`${REPO}/package.json`)('esbuild');
const bundle = await esbuild.build({
  stdin: {
    contents: `import { DEMO_SONGS } from './src/app/music/demo/demo-songs';
      export default Object.entries(DEMO_SONGS).flatMap(([lang, songs]) => songs.map((song) => ({ lang, song })));`,
    resolveDir: REPO,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  write: false,
  logLevel: 'warning',
});
const { default: songs } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);
const out = process.argv[3];
const NG = process.argv[4] ?? 'http://localhost:4200';
mkdirSync(out, { recursive: true });
const WIDTHS = { desktop: [1280, 900], phone: [390, 844] };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const settle = async (page) => {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r)))));
    await new Promise((r) => setTimeout(r, 400));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
};
async function shootOld(page, song, size) {
  if (!page.url().startsWith('http://localhost:1234/')) await page.goto('http://localhost:1234/en/intro', { waitUntil: 'networkidle0' });
  await page.evaluate(async (song, size) => {
    const { getAllSongs } = await import('/music/index.ts');
    const { default: router } = await import('/router/index.ts');
    const target = getAllSongs()[0];
    for (const k of Object.keys(target)) delete target[k];
    Object.assign(target, structuredClone(song), { key: 'zz-parity' });
    await router.push('/en/intro');
    await router.push(`/en/kalimba-print/zz-parity?size=${size}`);
    for (let i = 0; i < 100 && !document.querySelector('.menu-container .row'); i++) await new Promise((r) => setTimeout(r, 20));
    window.scrollTo(0, 0);
  }, song, size);
  await settle(page);
  return page.screenshot({ fullPage: true, encoding: 'base64' });
}
async function shootNg(page, song, size, lang) {
  await page.goto(`${NG}/${lang}/song/${encodeURIComponent(song.key)}?size=${size}`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.menu-container .row');
  await settle(page);
  return page.screenshot({ fullPage: true, encoding: 'base64' });
}
async function diff(page, a, b) {
  return page.evaluate(async (a, b) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    if (ia.width !== ib.width || ia.height !== ib.height) return { size: `${ia.width}x${ia.height} vs ${ib.width}x${ib.height}`, pixels: -1 };
    const px = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
    const da = px(ia), db = px(ib);
    let pixels = 0;
    for (let i = 0; i < da.length; i += 4) if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2] || da[i + 3] !== db[i + 3]) pixels++;
    return { size: `${ia.width}x${ia.height}`, pixels };
  }, a, b);
}

// One tab: requestAnimationFrame does not run in a background tab.
const oldPage = await browser.newPage();
const ngPage = oldPage;
const results = [];
for (const [width, [w, h]] of Object.entries(WIDTHS)) {
  await oldPage.setViewport({ width: w, height: h });
  for (const { lang, song } of songs) {
    for (const size of ['a4', 'a5']) {
      const name = `${song.key}.${size}.${width}`;
      const a = await shootOld(oldPage, song, size);
      const b = NG === 'old' ? await shootOld(ngPage, song, size) : await shootNg(ngPage, song, size, lang);
      writeFileSync(`${out}/${name}.old.png`, Buffer.from(a, 'base64'));
      writeFileSync(`${out}/${name}.ng.png`, Buffer.from(b, 'base64'));
      results.push({ case: name, ...(await diff(oldPage, a, b)) });
    }
  }
}
await browser.close();
console.table(results);
const bad = results.filter((r) => r.pixels !== 0);
console.log(bad.length ? `FAIL: ${bad.length} case(s) differ` : `PASS: all ${results.length} cases pixel-identical`);
process.exit(bad.length ? 1 : 0);
```
