# Apply, clear and shift lyrics

Status: done

Milestone 2, feature 11. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [08-bars-repeats-row-breaks-and-sections.md](08-bars-repeats-row-breaks-and-sections.md) (`EntryFlags`, the 50vh panel), [09-song-details.md](09-song-details.md) (the sticky header, the Details toggle and its caps, `locale`) and [10-inline-lyrics.md](10-inline-lyrics.md) (`InlineLyrics`, `focusLyrics`, the document `keydown` handler). Behaviour reference, read-only, in `~/dev/song-library`: `src/pages/KalimbaPrintSong.vue` (`applyLyrics`, `clearLyrics`, `getNonRestNotes`, `pushLyricsForward`, `pushLyricsBackward`, the `.lyrics-textarea` and `.apply-lyrics-btn` in `.phrase-editor-actions`, the `.lyrics-shift-btn`s in the panel's Flags row, the Shift+arrow branch of `onKeydown`), `src/lyrics/syllabify.ts`, `docs/lyrics-hungarian-syllabify.md`, `tests/syllabify.test.ts`.

## Goal

In edit mode a **Lyrics ▾** button in the header opens a block with the old textarea, **Apply lyrics** and **Clear lyrics**. Apply splits the pasted text into syllables (the rule-based Hungarian syllabifier, or the `hyphen` package's English patterns, as in the old app) and puts one on each non-rest note in order; the notes left over lose theirs. Clear removes every lyric. In the panel, ◀ **Shift lyrics** ▶ pulls or pushes the lyrics from the selected entry onwards by one note, and Shift+←/→ in the score does the same. Also fixed here: focusing the syllable field now scrolls it clear of the sticky header whatever the header's height (it was hidden under a header taller than the fixed `scroll-margin-top: 120px`, for example with Details open).

## Decisions

- **The syllabifier is ported as is** to `src/app/lyrics/syllabify.ts`, with `tests/syllabify.test.ts` as `syllabify.spec.ts`, unchanged in meaning, plus one added case (a longer English line, as the old app splits it with `hyphen` 1.14.1). The plan says behaviour must not change, so English uses the same package and version: **add `hyphen` `^1.14.1` to `dependencies`** (`npm install hyphen@1.14.1`). Import it as `import hyphenEn from 'hyphen/en'` (the package has no `exports` map; `hyphen/en/index.js` re-exports the en-us patterns) with a small declaration file, `src/app/lyrics/hyphen.d.ts` (the package ships no types). `lyricsLangFor`'s second parameter is renamed `fallback` (it was `routeLang`); same logic.
- **Bundle cost, checked.** The app has no lazy routes, so the patterns land in `main`: a trial build went from 329.83 kB raw / 83.94 kB transfer (`HEAD`) to 387.56 kB / 102.70 kB, under the 500 kB `initial` warning. The builder warns "Module 'hyphen/en' … is not ESM"; add `"allowedCommonJsDependencies": ["hyphen"]` to the build `options` in `angular.json`, after which the build prints no warning. Lazy-loading the patterns is not worth an async Apply now; noted for later.
- **Language: the song's `locale`, else its list language, else the page language.** `lyricsLangFor(draft.song().locale, fallback)` where `fallback` is the stored song's `lang` (`StoredSong.lang`) when it is `hu` or `en`, otherwise (`shared`) the route's language (`i18n.lang()`). The old app used the route's `:lang`, which there was in practice the song's list language (songs were opened from that list; only a typed URL reached another language's song, through `findSong`'s fall-back to all songs); here `/hu/song/ode-to-joy` is reachable with an English song, so the route alone would split English songs with Hungarian rules. The draft's locale counts, so a locale changed in Details applies at once, before saving.
- **One syllable per non-rest note, chord notes one each, as the old app** (`getNonRestNotes` lists notes, not entries). A chord of two notes takes two syllables. Rests are skipped and keep any lyric they carry. Notes past the last syllable lose their lyric; syllables past the last note are dropped. Unset lyrics are removed as keys, never `undefined` (features 8–10). Blank text (only whitespace) does nothing at all, as the old `if (!lyricsInput.value.trim()) return`.
- **Clear removes the lyric of every note, rests included** (old `clearLyrics`), with no confirm (the old app asked nothing; the change is unsaved and Done can drop it).
- **Shifting is the old per-note shift.** The start is the first non-rest note of the selected entry. Forward: that note loses its lyric, each later note takes the previous note's, the last lyric is dropped. Backward: from that note on each takes the next note's, the last note is left without. A rest or an entry with no notes as the start does nothing (the old `findIndex` returned -1). The selection stays where it is.
- **Phrases are not touched.** Old `applyLyrics` also ran `detectPhrases` when the song had none; that is feature 12, which adds it to Apply.
- **The Lyrics block follows the pattern feature 9 set**: its own toggle button in `.title-controls` after Details, its own capped block after `app-song-details`. **Opening one of Details and Lyrics closes the other**, so the header never holds both large blocks. Both start closed on every Edit. The block is capped like Details: `max-height: 30vh`, `20vh` while the entry panel is open, with its own scroll.
- **Height budget, measured in Chrome at 375 × 667 on `mennybol-az-angyal`** with a trial implementation (since removed). The header with no block ends at 158 px. That is one control row more than a clean `HEAD` (120 px on `ode-to-joy`): Done, Details, Lyrics and Save no longer fit one line of the 279 px content width, so Save wraps. A dirty draft already wraps at `HEAD` (the pill), and there the header is 158 px with or without the Lyrics button, so the cost is only while nothing has changed yet. Lyrics open: the block is 86 px (textarea 47 px, buttons on a second line), and the header ends at 252 px. With the panel open (top at 334 px), 82 px of score show. Details open with the panel: the header ends at 299 px and 35 px of score show (47 px when feature 9 measured it clean, before the wrapped row). That is accepted, as in feature 9: both are opened on purpose, and the field fix below keeps the selected entry's syllable visible even then.
- **Textarea width.** The old `width: 300px` widened the page at 375 px (`scrollWidth` 385). Use `width: 100%; max-width: 300px; box-sizing: border-box`. Checked: `scrollWidth` stays 375 with the block and the panel open. At 1280 px the textarea is 300 px with both buttons on its line.
- **The text stays while the block is closed** (page state in `ScorePage`, like `detailsOpen`), and is emptied on every Edit. Applying leaves it in place, as the old `v-model`. Typing in it never touches the draft.
- **Shift lyrics buttons go in their own row of `app-entry-flags`**, after the section row. The old app had them at the end of its Flags row; the flags row here wraps already, and feature 12 adds "Phrase break before" to it, so a row of its own is clearer. `entry-flags.scss` has room (about 1.0 kB after).
- **Shift+arrows in the score** (document handler): edit mode, an entry selected, Shift+ArrowLeft or Shift+ArrowRight with no Alt, Ctrl or Meta, target not `INPUT`, `TEXTAREA` or `SELECT` → `preventDefault()`, then shift backward or forward from the selected entry. The selection does not move. This replaces feature 3's "Shift+arrows are ignored". As before, a focused button (a tine, a chip) counts as the score. In the syllable field Shift+arrows still move to the next entry (feature 10's own handler, the target is an `INPUT`). In the textarea they select text. Shift+Enter stays ignored. The old handler did not check Alt, Ctrl or Meta; they are left to the browser here, like feature 3's arrows.
- **The syllable field is scrolled into view by measuring, not by `scroll-margin`.** Feature 10 used `scroll-margin-top: 120px` and `scroll-margin-bottom: calc(50vh + 16px)`. A header taller than 120 px (Details or Lyrics open, wrapped controls, validation messages) hid the field. Now `focusLyrics()` focuses the field with `{ preventScroll: true }`, reads three boxes once (`.title-container` bottom, `.editor-panel` top, the field), and calls `window.scrollBy(0, offset)` with `offset = revealOffset(fieldBox, headerBottom, panelTop)` when it is not 0. There is no `ResizeObserver` and nothing kept between calls; the boxes are read at the moment of focus, so any header height works. With no panel (not possible today, since Enter needs a selection), `window.innerHeight` is the bottom. The two `scroll-margin` lines go from `inline-lyrics.scss`. Checked in Chrome at 375 × 667, Details and the panel open (header bottom 283 px, panel top 334 px): Enter on entry 21 scrolled so it sat under the header, four Shift+← presses in the field, and Enter on entry 31 from the top of the page each left the field at 291–310 px, between the two.
- **`revealOffset` rule** (`src/app/editor/reveal.ts`, `REVEAL_MARGIN = 8`): if `box.top < top + 8`, return `box.top - top - 8` (scroll up). Else if `box.bottom > bottom - 8`, return `min(box.bottom - bottom + 8, box.top - top - 8)` (scroll down, but never past the point where the top would go under the header). Else 0. When the space is too small for the whole box, its top wins.
- **Interface text** (new keys; en texts are the old ones):

| Key                            | en                                                          | hu                                                        |
| ------------------------------ | ----------------------------------------------------------- | --------------------------------------------------------- |
| `editor.lyrics`                | `Lyrics`                                                    | `Dalszöveg`                                               |
| `editor.lyrics-text`           | `Paste raw lyrics here — syllables are split automatically` | `Ide illeszd be a dalszöveget — a szótagolás automatikus` |
| `editor.apply-lyrics`          | `Apply lyrics`                                              | `Szöveg ráhelyezése`                                      |
| `editor.clear-lyrics`          | `Clear lyrics`                                              | `Szöveg törlése`                                          |
| `editor.shift-lyrics`          | `Shift lyrics`                                              | `Szöveg léptetése`                                        |
| `editor.shift-lyrics-backward` | `Pull lyrics backward`                                      | `Szöveg húzása hátra`                                     |
| `editor.shift-lyrics-forward`  | `Push lyrics forward`                                       | `Szöveg tolása előre`                                     |

`editor.lyrics-text` is both the textarea's placeholder and its `aria-label`. Add them after `editor.syllable`.

- **Styles stay within budget.** `score-page.scss` is not touched. `score-page.editing.scss` gets the 20vh rule for `app-lyrics-input` and the `.lyrics-button` look (about 2.7 kB after). The block's styles are in the new `lyrics-input.scss` (about 1.1 kB).
- **TypeScript lib is ES2022**: no `toSpliced`, `toSorted` or `with`; `Object.hasOwn` is fine.

## Non-goals

- The phrase editor, "Phrase break before" and phrase detection on Apply (feature 12).
- Smarter fitting of syllables to notes, a Hungarian dictionary, an undo, a confirm on Clear.
- Lazy-loading the hyphenation patterns.
- Any change to `SongDraft`, `InlineLyrics`'s TypeScript or template, `finalizeSyllable`, `entry-lyrics.ts`, `score-page.scss`, `src/app/music/**` or the read-only DOM.

## Behavior

### Syllabifier (`src/app/lyrics/syllabify.ts`)

1. `syllabifyHuWord(word)`, `lyricsLineToSyllables(line, lang)` and `lyricsLangFor(locale, fallback)` behave exactly as the old `src/lyrics/syllabify.ts` (rules in the old `docs/lyrics-hungarian-syllabify.md`). Every case of `syllabify.spec.ts` holds, among them `'Kiskarácsony, nagykarácsony, kisült-e már'` (hu) → `Kis -`, `ka -`, `rá -`, `csony,`, `nagy -`, `ka -`, `rá -`, `csony,`, `ki -`, `sült-`, `e`, `már`; `'The water is wide'` (en) → `The`, `wa -`, `ter`, `is`, `wide`; `'Kiskarácsony,'` (en) → `Kiskarác -`, `sony,`; `lyricsLangFor('de', 'fr')` → `'hu'`.

### Song edits (`src/app/editor/song-lyrics.ts`)

All return a new song and never mutate their input (the tests deep-freeze it). Every other field is kept. A removed lyric is a missing key.

2. `applyLyrics(song, text, lang)`: blank `text` (`!text.trim()`) returns `song` itself. Otherwise the lines are `text.split(/\n/)` without the blank ones, the syllables are `lyricsLineToSyllables(line, lang)` of each line, joined in order, and the i-th non-rest note (entries in order, notes in order within an entry) gets the i-th syllable, or loses its lyric when there is none. Rests are unchanged.
3. `clearLyrics(song)`: every note of every entry, rests included, without a `lyrics` key.
4. `shiftLyricsForward(song, index)`, `shiftLyricsBackward(song, index)`: as in Decisions. Returns `song` itself when entry `index` has no non-rest note or does not exist. Rests are unchanged.

### `revealOffset(box, top, bottom)` (`src/app/editor/reveal.ts`)

5. As in Decisions. Examples (box 18 px tall): top 208 in 200–400 → 0; top 100 in 200–400 → −108; top 500 in 200–400 → 126; top 500 in 300–320 → 192.

### The Lyrics block

6. In edit mode `.title-controls` children are `button.done-button`, `button.details-button`, `button.lyrics-button`, `app-save-controls`. The new button is `type="button"`, its text `editor.lyrics`, a space, then `▾` when closed or `▴` when open; `aria-expanded` is `"false"` / `"true"`. The read-only header has none.
7. Clicking it opens or closes `app-lyrics-input`, placed in `.title-container` right after `div.title-controls` (where `app-song-details` would be; before `div.forced-row-starts`). Opening Lyrics closes Details, and opening Details closes Lyrics; closing either leaves the other closed. Every Edit starts with both closed and the text empty.
8. `app-lyrics-input` children: `textarea.lyrics-textarea` (`rows="2"`, placeholder and `aria-label` `editor.lyrics-text`, value the kept text), then `div.lyrics-input-actions` with `button.apply-lyrics-btn` (`editor.apply-lyrics`) and `button.apply-lyrics-btn.clear-lyrics-btn` (`editor.clear-lyrics`, class attribute exactly `apply-lyrics-btn clear-lyrics-btn`), both `type="button"`.
9. The host computes `max-height: 30vh` (`20vh` while the entry panel is open) and `overflow-y: auto`.
10. Typing in the textarea keeps the text in the page (it survives closing and reopening the block, and opening Details in between) and does not change the draft.
11. Apply: `draft.update(song => applyLyrics(song, text, lang))`, with `lang` as in Decisions; nothing at all for blank text (the draft is not updated). The score redraws at once, the pill follows `dirty`, and the selected entry's syllable field shows its new syllable (feature 10, Behavior 7). Applying the text the saved song already has leaves the draft clean.
12. Clear: `draft.update(clearLyrics)`; no confirm; the text stays.

### Shift lyrics

13. With an entry selected, `app-entry-flags` has a third child `div.editor-row.editor-lyrics-shift` (after `.editor-flags` and `.editor-section`) holding `button.lyrics-shift-btn.lyrics-shift-backward` (`◀`), `span.editor-label` (`editor.shift-lyrics`) and `button.lyrics-shift-btn.lyrics-shift-forward` (`▶`). The buttons are `type="button"`, with `title` and `aria-label` `editor.shift-lyrics-backward` / `-forward`. Class attributes exactly `lyrics-shift-btn lyrics-shift-backward` and `lyrics-shift-btn lyrics-shift-forward`.
14. ◀ and ▶ apply `shiftLyricsBackward` / `shiftLyricsForward` with the selected index through `draft.update`. The selection and the panel stay. On a rest nothing changes.
15. Shift+ArrowLeft / Shift+ArrowRight on the document, as in Decisions: prevented, the same edits as ◀ / ▶, the selection stays. Not prevented and nothing changes: with Alt, Ctrl or Meta also held; with the target an `INPUT`, `TEXTAREA` or `SELECT` (the syllable field keeps its own Shift+arrow moves); with no selection; in read-only mode. Shift+Enter is not prevented and focuses nothing.

### Focusing the syllable field

16. `focusLyrics()` (Enter in the score, and `moved` after a Shift+arrow in the field) focuses `.inline-lyrics-input` with `{ preventScroll: true }` after the render. Then, with `top` the bottom of `.title-container`'s box and `bottom` the top of `.editor-panel`'s box (`window.innerHeight` when there is none), it calls `window.scrollBy(0, offset)` once with `offset = revealOffset(field box, top, bottom)`, and not at all when that is 0.
17. `inline-lyrics.scss` no longer has `scroll-margin-top` or `scroll-margin-bottom`.

## Design

### Files

| File                                                      | State    | Content                                                                                                                                   |
| --------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`, `package-lock.json`                       | change   | `npm install hyphen@1.14.1` (writes `"hyphen": "^1.14.1"` to `dependencies`).                                                             |
| `angular.json`                                            | change   | `"allowedCommonJsDependencies": ["hyphen"]` in `architect.build.options`.                                                                 |
| `src/app/lyrics/hyphen.d.ts`                              | new      | `declare module 'hyphen/en' { … }`: a default export with `hyphenateSync(text: string): string`.                                          |
| `src/app/lyrics/syllabify.ts`                             | stub now | The port (Behavior 1). Replace the stub, its `eslint-disable` line and "Not implemented".                                                 |
| `src/app/editor/song-lyrics.ts`                           | stub now | Behavior 2–4. Same.                                                                                                                       |
| `src/app/editor/reveal.ts`                                | stub now | Behavior 5. Same; keep `REVEAL_MARGIN = 8`.                                                                                               |
| `src/app/editor/lyrics-input/lyrics-input.{ts,html,scss}` | new      | `LyricsInput`, below.                                                                                                                     |
| `src/app/editor/entry-flags/entry-flags.{ts,html,scss}`   | change   | The shift row; `shift(edit)`; the old `.lyrics-shift-btn` style.                                                                          |
| `src/app/editor/inline-lyrics/inline-lyrics.scss`         | change   | Remove the two `scroll-margin` lines and their comment.                                                                                   |
| `src/app/score/score-page/score-page.{ts,html}`           | change   | Below.                                                                                                                                    |
| `src/app/score/score-page/score-page.editing.scss`        | change   | `.song-container--panel-open app-lyrics-input` joins the `app-song-details` 20vh rule; `.lyrics-button` joins the `.details-button` rule. |
| `src/app/i18n/translations.ts`                            | change   | The 7 keys in both languages.                                                                                                             |

### `LyricsInput` (`app-lyrics-input`)

```ts
export class LyricsInput {
  readonly draft = input.required<SongDraft>();
  readonly lang = input.required<LyricsLang>(); // how Apply splits
  readonly text = model(''); // kept by the page
  // apply(): return on !text().trim(); else draft().update(s => applyLyrics(s, text(), lang()))
  // clear(): draft().update(clearLyrics)
}
```

- Textarea: `[value]="text()"` and `(input)` setting `text` (no forms module, like the other editor fields).
- `lyrics-input.scss`: `:host { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 8px; max-height: 30vh; overflow-y: auto; overscroll-behavior: contain; width: 100%; max-width: 600px; margin-top: 8px; }`. `.lyrics-textarea` is the old rule (`font-size 13px; border 1px solid #ccc; border-radius 4px; padding 6px 8px; resize: vertical; font-family: inherit`) with `width: 100%; max-width: 300px; box-sizing: border-box`. `.lyrics-input-actions { display: flex; gap: 8px; }`. `.apply-lyrics-btn` and `.clear-lyrics-btn` are the old rules (blue filled; white with red text and border).

### `ScorePage`

- `lyricsOpen = signal(false)`, `lyricsText = signal('')`. `startEditing` sets `detailsOpen`, `lyricsOpen` to `false` and `lyricsText` to `''`. `toggleDetails()` also sets `lyricsOpen` to `false`; `toggleLyrics()` toggles `lyricsOpen` and sets `detailsOpen` to `false`.
- `lyricsLang = computed(() => lyricsLangFor(draft()?.song().locale, listLang === 'hu' || listLang === 'en' ? listLang : i18n.lang()))`, `listLang` being `stored.value().lang` when `stored.hasValue()`.
- Template: the Lyrics button after the Details button (same markup, `class="lyrics-button"`); after the `app-song-details` block, `@if (lyricsOpen()) { <app-lyrics-input [draft]="d" [lang]="lyricsLang()" [(text)]="lyricsText" /> }`.
- `onKeydown`: keep the Escape branch. For `Enter`, `ArrowLeft` and `ArrowRight` with a selection: return on Alt, Ctrl or Meta, and on Shift+Enter; then the target check, `preventDefault()`, and: Enter → `focusLyrics()`; Shift+← / → → `draft.update(song => shiftLyricsBackward/Forward(song, index))`; plain arrows step as before. Update the method's doc comment.
- `focusLyrics()`: Behavior 16, inside the existing `afterNextRender` with the page's `Injector`; query from `this.host.nativeElement`.
- Add a header comment line for feature 11 in every changed or new file, as the existing files do.

### `EntryFlags`

- `protected shift(edit: (song: Song, index: number) => Song)`: with a selected index, `draft().update(song => edit(song, index))`. Expose `shiftLyricsBackward` and `shiftLyricsForward` to the template as fields (like `toggleSectionStart`).
- `.lyrics-shift-btn`: the old rule (`padding 4px 8px; border 1px solid #ccc; border-radius 4px; background #f5f5f5; cursor pointer; font-size 12px; line-height 1`).

## Test plan

| File                                                                                             | Covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/lyrics/syllabify.spec.ts` (new)                                                         | Behavior 1: every case of the old `tests/syllabify.test.ts`, plus a longer English line.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `src/app/editor/song-lyrics.spec.ts` (new)                                                       | Behavior 2–4: chord notes one each, leftover notes and syllables, rests (with a lyric) untouched, lines and blank lines, both languages, other fields kept, keys removed, blank text returns the same object, no mutation; Clear on rests; shifts from the first, a middle and the last entry, gaps, rests, missing entries, forward after backward.                                                                                                                                                                                                                                                                                |
| `src/app/editor/reveal.spec.ts` (new)                                                            | Behavior 5.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `src/app/score/score-page/score-page.apply-lyrics.spec.ts` (new)                                 | Behavior 6–17 through the router harness: the button and its texts, the block's place and contents in both languages, Details and Lyrics closing each other, starting closed with empty text, kept text, the caps; Apply (saved lyrics, redraw, pill, lines, blank text, the field, idempotence), Clear (keys, no confirm); the language by locale, list language, page language and a Details change; the shift row, its texts, ◀ ▶, a rest, saving; Shift+arrows with every guard; the field reveal with mocked boxes and a `window.scrollBy` spy (scroll down, scroll up, no scroll, `preventScroll`, after a Shift+arrow move). |
| `score-page.details.spec.ts`, `score-page.editing.spec.ts`, `score-page.flags.spec.ts` (changed) | The controls now include `button.lyrics-button`; the flags panel has the shift row; feature 3's "ignores the arrow keys with a modifier" no longer lists Shift (it now shifts lyrics).                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `src/app/i18n/translations.spec.ts` (added rows)                                                 | The 7 keys.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

Before implementation: 132 of 1098 tests fail (`Not implemented` from the stubs, the missing block, buttons and translations); 966 pass. A trial implementation written from this spec, then removed, passed all 1098 tests, linted clean, built with no warning once `allowedCommonJsDependencies` was set, and was the build used for the browser checks in Decisions.

## Acceptance criteria

- [ ] `npm test` passes: 1098 tests, with no spec file edited.
- [ ] `npm run lint` passes. `HEAD` lints clean ("All files pass linting."), so any error or warning is new.
- [ ] `npm run build` passes with no warning at all (no budget warning, no CommonJS warning); `main` stays under 500 kB raw (about 388 kB expected). `score-page.scss` is unchanged.
- [ ] `npm run test:scaffold` passes. `npx prettier --check src` passes.
- [ ] `git status` shows only: `package.json`, `package-lock.json`, `angular.json`, `hyphen.d.ts`, `syllabify.ts`, `song-lyrics.ts`, `reveal.ts`, the three `lyrics-input` files, the three `entry-flags` files, `inline-lyrics.scss`, `score-page.ts`, `score-page.html`, `score-page.editing.scss`, `translations.ts`, the test files listed in the test plan (already written), this spec, and the status line in `README.md`.
- [ ] Manual, `npm start`, `http://localhost:4200/hu/song/mennybol-az-angyal`, desktop width: Edit, **Dalszöveg ▾**: the block opens under the buttons, textarea and both buttons on one line. Paste `Mennyből az angyal lejött hozzátok` and click **Szöveg ráhelyezése**: the first ten entries read `Menny -`, `ből`, `az`, `an -`, `gyal`, `le -`, `jött`, `hoz -`, `zá -`, `tok`, the rest have none, and the pill shows. Click **Adatok ▾**: the Lyrics block closes. Select entry 3, click ▶: entry 3 is empty and `az` moves to entry 4; press Shift+←: back as it was. Click **Szöveg törlése**: no lyrics left. Done, discard.
- [ ] Manual, `http://localhost:4200/en/song/ode-to-joy` (no locale, English list): Edit, Lyrics, paste `Joyful joyful we adore thee` and Apply: English splitting (`Joy -`, `ful`, …), not Hungarian.
- [ ] Manual, `mennybol-az-angyal` at 375 × 667 (device toolbar): Edit, open Lyrics: no horizontal page scroll. Select an entry: the panel opens and some score still shows between the header and the panel. Open Details instead, select entry 21, scroll it under the header, press Enter: the syllable field is fully visible below the header and above the panel. Hold Shift and press ← a few times in the field: each field stays visible.
