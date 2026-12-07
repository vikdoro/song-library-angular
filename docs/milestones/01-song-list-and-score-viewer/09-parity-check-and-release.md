# Parity check and release

Status: done

Milestone 1, feature 9. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Previous feature: [08-score-page.md](08-score-page.md).

## Goal

Close milestone 1: show that the demo songs and the song list look the same as in the old app at phone and desktop width, **in the production build as Cloudflare Pages will serve it**, that the repo is safe to publish, and hand the user clear steps to push and deploy. Feature 8 already proved pixel parity of all 6 demo scores at A4 and A5, 1280px and 390px, against `ng serve`. This feature covers what that run did not: the production build behind `wrangler pages dev`, deep-link loads, the song list, subtitle spacing, and public-repo hygiene.

## Decisions already made by the user

- This run never pushes or deploys. The feature passes on local checks against the production build served with `wrangler pages dev`. The live Cloudflare Pages checks (the list and every score in both languages, deep-link reload) are manual, non-blocking steps for the user (see "Release steps for the user").
- A4 is the reference size; A5 is supported and checked too.
- No section labels (as in the old app). No Parked group. Christmas songs show normally.
- Removing anything from git history is the user's decision, not this feature's.

## What the designer already ran (state before this feature, plus this spec's tests)

All three browser scripts in this spec were run once while writing it, against `npm run build` served by `wrangler pages dev` on port 8788:

- Feature 8's score pixel script (`08-score-page.md`, Appendix) with base URL `http://127.0.0.1:8788`: `PASS: all 24 cases pixel-identical`. Each case is a fresh deep-link load of `/<lang>/song/<key>?size=a4|a5`, so this also covers production CSS, the inlined Google Fonts, the assets and deep links.
- The list pixel script (Appendix A), old list at `da96e70^` vs the Angular list, `/hu` and `/en` × desktop/phone: `PASS: all 4 cases pixel-identical`. Self-check (`old` mode) passes; with the old list's real Christmas filter left on, the two `/hu` cases fail (8567 and 8385 pixels), so the script does see differences.
- The release smoke script (Appendix B): `PASS: all 16 checks`.

So no visual difference is known. The executor's job is to re-run these from a clean copy, fix the one hygiene failure, and record the results. If a check fails on their run, they fix the Angular side (see Behavior 5), never the reference.

## Non-goals

- Pushing, creating the GitHub repo or the Pages project, deploying, CI workflows, a custom domain.
- Rewriting git history, changing the commit author, or redacting docs/ (open questions for the user).
- New features, new interface text, section labels, print styles, a `<title>` per page.
- Adding dependencies. The browser scripts borrow `puppeteer-core` from the old repo and `esbuild` from this one, as in features 7 and 8, and live in a scratch folder, not the repo.

## Behavior (what must hold)

