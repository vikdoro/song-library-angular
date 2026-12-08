# Parity check and release

Status: done

Milestone 2, feature 15. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Previous feature: [14-create-and-delete-songs.md](14-create-and-delete-songs.md). How milestone 1 did it: [../01-song-list-and-score-viewer/09-parity-check-and-release.md](../01-song-list-and-score-viewer/09-parity-check-and-release.md).

## Goal

Close milestone 2. Show that the same edits made in the old editor (`~/dev/song-library`, `src/pages/KalimbaPrintSong.vue`) and in this one give the same song document and the same score, and walk through the milestone's "Done when" in a real browser against the production build: an edit to a demo song survives a reload, can be reset, and leaving with unsaved changes is caught every way out. Tidy the loose ends that are cheap, describe the editor in the README, and hand the user the release step.

The work comes in two parts:

1. **Local parity work (this feature, done now).** Golden tests, the browser walk against `npm run preview`, the small fixes below. Nothing is pushed or deployed.
2. **Release (after the user approves, not part of the executor's run).** `npm run deploy`, then the same browser walk and milestone 1's smoke script against the live site. See "Release step".

## Decisions

Made by the designer, since nothing settles them otherwise. Each is the cheapest choice that keeps to "port, don't redesign".

- **Parity is checked by goldens captured from the old editor, as in milestone 1.** A list of edit scenarios (`edit-parity.scenarios.ts`) is run through both editors' pages: clicks, field input and key events, never by calling functions. The old side ran once in headless Chrome on a scratch copy of the old app (Appendix A) and is stored in `edit-parity.golden.ts`. The new side runs in Vitest on every `npm test`. Each scenario compares three things: the saved document, the edit-mode score after Save, and the read-only score of the saved song at A4 and A5, opened again as after a reload.
- **The old app is never run in place.** Its Save posts to `/api/save-song`, which rewrites the real song file. The capture runs a `git archive` copy in a scratch folder, without the private song folders, with only the one demo song injected, and the capture script answers every `POST /api/*` itself so none reaches the dev server. `git -C ~/dev/song-library status` stays clean.
- **Only demo songs go into the scenarios and goldens**, opened under their own list language. Synthetic fixtures were not needed: the six demo songs cover lyrics, no lyrics, phrases, chords, repeats and forced row starts.
- **Documents are compared ignoring key order and with one agreed difference in form taken out** (`normalizeSaved`): the old Save always wrote `breakAfterBar`, while the new one writes the default `true` only when the saved version had it (feature 9). Both draw the same. Nothing else is normalized.
- **Edit mode is compared at `?size=a5`.** The old editor only opened without `?size`, which it treated as A5, so its edit-mode score has A5's first-page rows. Here no `?size` means A4 (milestone 1, feature 8). At `?size=a5` the two match exactly.
- **The edit-mode form leaves out the editor controls** ("+", "×", the syllable field) and the selection and playback classes. They are deliberately different elements (buttons instead of divs, feature 7), and selection after a delete is a deliberate change (feature 7). What is left is the score: rows, bars, entries (each hashed), bar lines, repeat signs, phrase-start marks and the first-page break.
- **The browser walk uses the production build** (`npm run build`, then `npm run preview`, which is `wrangler pages dev` on port 8788), real mouse clicks and key presses, and a fresh browser profile (Appendix B). Real input gives the page the user activation that the browser's own leave warning needs.
- **In-app navigation is checked with Escape.** The score page has no link while editing (the only `routerLink` is on the not-found page), so Escape, which navigates to the list, is the in-app way out. Feature 6's guard is one `canDeactivate` for every router navigation, and its unit tests already cover `routerLink` and `router.navigate`.
- **Loose ends:**
  - **jsdom "Not implemented: Window's scrollBy()" notices: fix (tests only).** All 7 come from specs that reach `focusLyrics()`, which calls `window.scrollBy` (feature 11): `score-page.lyrics.spec.ts` (4), `score-page.apply-lyrics.spec.ts` (2) and `score-page.editing.spec.ts` (1, feature 3's "ignores Enter and Space in edit mode", where Enter now focuses the syllable field). `score-page.phrases.spec.ts` already stubs it. Add the same stub to the other three. No app code changes.
  - **Time-button glyphs: listed in the backlog, not fixed.** The whole and half note labels (`𝅝`, `𝅗𝅥`, `𝅗𝅥.`, `𝅗𝅥r`, `𝅗𝅥.r`, `TIME_OPTIONS` in `src/app/editor/entry-edits.ts`) are Musical Symbols code points (U+1D15D; U+1D157 + U+1D165) that common fonts lack. The designer saw them as empty boxes in headless Chrome on macOS, both in `system-ui` and Arial. The old app has the same labels and the same boxes, so this is not a parity bug. A fix means adding a font (for example Noto Music, subset with Google Fonts' `text=`) or new labels. That is a design change for the user to decide.
  - **Forced-row-start spans with no space between them: no change.** In `score-page.html` the two `span`s of `.forced-row-starts` have no whitespace between them, so the block's `textContent` runs them together ("A4 rows: 3A5 rows: 5"). The old app is the same: Vue's whitespace `condense` drops a newline-only text node between elements. Both lay them out as flex items with a gap (old `.edit-meta-row` `gap: 12px`, new `gap: 4px 12px`), so what a person sees is spaced. Screen readers read the spans one by one.
- **The README gets a short "Using the app" section** (text under Design). The milestone 1 README only covers commands and deployment.

## What the designer already ran

On 2026-12-08, at `HEAD` `dfac631` plus this spec's test files:

- **Golden capture** (Appendix A), against a scratch copy of the old repo at its `HEAD` `c6cc4a6` on port 1236: `PASS: 11 scenarios captured`. The result is `src/app/editor/parity/edit-parity.golden.ts` (formatted with Prettier, about 357 kB). A second capture gave a byte-identical file. Before committing to it, the designer checked each captured document against its demo song: every step of every scenario shows up as the expected change, for example entry 0 of `notes-and-times` becoming `e1/half + c1/half`, the phrases of `phrases` becoming `[3, 5, 13, 27, 34, 41]`, and every note of `octave` moving up one octave.
- **`npx ng test --watch=false --include src/app/editor/parity/edit-parity.spec.ts`: 24 passed.** All 11 documents, all 11 edit-mode scores at A5 and all 22 read-only scores are the same as the old app's. While the new side still edited at A4, the 11 edit-mode comparisons failed, on the first-page rows only. That shows the comparison sees layout differences.
- **Browser walk** (Appendix B) against `npm run build` + `npm run preview`: `PASS: all 8 checks`, with no console errors and no failed requests.
- **Full suite:** `npm test` 49 files, 1446 passed, printing 7 jsdom `Not implemented: Window's scrollBy() method` lines (4 + 2 + 1 from the three specs above; the new parity spec stubs it). `npm run test:scaffold`: 34 tests, 31 pass, 3 fail (the new README test). `npm run lint`: "All files pass linting." `npm run build`: no warnings. `npx prettier --check src tests`: clean.
- `git -C ~/dev/song-library status --short`: empty.

**No real parity difference was found** in the documents or the drawn scores. The executor's job is the small fixes, re-running the checks from a clean copy, re-capturing the goldens once to show they are reproducible, and recording the results.

## Departures the scenarios avoid

These are agreed changes from features 1–14, not parity bugs. The scenarios keep clear of them, so old and new must give the same document. If a scenario is ever added that touches one, it must expect the departure, not the old result.

| Departure | Feature | How the scenarios avoid it |
| --- | --- | --- |
| No `?size` is A4 here, A5 in the old editor | m1 f8 | The new side edits at `?size=a5` |
| `breakAfterBar` written only when the saved song had it | 9 | `normalizeSaved` drops `breakAfterBar: true` on both sides |
| Phrase ends follow their entries on insert and delete | 7 | `insert-and-delete` uses Ode to Joy, which has no phrases |
| The selection follows its entry when an earlier entry is deleted | 7 | Deletes are the panel's (closes the panel) or a "×" with no later edit depending on the selection |
| Only valid time, row length and BPM values reach the draft | 9 | Valid values only |
| Chips match ignoring case, and unknown values get a chip | 9 | Values from the shipped lists |
| A stored syllable is only rewritten when typed into. The old blur wrote `lyrics: ''` on a focused empty field and finalized untouched syllables | 10 | Every focused syllable field is typed into before it is left |
| The lyrics language is the song's locale or list language, not the route's | 11 | Songs are opened under their own list language |
| Phrase editor fixes: Enter only splits on the cursor's line, a chord as a phrase end, no duplicate ends, "Phrase break before" disabled at the edges | 12 | `phrases` uses Twinkle (no chords), mid-line carets, breaks away from the edges |
| Section start and label are editable (the old app had no control) | 8 | Not in any scenario |
| Opens read-only with Edit and Done, a selection that is not kept across reloads, and every way out asks (the old app only asked on "← Back") | 3, 6 | Not a document change; the browser walk covers the new behaviour |
| Creating a song: same document as the old `createSong` | 14 | Compared by reading the code (`scripts/lib/song-store.mjs` `createSong` against `newSong` in `src/app/music/new-song.ts`): identical. Pinned by `new-song.spec.ts`. Not run, because the old create writes files |

## Non-goals

- Deploying, pushing, committing, or changing the Cloudflare project. Those are the release step, for the user.
- Changing editor behaviour or layout, or fixing the time-button glyphs.
- New scenarios beyond the 11, or goldens for created songs.
- Adding dependencies. The scripts borrow `puppeteer-core` from the old repo and `esbuild` from this one, and live in a scratch folder, not the repo (as in milestone 1).

## Behavior (what must hold)

1. **Same document.** For each scenario in `EDIT_SCENARIOS`, opening `/<lang>/song/<song>?size=a5` with an empty store, clicking Edit, doing its steps through the page and clicking Save stores a local edit (`song-library:edit:<song>`). `canonicalJson(normalizeSaved(saved))` equals the same for the old document in `OLD_EDITS[name].document`.
2. **Same edit-mode score.** Right after that Save, `canonicalEditingDom(.note-container)` equals `OLD_EDITS[name].editing`.
3. **Same read-only score after a reload.** A new app over the same storage, opened at `/<lang>/song/<song>?size=a4` and `?size=a5`, gives `canonicalScoreDom(.song-container)` equal to `OLD_EDITS[name].a4` and `.a5`.
4. **Goldens match the scenarios.** `OLD_EDITS` has exactly one entry per scenario name. Every scenario names a demo song filed under its `lang`.
5. **No jsdom notices.** `npm test` prints no `Not implemented:` line.
6. **README.** `README.md` has a `## Using the app` section between the intro paragraph and `## Requirements`, with the text under Design (`tests/scaffold/readme-editor.test.mjs`).
7. **Backlog.** `docs/backlog.md`, under "Not in a milestone", gets the time-glyph item (text under Design).
8. **The browser walk passes** against the production build (Appendix B, 8 checks):
   1. A saved edit (entry 0 of Ode to Joy becomes a chord) survives a reload, and the `/en` list marks the song "Edited".
   2. "Reset to original" asks its own question, ends edit mode, shows the shipped song, and after a reload the edit and the list mark are gone.
   3. Done with an unsaved change asks "Discard unsaved changes?". Cancelling keeps the draft and its pill.
   4. Escape closes the panel without asking. A second Escape (to the list) asks, and cancelling stays on the song with the draft.
   5. Browser back asks, and cancelling stays with the draft. Back again, confirmed, ends on `/en`.
   6. Reload shows the browser's warning (`beforeunload`), and cancelling keeps the draft.
   7. Closing the tab shows the browser's warning, and the tab stays open with the draft.
   8. With no unsaved changes, Done, Escape, back and reload ask nothing.

   No console error, no failed request, no HTTP status ≥ 400 in any check.
9. **If a parity check fails on the executor's run:** first re-run it once. If it still fails, read the diff. The cause is in this repo's editor (`src/app/editor/`, `src/app/score/score-page/`), and it is fixed there, following the old app, unless the difference is one of the departures above. Do not edit the goldens, the scenarios, the canonical forms, the old app, or the demo songs. If the fix is not a straight port of old behaviour, stop and report.

## Design

### Files

| File | State | Change |
| --- | --- | --- |
| `src/app/editor/parity/edit-parity.scenarios.ts` | done | The 11 scenarios and the `EditStep` type. Do not edit. |
| `src/app/editor/parity/edit-parity.canonical.ts` | done | `canonicalJson`, `normalizeSaved`, `canonicalScoreDom`, `canonicalEditingDom` (and the entry hash). Angular-free, because the capture script runs it in the old page. Do not edit. |
| `src/app/editor/parity/edit-parity.golden.ts` | done, generated | `OLD_EDITS`. Do not edit by hand. |
| `src/app/editor/parity/edit-parity.spec.ts` | done | Behavior 1–4. Do not edit. |
| `tests/scaffold/readme-editor.test.mjs` | done | Behavior 6. Do not edit. |
| `src/app/score/score-page/score-page.lyrics.spec.ts` | edit | In the top-level `beforeEach` (line 59), after `confirmSpy = …`, add the stub below. Nothing else. |
| `src/app/score/score-page/score-page.apply-lyrics.spec.ts` | edit | In the top-level `beforeEach` (line 68), after `vi.spyOn(window, 'confirm')…`, add the same stub. The `describe` at line 610 keeps its own spy (a second `spyOn` there re-spies and is restored by the top-level `afterEach`). Nothing else. |
| `src/app/score/score-page/score-page.editing.spec.ts` | edit | At the end of `setup()` (line 57), add the same stub, and after `setup()` add a top-level `afterEach(() => vi.restoreAllMocks());` (the file has none). Nothing else. |
| `README.md` | edit | Insert the "Using the app" section below. |
| `docs/backlog.md` | edit | Append the time-glyph item below to "Not in a milestone". |
| `docs/milestones/02-editor/15-parity-check-and-release.md` | edit | Fill in "Results", set `Status: built`. |
| `docs/milestones/02-editor/README.md` | edit | Feature 15's `Status:` line → `built`. |

The stub, as in `score-page.phrases.spec.ts:95`:

```ts
  // jsdom has no layout; focusing the syllable field scrolls by measuring (feature 11).
  vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
```

README section. Insert it after the intro paragraph ("A song library for the kalimba: …") and before `## Requirements`, verbatim:

```markdown
## Using the app

The song list shows the demo songs in the page's language (`/en` or `/hu`): published songs first, then drafts under "In Progress". Open a song to read its score. A4 is the default layout; add `?size=a5` to the address for A5.

**Editing.** Edit opens the editor on a copy of the song, and Done goes back to the score. Click an entry (a note, a chord or a rest) to open its panel: the tine keyboard adds and removes notes, the time buttons set its length, and the checkboxes set bar ends, repeats, hidden entries, row breaks, sections and phrase breaks. The field under the selected entry edits its syllable. The title is edited in place; Details holds the time signature, row length, BPM, Published and the other song settings, tags and octave buttons; Lyrics lays pasted lyrics onto the notes and splits and joins the phrases.

**Saving.** A change shows "Unsaved changes". Save keeps the song in this browser, and the list marks it "Edited". "Reset to original" in the editor brings back the shipped demo song. Done, Escape, the browser's back button, reloading and closing the tab all ask before unsaved changes are lost.

**Your own songs.** "+ New song" on the list creates a song and opens it in the editor. It is marked "Yours", and "Delete song" in the editor removes it.

Edits and new songs are not sent to any server: they stay in this browser, and clearing the site's data removes them.
```

Backlog item, appended at the end of "## Not in a milestone":

```markdown
- Time button labels for whole and half notes (`𝅝`, `𝅗𝅥`, `𝅗𝅥.`, `𝅗𝅥r`, `𝅗𝅥.r`; `TIME_OPTIONS` in `src/app/editor/entry-edits.ts`) are Musical Symbols characters that common fonts lack, so they show as empty boxes (seen in Chrome on macOS; the old app's labels, same result). Fix with a font that has them on `.editor-time-btn` (for example Noto Music, subset with Google Fonts' `text=`) or with other labels.
```

### How the parity spec drives the page

`edit-parity.spec.ts` builds the app's default source stack (`LocalSongsSongSource` over `LocalEditsSongSource` over `DemoSongSource`) on an in-memory storage, opens the song with `RouterTestingHarness`, and runs each step on the real DOM. It opens Details or Lyrics when a step needs a control inside them. It sends `input` events after setting a field's value, and `keydown` events for Enter, Backspace and Shift+arrows. It reads the document from the storage item after Save. The capture script (Appendix A) runs the same steps on the old page's own controls (`.edit-meta-row` fields, flag labels by text, `.transpose-button`, and so on), with real key presses for keys, and reads the document from the intercepted `POST /api/save-song` body. Both serialize with `edit-parity.canonical.ts`, which the capture script bundles with esbuild and evaluates in the old page.

### Why this shape

- Goldens make "the same edits give the same document and the same rendering" a test that runs on every `npm test`, without the old app. The hashes per entry and the full row structure catch a wrong note image, lyric, bar line, repeat sign or row break, not only a wrong document.
- Comparing the read-only score after a new app instance over the same storage also covers "survives a reload" in the unit tests. The browser walk then confirms it against real `localStorage` in the production build.
- Keeping the old app out of the repo's tests means milestone 6 can delete it without breaking anything here.

## Test plan

| File | Runner | Covers | Now |
| --- | --- | --- | --- |
| `src/app/editor/parity/edit-parity.spec.ts` | Vitest (`npm test`) | Behavior 1–4: 2 + 11 × 2 = 24 tests | 24 pass (guard) |
| `tests/scaffold/readme-editor.test.mjs` | `node --test` (`npm run test:scaffold`) | Behavior 6: 3 tests | 3 fail (no section yet) |
| `npm test` output | — | Behavior 5 | 7 notices (fails) |
| Golden capture, Appendix A | scratch, puppeteer | Reproducible goldens | passed in the designer's run |
| Browser walk, Appendix B | scratch, puppeteer | Behavior 8: 8 checks | passed in the designer's run |

## Acceptance criteria

Baseline (`HEAD` plus this spec's test files): `npm test` 1446 passed, with 7 `Not implemented` lines; `npm run test:scaffold` 34 tests, 31 pass, 3 fail; `npm run lint` "All files pass linting."; `npm run build` no warnings; `npx prettier --check src tests` clean.

- [ ] Clean-copy run passes. Copy the working tree with `.git` but without generated folders, and run everything there:
  ```
  C=$(mktemp -d) && rsync -a --exclude node_modules --exclude dist --exclude .angular --exclude .wrangler ./ "$C/" && cd "$C" && npm ci && npm run build && npm run lint && npm test && npm run test:scaffold
  ```
  All exit 0. `npm test`: 1446 passed, and `npm test 2>&1 | grep -c 'Not implemented'` prints `0`. `npm run test:scaffold`: 34 passed. Lint: `All files pass linting.` Build: no warnings. Delete `$C` afterwards.
- [ ] `npx prettier --check src tests` passes.
- [ ] The goldens are reproducible. Set up the old editor copy (Appendix A) on port 1236, wait until `curl -s -o /dev/null -w '%{http_code}' http://localhost:1236/en/kalimba-print/ode-to-joy` gives 200, run `node $SCRATCH/capture-edit-goldens.mjs . $SCRATCH/regen.golden.ts` from this repo (it prints `PASS: 11 scenarios captured …`), then `npx prettier --write $SCRATCH/regen.golden.ts --config .prettierrc` (the designer's run: identical after this), and `diff` it with `src/app/editor/parity/edit-parity.golden.ts`: identical, except line 5 of the header comment, which holds the capture date (`captured <YYYY-MM-DD>`) and so differs on any day other than the committed capture's. No other line may differ. Never write the regenerated file over the committed golden. If it differs, stop and report the diff.
- [ ] The browser walk passes against this repo's production build: `npm run build`, `npm run preview` (port 8788), wait for `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8788/en/song/ode-to-joy` to give 200, then `node $SCRATCH/editor-smoke.mjs` prints `PASS: all 8 checks`.
- [ ] Milestone 1's release smoke (Appendix B of `../01-song-list-and-score-viewer/09-parity-check-and-release.md`, verbatim) against the same preview prints `PASS: all 16 checks`.
- [ ] Afterwards, stop the servers (`lsof -tiTCP:<port> -sTCP:LISTEN | xargs kill` for 1236 and 8788) and delete the scratch copy of the old repo. If the executor's permission settings deny that delete, record the copy's path in "Results" and leave the delete to the user. The copy is outside both repos, so this is not a pass condition. `git -C ~/dev/song-library status --short` prints nothing.
- [ ] `git status` shows only: `src/app/editor/parity/` (4 files, unchanged from this spec), `tests/scaffold/readme-editor.test.mjs`, the three edited specs (the stub and its comment, plus the `afterEach` in `score-page.editing.spec.ts`), `README.md`, `docs/backlog.md`, this spec and the milestone README (status lines), plus any fix from Behavior 9.
- [ ] "Results" below is filled in: date, each command's outcome with counts, each script's final line.
- [ ] Manual, local, for a person's eyes (non-blocking): with `npm run preview`, open `http://localhost:8788/en/song/ode-to-joy`, click Edit, click the first entry. Look at the time buttons: the whole and half note buttons (first, second, third, ninth and tenth) are expected to show empty boxes on most systems, the same as the old app. Note in "Results" what this machine shows. Then open `http://localhost:8788/en` and check that the README's "Using the app" text matches what the page does.

## Release step (for the user, after approving the release)

Not done by the executor. A deploy publishes the current build to `https://song-library-angular.pages.dev` at once.

1. **Commit** this feature (the executor does not), so the deploy is built from a committed tree.
2. **Deploy:** `npm run deploy` (build, then `wrangler pages deploy --branch main`; it needs `npx wrangler login` once). The project is a direct upload, so pushing to GitHub does not deploy it.
3. **Check the live site**, with the old repo present for `puppeteer-core`:
   - `node $SCRATCH/editor-smoke.mjs https://song-library-angular.pages.dev` must print `PASS: all 8 checks`. It runs in a fresh headless profile and leaves no edit behind (check 2 resets it).
   - `node $SCRATCH/release-smoke.mjs . https://song-library-angular.pages.dev` (milestone 1) must print `PASS: all 16 checks`.
   - By eye, on a desktop browser and on a phone: open a demo song, Edit, change a note, Save, reload (the change is there, and the list says "Edited" / "Módosítva"), then Edit → "Reset to original" (the change is gone). Change a note again and try Done, the back button and reload: each must ask. In Hungarian too (`/hu/song/mennybol-az-angyal`).
4. If anything fails, record it in "Results" and set feature 15 to `needs fixes`. If everything passes, set it to `done`.

## Results

Local parity work, run on 2026-12-08 at `HEAD` `dfac631` plus this feature's uncommitted changes. The old app was at `c6cc4a6`. Nothing was committed, pushed or deployed.

- **Clean-copy run:** `npm ci`, `npm run build` (no warnings), `npm run lint` ("All files pass linting."), `npm test` (49 files, 1446 passed) and `npm run test:scaffold` (34 passed, 0 failed) all exit 0. The `npm test` output has 0 `Not implemented` lines. The copy was deleted.
- **`npx prettier --check src tests`:** "All matched files use Prettier code style!"
- **Golden capture** (Appendix A, port 1236): `PASS: 11 scenarios captured to <scratch>/regen.golden.ts`. After Prettier, `cmp` with the committed golden: identical.
- **Browser walk** (Appendix B, against `npm run build` + `npm run preview`): `PASS: all 8 checks`.
- **Milestone 1's release smoke**, same preview: `PASS: all 16 checks`.
- **Afterwards:** nothing listens on 1236 or 8788, and `git -C ~/dev/song-library status --short` prints nothing. The scratch copy of the old repo was **not** deleted: the removal was denied by the executor's permission settings. It is the `old-editor` folder in the executor's scratch folder, under `/private/tmp`.
- **Parity fixes (Behavior 9):** none needed.
- **By eye** (headless Chrome screenshots on macOS, not a person): the first, second, third, ninth and tenth time buttons show empty boxes, as expected. On the preview, "+ New song" opens the new song in the editor with "Delete song", and the list marks it "Yours", matching "Using the app". A person's look is still open (non-blocking).
- **Release step:** run on 2026-12-08 from `4f5e63d`, after the user's approval. `npm run deploy` succeeded. Against `https://song-library-angular.pages.dev`: the editor smoke printed `PASS: all 8 checks` and milestone 1's release smoke `PASS: all 16 checks`. The by-eye look on a desktop browser and a phone is still open (non-blocking).

## Appendix A: the old editor in a scratch copy, and the golden capture

Only reads the old repo. `$SCRATCH` is your scratch folder (not inside either repo). The copy leaves out the private song folders; the songs come from the capture script.

```
SCRATCH=<your scratch folder>
mkdir -p "$SCRATCH/old-editor"
git -C ~/dev/song-library archive HEAD -- . ':(exclude)src/music/hu' ':(exclude)src/music/en' ':(exclude)src/music/shared' ':(exclude)midi' ':(exclude)number_notations' ':(exclude)pdfs' | tar -x -C "$SCRATCH/old-editor"
cd "$SCRATCH/old-editor"
ln -s ~/dev/song-library/node_modules node_modules
perl -0pi -e "s/root: 'src',/root: 'src',\n        cacheDir: '..\/.vite-cache',/" vite.config.ts
grep -n "cacheDir: '../.vite-cache'" vite.config.ts   # must print one line
cat > src/music/index.ts <<'EOT'
// Scratch-only replacement: songs injected as window.__PARITY_SONGS__ ({ hu, en, shared }).
import type { Song } from './types';
const injected = (): Record<string, Song[]> => (window as any).__PARITY_SONGS__ ?? { hu: [], en: [], shared: [] };
export function getSongsForLang(lang: string): Song[] {
    const s = injected();
    return [...(s[lang] ?? []), ...(s.shared ?? [])];
}
export function getAllSongs(): Song[] {
    const s = injected();
    return [...(s.hu ?? []), ...(s.en ?? []), ...(s.shared ?? [])];
}
export function findSong(lang: string, songKey: string): Song | undefined {
    return getSongsForLang(lang).find((s) => s.key === songKey) ?? getAllSongs().find((s) => s.key === songKey);
}
EOT
npx vite --port 1236 --strictPort
```

`cacheDir` keeps Vite's cache in the scratch folder instead of the old repo's `node_modules/.vite` (which the symlink would otherwise point at). The copy's `vite.config.ts` resolves its `/api/*` file paths from the copy, so even an unintercepted request could only write inside the scratch folder; the capture script intercepts them all anyway. Delete the whole copy when done.

`capture-edit-goldens.mjs` (run from this repo: `node $SCRATCH/capture-edit-goldens.mjs . <out-file>`):

```js
// Golden capture for milestone 2, feature 15: the edit scenarios done in the OLD editor.
// Usage: node capture-edit-goldens.mjs <angular-repo> [out-file]
//   Old editor on http://localhost:1236: a scratch copy of the old repo (see the feature 15 spec,
//   Appendix A), songs injected as window.__PARITY_SONGS__. Never the old repo itself.
//   Env: OLD_APP (only for its puppeteer-core), OLD_EDITOR (default http://localhost:1236), CHROME.
// Every POST to /api/* is answered by this script and never reaches the dev server; the body of
// /api/save-song is the saved document. Writes <out-file> (default: the repo's
// src/app/editor/parity/edit-parity.golden.ts).
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const REPO = resolve(process.argv[2]);
const OUT = process.argv[3] ?? `${REPO}/src/app/editor/parity/edit-parity.golden.ts`;
const OLD = process.env.OLD_APP ?? `${homedir()}/dev/song-library`;
const BASE = process.env.OLD_EDITOR ?? 'http://localhost:1236';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const { default: puppeteer } = await import(`${OLD}/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js`);
const esbuild = createRequire(`${REPO}/package.json`)('esbuild');

const data = await esbuild.build({
  stdin: {
    contents: `export { DEMO_SONGS } from './src/app/music/demo/demo-songs';
      export { EDIT_SCENARIOS } from './src/app/editor/parity/edit-parity.scenarios';
      export { canonicalJson } from './src/app/editor/parity/edit-parity.canonical';
      export { TINE_NOTES } from './src/app/print/layout';
      export { TIME_OPTIONS } from './src/app/editor/entry-edits';`,
    resolveDir: REPO,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  write: false,
  logLevel: 'warning',
});
const { DEMO_SONGS, EDIT_SCENARIOS, canonicalJson, TINE_NOTES, TIME_OPTIONS } = await import(
  `data:text/javascript;base64,${Buffer.from(data.outputFiles[0].text).toString('base64')}`
);
const canon = await esbuild.build({
  entryPoints: [`${REPO}/src/app/editor/parity/edit-parity.canonical.ts`],
  bundle: true,
  format: 'iife',
  globalName: '__canon',
  write: false,
  logLevel: 'warning',
});
const CANON_JS = canon.outputFiles[0].text;
const TIMES = TIME_OPTIONS.map((t) => t.value);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

async function openPage(songs, url) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  const problems = [];
  let saved = null;
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !m.location()?.url?.endsWith('/favicon.ico') && problems.push(`console: ${m.text()} ${m.location()?.url ?? ''}`));
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const u = new URL(req.url());
    if (u.pathname.startsWith('/api/') && req.method() !== 'GET') {
      if (u.pathname === '/api/save-song') saved = JSON.parse(req.postData()).song;
      else problems.push(`unexpected ${req.method()} ${u.pathname}`);
      return req.respond({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    }
    return req.continue();
  });
  await page.evaluateOnNewDocument(
    (songs, js) => {
      window.__PARITY_SONGS__ = songs;
      sessionStorage.clear();
      // eslint-disable-next-line no-eval
      (0, eval)(js);
    },
    songs,
    CANON_JS,
  );
  await page.goto(url, { waitUntil: 'networkidle0' });
  return { page, problems, saved: () => saved };
}

const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((r) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 30)),
  );

async function step(page, s) {
  const fail = (msg) => {
    throw new Error(`${JSON.stringify(s)}: ${msg}`);
  };
  const click = async (selector, index = 0, text) => {
    const ok = await page.evaluate(
      (selector, index, text) => {
        let els = [...document.querySelectorAll(selector)];
        if (text !== undefined) els = els.filter((e) => e.textContent.trim() === text);
        const el = els[index];
        if (!el) return false;
        el.click();
        return true;
      },
      selector,
      index,
      text,
    );
    if (!ok) fail(`nothing to click: ${selector}[${index}]${text !== undefined ? ` "${text}"` : ''}`);
  };
  const checkbox = async (scope, label) => {
    const ok = await page.evaluate(
      (scope, label) => {
        const l = [...document.querySelectorAll(`${scope} label`)].find((x) => x.textContent.trim() === label);
        const input = l?.querySelector('input');
        if (!input) return false;
        input.click();
        return true;
      },
      scope,
      label,
    );
    if (!ok) fail(`no checkbox "${label}"`);
  };
  const setValue = async (selectorOrLabel, value, byLabel) => {
    const ok = await page.evaluate(
      (sel, value, byLabel) => {
        const el = byLabel
          ? [...document.querySelectorAll('.edit-meta-row label')]
              .find((l) => l.textContent.trim().startsWith(sel))
              ?.querySelector('input')
          : document.querySelector(sel);
        if (!el) return false;
        el.focus();
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      },
      selectorOrLabel,
      value,
      byLabel,
    );
    if (!ok) fail(`no field ${selectorOrLabel}`);
  };
  const FLAG_LABELS = {
    endsBar: 'endsBar',
    rowStartA5: 'forcedRowStart A5',
    rowStartA4: 'forcedRowStart A4',
    startsRepeat: 'startsRepeat',
    endsRepeat: 'endsRepeat',
    hidden: 'hidden',
    phraseBreak: 'Phrase break before',
  };
  switch (s.do) {
    case 'select':
      return click('.entry-wrapper', s.index);
    case 'tine':
      return click('.editor-tine', TINE_NOTES.indexOf(s.note));
    case 'time':
      return click('.editor-time-btn', TIMES.indexOf(s.time));
    case 'insert':
      return click('.insert-btn-wrap', s.index);
    case 'next':
      return click('.editor-panel-nav button', 1);
    case 'delete':
      return click('.entry-delete-btn', s.index);
    case 'delete-selected':
      return click('.editor-delete-btn');
    case 'flag':
      return checkbox('.editor-panel', FLAG_LABELS[s.flag]);
    case 'field':
      if (s.field === 'title') return setValue('.edit-title-input', s.value, false);
      return setValue({ time: 'Time:', rowLength: 'Row length:', bpm: 'BPM:' }[s.field], s.value, true);
    case 'check':
      return checkbox('.edit-meta-row', { breakAfterBar: 'Break after bar', published: 'Published', parked: 'Parked' }[s.field]);
    case 'chip': {
      const sel = { tags: '.tag-chip:not(.tag-chip--origin):not(.tag-chip--locale)', origin: '.tag-chip--origin', locale: '.tag-chip--locale' }[s.group];
      return click(sel, 0, s.value);
    }
    case 'syllable':
      return setValue('.inline-lyrics-input', s.text, false);
    case 'syllable-key': {
      const focused = await page.evaluate(() => document.activeElement?.classList.contains('inline-lyrics-input'));
      if (!focused) fail('the syllable field has no focus');
      if (s.key === 'Enter') return page.keyboard.press('Enter');
      await page.keyboard.down('Shift');
      await page.keyboard.press(s.key === 'ShiftRight' ? 'ArrowRight' : 'ArrowLeft');
      return page.keyboard.up('Shift');
    }
    case 'apply-lyrics':
      await setValue('.lyrics-textarea', s.text, false);
      return click('.apply-lyrics-btn:not(.clear-lyrics-btn)');
    case 'clear-lyrics':
      return click('.clear-lyrics-btn');
    case 'shift-lyrics':
      return click('.lyrics-shift-btn', s.direction === 'backward' ? 0 : 1);
    case 'octave':
      return click('.transpose-button', 0, s.direction === 'up' ? 'Octave +' : 'Octave -');
    case 'phrase-key': {
      const ok = await page.evaluate((line, column) => {
        const ta = document.querySelector('.phrase-editor-textarea');
        if (!ta) return false;
        ta.focus();
        const lines = ta.value.split('\n');
        if (line >= lines.length || column > lines[line].length) return false;
        const pos = lines.slice(0, line).reduce((n, l) => n + l.length + 1, 0) + column;
        ta.setSelectionRange(pos, pos);
        return true;
      }, s.line, s.column);
      if (!ok) fail('no such place in the phrase box');
      return page.keyboard.press(s.key);
    }
    default:
      fail('unknown step');
  }
}

const songsByKey = Object.fromEntries(
  Object.entries(DEMO_SONGS).flatMap(([folder, songs]) => songs.map((song) => [song.key, { folder, song }])),
);
const injectOnly = ({ folder, song }) => ({ hu: [], en: [], shared: [], [folder]: [song] });

const goldens = {};
let failures = 0;
for (const sc of EDIT_SCENARIOS) {
  try {
    const found = songsByKey[sc.song];
    if (!found) throw new Error(`no demo song ${sc.song}`);
    const { page, problems, saved } = await openPage(injectOnly(found), `${BASE}/${sc.lang}/kalimba-print/${encodeURIComponent(sc.song)}`);
    await page.waitForSelector('.entry-wrapper.entry-editable');
    await settle(page);
    for (const s of sc.steps) {
      await step(page, s);
      await settle(page);
    }
    // Leave any focused field, as a person would before clicking Save.
    await page.evaluate(() => document.activeElement?.blur?.());
    await settle(page);
    await page.evaluate(() => document.querySelector('.edit-meta-row .save-button').click());
    for (let i = 0; i < 50 && !saved(); i++) await settle(page);
    const doc = saved();
    if (!doc) throw new Error('Save sent nothing');
    const editing = await page.evaluate(() => window.__canon.canonicalEditingDom(document.querySelector('.note-container')));
    await page.close();
    if (problems.length) throw new Error(problems.join('; '));

    const readOnly = {};
    for (const size of ['a4', 'a5']) {
      const ro = await openPage(
        injectOnly({ folder: found.folder, song: doc }),
        `${BASE}/${sc.lang}/kalimba-print/${encodeURIComponent(doc.key)}?size=${size}`,
      );
      await ro.page.waitForSelector('.song-container .row');
      await settle(ro.page);
      readOnly[size] = await ro.page.evaluate(() => window.__canon.canonicalScoreDom(document.querySelector('.song-container')));
      await ro.page.close();
      if (ro.problems.length) throw new Error(ro.problems.join('; '));
    }
    goldens[sc.name] = { document: canonicalJson(doc), editing, a4: readOnly.a4, a5: readOnly.a5 };
    console.log(`ok   ${sc.name}`);
  } catch (e) {
    failures++;
    console.log(`FAIL ${sc.name}: ${e.message}`);
  }
}
await browser.close();
if (failures) {
  console.log(`FAIL: ${failures} scenario(s) not captured; nothing written`);
  process.exit(1);
}

const lit = (s) => '`' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`';
const body = Object.entries(goldens)
  .map(
    ([name, g]) =>
      `  ${/^[A-Za-z_$][\w$]*$/.test(name) ? name : `'${name}'`}: {\n    document: ${lit(g.document)},\n    editing: ${lit(g.editing)},\n    a4: ${lit(g.a4)},\n    a5: ${lit(g.a5)},\n  },`,
  )
  .join('\n');
writeFileSync(
  OUT,
  `// Generated, do not edit. Milestone 2, feature 15 "Parity check and release".
// Spec: docs/milestones/02-editor/15-parity-check-and-release.md
//
// The old editor (KalimbaPrintSong.vue) after each scenario of edit-parity.scenarios.ts, captured
// ${new Date().toISOString().slice(0, 10)} in headless Chrome from a scratch copy of the old app with only the demo song
// injected. \`document\`: the body the old Save posted, as canonicalJson(). \`editing\`: the edit-mode
// score after Save, as canonicalEditingDom(). \`a4\`/\`a5\`: the old read-only score of that document
// (?size=a4|a5), as canonicalScoreDom(). Both forms are in edit-parity.canonical.ts.

export interface OldEditGolden {
  readonly document: string;
  readonly editing: string;
  readonly a4: string;
  readonly a5: string;
}

export const OLD_EDITS: Record<string, OldEditGolden> = {
${body}
};
`,
);
console.log(`PASS: ${Object.keys(goldens).length} scenarios captured to ${OUT}`);
```

## Appendix B: editor smoke script

`editor-smoke.mjs`. Works against the local preview and, after the deploy, the live site.

```js
// Editor smoke check for milestone 2, feature 15: the milestone's "Done when", as a visitor does it.
// Usage: node editor-smoke.mjs [base-url]
//   base-url defaults to http://127.0.0.1:8788 (npm run build && npm run preview);
//   after the deploy, pass https://song-library-angular.pages.dev.
//   Env: OLD_APP (only for its puppeteer-core), CHROME.
// Uses real mouse clicks and key presses, so the page has the user activation that the browser's
// own leave warning (beforeunload) needs. A fresh browser profile: nothing stored before.
import { homedir } from 'node:os';

const BASE = (process.argv[2] ?? 'http://127.0.0.1:8788').replace(/\/$/, '');
const OLD = process.env.OLD_APP ?? `${homedir()}/dev/song-library`;
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const { default: puppeteer } = await import(`${OLD}/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js`);

const SONG = '/en/song/ode-to-joy';
const C1 = 4; // index of c1 in TINE_NOTES (src/app/print/layout.ts)
const DISCARD = 'Discard unsaved changes?';

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
let errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));
page.on('response', (r) => r.status() >= 400 && errors.push(`HTTP ${r.status()}: ${r.url()}`));

// Every dialog is recorded and answered with the next planned answer (default: dismiss).
let dialogs = [];
let answers = [];
page.on('dialog', async (d) => {
  dialogs.push(`${d.type()}:${d.message()}`);
  const accept = answers.shift() ?? false;
  await (accept ? d.accept() : d.dismiss());
});
const expectDialogs = (want) => {
  const got = dialogs;
  dialogs = [];
  if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error(`dialogs ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
};

const pause = (ms = 300) => new Promise((r) => setTimeout(r, ms));
const has = (sel) => page.$(sel).then(Boolean);
const path = () => new URL(page.url()).pathname;
const clickAt = async (sel, index = 0) => {
  const els = await page.$$(sel);
  if (!els[index]) throw new Error(`nothing at ${sel}[${index}]`);
  await els[index].click();
  await pause();
};
const notesOfEntry0 = () => page.$$eval('.entry-wrapper', (w) => w[0].querySelectorAll('.note-image').length);
const listMark = async () => {
  await page.goto(`${BASE}/en`, { waitUntil: 'networkidle0' });
  return page.$$eval('a.song', (as) =>
    as.filter((a) => a.querySelector('.song-title')?.textContent.trim() === 'Ode to Joy').map((a) => !!a.querySelector('.song-edited'))[0],
  );
};
const openSong = async () => {
  await page.goto(`${BASE}${SONG}`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.menu-container .row');
};
/** Edit, select entry 0, add c1: an unsaved change made with real clicks. */
const change = async () => {
  await clickAt('.title-controls > button.edit-button');
  await clickAt('.entry-wrapper', 0);
  await clickAt('app-note-editor button.editor-tine', C1);
  if (!(await has('.save-status--dirty'))) throw new Error('no "Unsaved changes" pill after a change');
};
const stillEditing = async (where) => {
  if (path() !== SONG) throw new Error(`${where}: left to ${path()}`);
  if (!(await has('.save-status--dirty'))) throw new Error(`${where}: the unsaved change is gone`);
};
/** Ends edit mode, dropping the change, so the next check starts clean. */
const dropChange = async () => {
  answers = [true];
  await clickAt('.title-controls > button.done-button');
  expectDialogs([`confirm:${DISCARD}`]);
};

const results = [];
async function check(name, fn) {
  errors = [];
  dialogs = [];
  answers = [];
  let problem = '';
  try {
    await fn();
    if (errors.length) throw new Error(errors.join('; '));
  } catch (e) {
    problem = e.message;
  }
  results.push({ check: name, ok: !problem, problem: problem.slice(0, 140) });
}

await check('a saved edit survives a reload and marks the list', async () => {
  await openSong();
  if ((await notesOfEntry0()) !== 1) throw new Error('entry 0 is not a single note to start with (stored edits left over?)');
  await change();
  await clickAt('app-save-controls button.save-button');
  await page.waitForSelector('.save-status--ok', { timeout: 5000 });
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.menu-container .row');
  if ((await notesOfEntry0()) !== 2) throw new Error('after reload, entry 0 is not the saved chord');
  if ((await listMark()) !== true) throw new Error('the list does not mark Ode to Joy as edited');
  expectDialogs([]);
});

await check('Reset to original brings the shipped song back', async () => {
  await openSong();
  await clickAt('.title-controls > button.edit-button');
  answers = [true];
  await clickAt('app-save-controls button.reset-button');
  expectDialogs(['confirm:Reset this song to the original? Your changes to it will be lost.']);
  if (await has('.title-controls > button.done-button')) throw new Error('still in edit mode after reset');
  if ((await notesOfEntry0()) !== 1) throw new Error('entry 0 is not the shipped single note');
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.menu-container .row');
  if ((await notesOfEntry0()) !== 1) throw new Error('after reload, the edit is back');
  if ((await listMark()) !== false) throw new Error('the list still marks Ode to Joy as edited');
});

await check('Done asks, cancel keeps the draft', async () => {
  await openSong();
  await change();
  await clickAt('.title-controls > button.done-button');
  expectDialogs([`confirm:${DISCARD}`]);
  await stillEditing('Done');
  await dropChange();
  if ((await notesOfEntry0()) !== 1) throw new Error('the dropped change is still drawn');
});

await check('Escape (in-app navigation to the list) asks, cancel keeps the draft', async () => {
  await openSong();
  await change();
  await page.keyboard.press('Escape'); // closes the panel
  await pause();
  expectDialogs([]);
  await page.keyboard.press('Escape'); // goes to the list
  await pause();
  expectDialogs([`confirm:${DISCARD}`]);
  await stillEditing('Escape');
  await dropChange();
});

await check('browser back asks, cancel keeps the draft and the history', async () => {
  await page.goto(`${BASE}/en`, { waitUntil: 'networkidle0' });
  await page.click('a.song[href$="/ode-to-joy"]');
  await page.waitForSelector('.menu-container .row');
  await pause();
  await change();
  await page.goBack({ timeout: 3000 }).catch(() => null);
  await pause();
  expectDialogs([`confirm:${DISCARD}`]);
  await stillEditing('back');
  answers = [true];
  await page.goBack({ timeout: 5000 }).catch(() => null);
  await pause();
  expectDialogs([`confirm:${DISCARD}`]);
  if (path() !== '/en') throw new Error(`confirmed back ended on ${path()}, not /en`);
});

await check('reload shows the browser warning, cancel keeps the draft', async () => {
  await openSong();
  await change();
  await page.reload({ timeout: 3000 }).catch(() => null);
  await pause();
  expectDialogs(['beforeunload:']);
  await stillEditing('reload');
  await dropChange();
});

await check('closing the tab shows the browser warning', async () => {
  await openSong();
  await change();
  await page.close({ runBeforeUnload: true });
  await pause(800);
  expectDialogs(['beforeunload:']);
  if (page.isClosed()) throw new Error('the tab closed without a warning');
  await stillEditing('close');
  await dropChange();
});

await check('with no unsaved changes nothing asks', async () => {
  await openSong();
  await clickAt('.title-controls > button.edit-button');
  await clickAt('.title-controls > button.done-button');
  await clickAt('.title-controls > button.edit-button');
  await page.keyboard.press('Escape');
  await pause();
  if (path() !== '/en') throw new Error(`Escape ended on ${path()}`);
  await page.goBack({ waitUntil: 'networkidle0' });
  await clickAt('.title-controls > button.edit-button');
  await page.reload({ waitUntil: 'networkidle0' });
  expectDialogs([]);
});

await browser.close();
console.table(results);
const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `FAIL: ${bad.length} of ${results.length} checks` : `PASS: all ${results.length} checks`);
process.exit(bad.length ? 1 : 0);
```