1. **Score parity in the production build.** For each of the 6 demo songs, at `?size=a4` and `?size=a5`, at 1280×900 and 390×844, a full-page screenshot of `/<lang>/song/<key>` from `wrangler pages dev` is pixel-identical to the old read-only page (24 cases).
2. **List parity in the production build.** `/hu` and `/en` at 1280×900 and 390×844 are pixel-identical to the old `Songs.vue` (commit `da96e70^`) fed the same demo songs (4 cases). The only intended difference, Christmas songs being listed, is neutralised by giving the old list the songs with `isChristmas: false`. The other known differences (logo `alt`, the `song`/`song-title` classes, the arrow's `alt=""`) do not change pixels.
3. **Every score in both languages, by deep link.** From `wrangler pages dev`, on a fresh load and again after a reload: `/hu` and `/en` show their subtitle line and exactly their language's demo titles; each of the 6 demo keys opens under both `/hu/song/<key>` and `/en/song/<key>` (12 URLs) with the song's title in the `h1` and the URL unchanged; `/` and an unknown path end on `/en`. No console error, no failed request, no HTTP status ≥ 400, no image with zero natural width (Pages answers a missing asset with `index.html` and 200, so a broken image only shows up this way). 16 checks.
4. **Subtitle spacing is pinned.** The score `h1` text is exactly `<title>` or `<title> (<subtitle>)` (one space, from the span), with the title as the only text node, at both sizes. A list row's `.song-title` is exactly the title and `.song-subtitle` exactly `(<subtitle>)`. (`src/app/title-text.spec.ts`; passes now, guards against a reformatted template.)
5. **If a parity check fails** on the executor's run: first re-run once (a cold font cache can shift a first screenshot). If it still fails, open the `<case>.old.png` / `<case>.ng.png` pair, find the cause in this repo's templates or styles (`src/app/song-list/`, `src/app/score/`, `src/styles.scss`, `src/index.html`), and fix it here, following the old app. Do not change the scripts' comparison, the old app, the goldens, or the demo songs. If the fix is not a straight port of the old app's behaviour, stop and report instead.
6. **Nothing private would be published** (`tests/scaffold/release.test.mjs`), over the files git would publish (tracked plus untracked-not-ignored) and every commit reachable from `HEAD`:
   - no absolute local path (a macOS or Linux home folder with a user name, or a macOS temp folder; the exact patterns are in the test) in any file, nor in any line ever added in history;
   - outside `docs/`, no mention of `~/dev/…` or the old repo's folder `dev/song-library`. **Fails now**: `src/app/music/demo/demo-songs.spec.ts:184`, a comment `// key, old file in ~/dev/song-library/src/music/hu/, entries, fingerprint of the whole song`;
   - no env file, `.dev.vars`, `.wrangler/`, `dist/`, `node_modules/`, `.angular/` or MIDI file in the files or ever added in history.

## Design

### Files

| File | State | Change |
|---|---|---|
| `src/app/music/demo/demo-songs.spec.ts` | edit | Line 184 only: change the comment to `// key, old file in the old app's src/music/hu/, entries, fingerprint of the whole song`. No other change to this file. |
| `docs/milestones/01-song-list-and-score-viewer/09-parity-check-and-release.md` | edit | Fill in "Results" at the end (commands run, counts, script outputs) and set `Status: built`. Tick nothing else. |
| `docs/milestones/01-song-list-and-score-viewer/README.md` | edit | Feature 9's `Status:` line → `built`. |
| `src/app/title-text.spec.ts`, `tests/scaffold/release.test.mjs` | done | Tests from this spec. Do not edit. |
| Any file under `src/` named in Behavior 5 | only if a parity check fails | The fix. |

Nothing else changes: no README.md edits, no new dependencies, no scripts in the repo. `src/app/score/score-page/score-page.html` keeps its `<!-- prettier-ignore -->` title line; do not run `prettier --write` on it.

### Why this shape

- Running the parity scripts against `wrangler pages dev` instead of `ng serve` checks the thing that ships: minified CSS, fonts inlined at build time (`index.html` gets the `@font-face` rules from Google Fonts during `ng build`, so the build needs network), hashed bundles, assets from `public/`, and the Pages SPA fallback on every deep-link load. It also avoids the dev server rebuilding mid-run.
- The old list page no longer exists in the old repo's working tree, so it is served from a `git archive` of `da96e70^` in a scratch folder, with its song index replaced by injected demo songs. `git archive` only reads the old repo; the scratch copy has its own Vite cache (`cacheDir`), so the old repo is not touched.
- The hygiene test reads git, so it covers history as well as the tree, and it runs in `npm run test:scaffold` with the other public-repo guards.

## Test plan

| File | Runner | Covers | Now |
|---|---|---|---|
| `tests/scaffold/release.test.mjs` | `node --test` (in `npm run test:scaffold`) | Behavior 6: 5 tests. | 4 pass, 1 fails (`demo-songs.spec.ts:184`) |
| `src/app/title-text.spec.ts` | Vitest (`npm test`) | Behavior 4: 4 tests, with a subtitled song (accented title), A4 and A5, a song without subtitle, and a list with a subtitled draft. | 4 pass (guard) |
| Feature 8 score pixel script (`08-score-page.md`, Appendix) | scratch, puppeteer | Behavior 1, 24 cases | passed in the designer's run |
| List pixel script (Appendix A) | scratch, puppeteer | Behavior 2, 4 cases | passed in the designer's run |
| Release smoke script (Appendix B) | scratch, puppeteer | Behavior 3, 16 checks | passed in the designer's run |

## Acceptance criteria

Baseline before this feature, plus this spec's two test files: `npm test` 305 passed (301 + 4 new); `npm run test:scaffold` 31 tests, 30 pass, 1 fails (Behavior 6); `npm run lint` "All files pass linting."; `npm run build` no warnings; `npx prettier --check src tests` clean.

- [ ] Clean-copy run passes. Copy the working tree with its `.git` (the release test reads git) but without generated folders, then run everything there:
  ```
  C=$(mktemp -d) && rsync -a --exclude node_modules --exclude dist --exclude .angular --exclude .wrangler ./ "$C/" && cd "$C" && npm ci && npm run build && npm run lint && npm test && npm run test:scaffold
  ```
  All exit 0. `npm test`: 305 passed. `npm run test:scaffold`: 31 passed. Lint: `All files pass linting.` Build: no warnings. Delete `$C` afterwards.
- [ ] `npx prettier --check src tests` passes.
- [ ] Browser checks, all against the production build of **this repo** (not the clean copy): `npm run build`, then `npm run preview` (port 8788). Start the old app read-only (`cd ~/dev/song-library && npx vite --port 1234 --strictPort`) and the old list (Appendix A, port 1235). Wait until all three answer (`curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8788/en/song/ode-to-joy` gives 200, likewise `http://localhost:1234/en` and `http://localhost:1235/hu`). Put the three scripts in your scratch folder (`$SCRATCH` below), run from this repo:
  - `node $SCRATCH/score-pixel-parity.mjs . $SCRATCH/score-px http://127.0.0.1:8788` (the script is the Appendix of `08-score-page.md`, verbatim) prints `PASS: all 24 cases pixel-identical`.
  - `node $SCRATCH/list-pixel-parity.mjs . $SCRATCH/list-px old` prints `PASS: all 4 cases pixel-identical` (self-check), then `node $SCRATCH/list-pixel-parity.mjs . $SCRATCH/list-px` prints `PASS: all 4 cases pixel-identical`.
  - `node $SCRATCH/release-smoke.mjs .` prints `PASS: all 16 checks`.
  - Then stop all three servers (`lsof -tiTCP:<port> -sTCP:LISTEN | xargs kill` for 1234, 1235, 8788) and delete the scratch copy of the old repo.
- [ ] `git status` shows only: `src/app/music/demo/demo-songs.spec.ts` (one comment line), this spec, the milestone README (status line), `src/app/title-text.spec.ts`, `tests/scaffold/release.test.mjs`, plus any fix from Behavior 5. `git -C ~/dev/song-library status --short` shows only its two pre-existing changes: `scripts/lib/booklet-pages.mjs` and `src/booklet-pages/christmas-cover.html`.
- [ ] "Results" below is filled in: the date, each command's outcome with counts, and each script's final line.
- [ ] Manual, local, for the user's eyes (non-blocking): with `npm run preview`, at 390px and at desktop width: `http://localhost:8788/hu` (three published rows including the Christmas song "Mennyből az angyal", then `FOLYAMATBAN` and the dimmed "Én elmentem a vásárba félpénzzel"), `http://localhost:8788/en/song/twinkle-twinkle-little-star` (extra verse, final double bar), `http://localhost:8788/hu/song/tavaszi-szel-vizet-araszt-ketszolamu?size=a5` (chords, no section labels), reload each.
- [ ] Manual, **non-blocking, for the user after pushing**: "Release steps for the user" below, step 6.

## Release steps for the user

Check what will become public first, because a push to a public repo cannot be fully taken back.

1. **Commit** this feature (the executor does not).
2. **Create the GitHub repo**: on GitHub, New repository, name `song-library-angular` (the product name is still open), **Public**, and leave "Add a README", ".gitignore" and "license" unticked so the repo is empty.
3. **Push only `main`**:
   ```
   git remote add origin git@github.com:<your-account>/song-library-angular.git
   git push -u origin main
   ```
   Do not use `git push --all` or `--mirror`: the local repo also has `refs/t3/...` checkpoint refs made by the coding tool (82 at review time, and the number grows), with commits authored "T3 Code". They are not needed and should not be published.
4. **Connect Cloudflare Pages**: Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo. Settings:
   - Project name: `song-library-angular` (the same as `name` in `wrangler.toml`; Pages reads `wrangler.toml` for Git-connected projects, and `pages_build_output_dir` there matches the setting below).
   - Production branch: `main`.
   - Framework preset: None.
   - Build command: `npm run build`.
   - Build output directory: `dist/song-library-angular/browser`.
   - Environment variable (Production and Preview): `NODE_VERSION` = `26`. The build image reads `.nvmrc` too, but setting it avoids an old default Node.
   - Save and Deploy. The build fetches the Google Fonts CSS during `ng build`, which works on Pages' build machines. If the build fails at install or with an Angular "unsupported Node" error, open the build log and check which Node it used.
5. **Note the URL**: `https://song-library-angular.pages.dev` (or the name Pages gave), and add it to "Results" in this spec.
6. **Check the live site** (any browser, one phone-width check too):
   - `/` lands on `/en`; `/en` lists "Ode to Joy" and "Twinkle, Twinkle, Little Star"; `/hu` lists "Mennyből az angyal", "Tavaszi szél vizet áraszt" twice, then `FOLYAMATBAN` and "Én elmentem a vásárba félpénzzel".
   - Every score opens in both languages, each opened by typing or pasting the URL and then reloaded: `/hu/song/<key>` and `/en/song/<key>` for `ode-to-joy`, `twinkle-twinkle-little-star`, `mennybol-az-angyal`, `tavaszi-szel-vizet-araszt`, `tavaszi-szel-vizet-araszt-ketszolamu`, `en-elmentem-a-vasarba-felpenzzel` (12 URLs). Each shows the score, not a 404 or a blank page.
   - `/en/song/nincs-ilyen` shows "This song could not be found." with "Back to the song list"; `/hu/song/nincs-ilyen` shows "Ez a dal nem található." The browser console shows no errors.
   - Shortcut: with the old repo present, `node <scratch>/release-smoke.mjs . https://<project>.pages.dev` (Appendix B) runs the list, all 12 scores and the redirects, with reloads, and must print `PASS: all 16 checks`.
   - If anything fails, record it here; feature 9 then gets `needs fixes`.

## Results

Run on 2026-12-07 by the executor, at the previous feature plus the working-tree changes of this feature (Node 26.14.0, npm 11.21.3). Nothing was pushed or deployed.

**Change**: the comment on line 184 of `src/app/music/demo/demo-songs.spec.ts`. No parity fix was needed (Behavior 5 not used).

**Commands** (all exit 0)

| Command | Outcome |
|---|---|
| `npx prettier --check src tests` | All matched files use Prettier code style |
| Clean copy: `npm ci` | 499 packages added (npm reports 7 moderate audit findings and 6 install scripts not yet in `allowScripts`) |
| Clean copy: `npm run build` | No warnings |
| Clean copy: `npm run lint` | `All files pass linting.` |
| Clean copy: `npm test` | 305 passed (19 files) |
| Clean copy: `npm run test:scaffold` | 31 passed, 0 failed |
| This repo: `npm run build` | No warnings |

**Browser checks** against this repo's production build on `npm run preview` (port 8788), each passing on the first run

| Script | Final line |
|---|---|
| `score-pixel-parity.mjs` | `PASS: all 24 cases pixel-identical` |
| `list-pixel-parity.mjs` (`old`, self-check) | `PASS: all 4 cases pixel-identical` |
| `list-pixel-parity.mjs` | `PASS: all 4 cases pixel-identical` |
| `release-smoke.mjs` | `PASS: all 16 checks` |

The servers on ports 1234, 1235 and 8788 were stopped. `git -C ~/dev/song-library status --short` shows only its two pre-existing changes.

**Not done**: deleting the clean copy `$C` and the scratch copy of the old repo (`$SCRATCH/old-list`) was denied by the permission mode, so both are still on disk. The manual checks (local by eye, and the live site) are the user's.

## Appendix A: old list for the list pixel script

The old list is `src/pages/Songs.vue` at `da96e70^`, served from a scratch copy. Only reads the old repo.

```
SCRATCH=<your scratch folder>
mkdir -p "$SCRATCH/old-list"
git -C ~/dev/song-library archive da96e70^ | tar -x -C "$SCRATCH/old-list"
cd "$SCRATCH/old-list"
ln -s ~/dev/song-library/node_modules node_modules
rm -rf src/music/hu src/music/en src/music/shared midi number_notations
perl -0pi -e "s/root: 'src',/root: 'src',\n        cacheDir: '..\/.vite-cache',/" vite.config.ts
grep -n "cacheDir: '../.vite-cache'" vite.config.ts   # must print one line
cat > src/music/index.ts <<'EOF'
// Scratch-only replacement: the list reads songs injected as window.__PARITY_SONGS__ ({ hu, en, shared }).
import type { Song } from './types';
const injected = (): Record<string, Song[]> => (window as any).__PARITY_SONGS__ ?? { hu: [], en: [], shared: [] };
export function getSongsForLang(lang: string): Song[] {
    const s = injected();
    return [...(s[lang] ?? []), ...(s.shared ?? [])];
}
export function findSong(lang: string, songKey: string): Song | undefined {
    return getSongsForLang(lang).find((s) => s.key === songKey);
}
EOF
npx vite --port 1235 --strictPort
```

`cacheDir` keeps Vite's cache in the scratch copy instead of the old repo's `node_modules/.vite` (which the symlink would otherwise point at). The private songs are deleted from the copy; delete the whole copy when done.

`list-pixel-parity.mjs`:

```js
// Pixel parity for milestone 1, feature 9: the old song list (Songs.vue at da96e70^) vs the Angular list.
// Usage: node list-pixel-parity.mjs <angular-repo> <out-dir> [ng-base-url]
//   Old list on http://localhost:1235: a scratch copy of the old repo at da96e70^ whose
//   src/music/index.ts reads window.__PARITY_SONGS__ (see the feature 9 spec, Appendix A).
//   Angular app on ng-base-url (default http://127.0.0.1:8788: npm run build && npm run preview).
//   ng-base-url `old` compares the old list with itself (a check of the script).
//   Env: OLD_APP (for puppeteer-core), OLD_LIST (default http://localhost:1235), CHROME.
// For /hu and /en at desktop (1280x900) and phone (390x844): full-page screenshots, compared pixel by pixel.
// The old list hid Christmas songs; the new one shows them (user decision), so the songs injected
// into the old list have isChristmas: false. Everything else is the shipped demo data.
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
const REPO = resolve(process.argv[2]);
const OLD = process.env.OLD_APP ?? `${homedir()}/dev/song-library`;
const OLD_LIST = process.env.OLD_LIST ?? 'http://localhost:1235';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const { default: puppeteer } = await import(`${OLD}/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js`);
const esbuild = createRequire(`${REPO}/package.json`)('esbuild');
const bundle = await esbuild.build({
  stdin: {
    contents: `import { DEMO_SONGS } from './src/app/music/demo/demo-songs'; export default DEMO_SONGS;`,
    resolveDir: REPO,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  write: false,
  logLevel: 'warning',
});
const { default: demo } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);
const injected = Object.fromEntries(
  Object.entries(demo).map(([folder, songs]) => [folder, songs.map((s) => ({ ...s, isChristmas: false }))]),
);
const out = process.argv[3];
const NG = process.argv[4] ?? 'http://127.0.0.1:8788';
mkdirSync(out, { recursive: true });
const WIDTHS = { desktop: [1280, 900], phone: [390, 844] };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage(); // one tab: requestAnimationFrame does not run in a background tab
await page.evaluateOnNewDocument((songs) => {
  window.__PARITY_SONGS__ = songs;
}, injected);
const settle = async () => {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r)))));
    await new Promise((r) => setTimeout(r, 400));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
};
async function shoot(base, lang) {
  await page.goto(`${base}/${lang}`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.songs-container a');
  await settle();
  return page.screenshot({ fullPage: true, encoding: 'base64' });
}
async function diff(a, b) {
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
const results = [];
for (const [width, [w, h]] of Object.entries(WIDTHS)) {
  await page.setViewport({ width: w, height: h });
  for (const lang of ['hu', 'en']) {
    const name = `list.${lang}.${width}`;
    const a = await shoot(OLD_LIST, lang);
    const b = await shoot(NG === 'old' ? OLD_LIST : NG, lang);
    writeFileSync(`${out}/${name}.old.png`, Buffer.from(a, 'base64'));
    writeFileSync(`${out}/${name}.ng.png`, Buffer.from(b, 'base64'));
    results.push({ case: name, ...(await diff(a, b)) });
  }
}
await browser.close();
console.table(results);
const bad = results.filter((r) => r.pixels !== 0);
console.log(bad.length ? `FAIL: ${bad.length} case(s) differ` : `PASS: all ${results.length} cases pixel-identical`);
process.exit(bad.length ? 1 : 0);
```

## Appendix B: release smoke script

`release-smoke.mjs`. Works against the local preview and, later, the live site.

```js
// Release smoke check for milestone 1, feature 9: the built app as a visitor sees it.
// Usage: node release-smoke.mjs <angular-repo> [base-url]
//   base-url defaults to http://127.0.0.1:8788 (npm run build && npm run preview);
//   after the first deploy, pass https://<project>.pages.dev.
//   Env: OLD_APP (only for its puppeteer-core), CHROME.
// For hu and en: the list, then every demo song's score at /<lang>/song/<key>, each opened by a
// fresh deep-link load and then reloaded. Also / and an unknown path (redirect to /en).
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
const REPO = resolve(process.argv[2]);
const BASE = (process.argv[3] ?? 'http://127.0.0.1:8788').replace(/\/$/, '');
const OLD = process.env.OLD_APP ?? `${homedir()}/dev/song-library`;
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const { default: puppeteer } = await import(`${OLD}/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js`);
const esbuild = createRequire(`${REPO}/package.json`)('esbuild');
const bundle = await esbuild.build({
  stdin: {
    contents: `import { DEMO_SONGS } from './src/app/music/demo/demo-songs'; export default DEMO_SONGS;`,
    resolveDir: REPO,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  write: false,
  logLevel: 'warning',
});
const { default: DEMO } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);
const all = [...DEMO.hu, ...DEMO.en, ...DEMO.shared];
const SUBTITLE = { hu: 'Kalimba kották 17 hangos C kalimbára', en: 'Kalimba scores for 17-key C kalimba' };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
let errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));
page.on('response', (r) => r.status() >= 400 && errors.push(`HTTP ${r.status()}: ${r.url()}`));
const brokenImages = () =>
  page.evaluate(async () => {
    await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r)))));
    return [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src'));
  });
const results = [];
async function check(name, url, probe) {
  errors = [];
  let problem = '';
  try {
    for (const step of ['load', 'reload']) {
      if (step === 'load') await page.goto(url, { waitUntil: 'networkidle0' });
      else await page.reload({ waitUntil: 'networkidle0' });
      const p = await probe();
      if (p) throw new Error(`${step}: ${p}`);
      const broken = await brokenImages();
      if (broken.length) throw new Error(`${step}: broken images ${broken.join(', ')}`);
    }
    if (errors.length) throw new Error(errors.join('; '));
  } catch (e) {
    problem = e.message;
  }
  results.push({ case: name, ok: !problem, problem });
}
const text = (sel) => page.$eval(sel, (el) => el.textContent.replace(/\s+/g, ' ').trim()).catch(() => null);
for (const lang of ['hu', 'en']) {
  const expected = [...DEMO[lang], ...DEMO.shared].map((s) => s.title);
  await check(`list /${lang}`, `${BASE}/${lang}`, async () => {
    await page.waitForSelector('.songs-container a.song', { timeout: 10000 });
    const titles = await page.$$eval('a.song .song-title', (els) => els.map((e) => e.textContent.trim()));
    if ((await text('.songs-container > .subtitle')) !== SUBTITLE[lang]) return `subtitle is "${await text('.songs-container > .subtitle')}"`;
    if (titles.slice().sort().join('|') !== expected.slice().sort().join('|')) return `titles ${titles.join(', ')}`;
  });
  for (const song of all) {
    await check(`score /${lang}/song/${song.key}`, `${BASE}/${lang}/song/${encodeURIComponent(song.key)}`, async () => {
      await page.waitForSelector('.menu-container .row', { timeout: 10000 });
      if ((await text('.title-container h1')) !== song.title) return `title is "${await text('.title-container h1')}"`;
      if (new URL(page.url()).pathname !== `/${lang}/song/${encodeURIComponent(song.key)}`) return `url is ${page.url()}`;
    });
  }
}
for (const path of ['/', '/does-not-exist/at/all']) {
  await check(`redirect ${path}`, `${BASE}${path}`, async () => {
    await page.waitForSelector('.songs-container a.song', { timeout: 10000 });
    if (new URL(page.url()).pathname !== '/en') return `landed on ${page.url()}`;
  });
}
await browser.close();
console.table(results.map(({ case: c, ok, problem }) => ({ case: c, ok, problem: problem.slice(0, 120) })));
const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `FAIL: ${bad.length} of ${results.length} checks` : `PASS: all ${results.length} checks`);
process.exit(bad.length ? 1 : 0);
```
