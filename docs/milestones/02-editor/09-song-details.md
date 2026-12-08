# Song details

Status: done

Milestone 2, feature 9. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [03-edit-mode-and-entry-selection.md](03-edit-mode-and-entry-selection.md) (`SongDraft`, Edit/Done, the sticky edit-mode header), [05-save-and-reset.md](05-save-and-reset.md) (`dirty`, `saved()`, Save, `SaveControls`), [06-unsaved-changes-guard.md](06-unsaved-changes-guard.md) (Done asks when dirty) and [08-bars-repeats-row-breaks-and-sections.md](08-bars-repeats-row-breaks-and-sections.md) (keys removed rather than set to `undefined`, `.forced-row-starts`, the 50vh panel cap). Behaviour reference: the old app's `src/pages/KalimbaPrintSong.vue` in `~/dev/song-library` (read-only): the `h1` with `.edit-title-input`, the `.edit-meta-row` and `.edit-tags-row` in the editor header, `tagChips`, `toggleTag`, `toggleOrigin`, `toggleLocale`, `saveSong`, their styles; and `src/music/tags.js`, `origins.js`, `locales.js`.

## Goal

In edit mode the header edits the song-level fields: the title (a text field in place of the `h1` text, as in the old app), and behind a **Details** toggle the time signature, row length, BPM, "Break after bar", Published, Parked, tags, origin and locale. Every change goes through the draft, so the pill, Save, the leave guard and Reset work for them with no further code. The time signature redraws the edit-mode rows at once. Saving a song with Published unticked lists it under Drafts.

## Decisions

- **The details are behind a toggle, closed on every Edit.** The old header held all of these fields plus 21 chips at all times. In this app the header is sticky and already holds the title, Done, Save, the pill, Reset, validation messages and the forced-row-start list; at 375 px the content width is only 279 px (the edit-mode container keeps its 48 px side padding), so the chips alone would take about ten lines. A **Details ▾ / ▴** button after Done opens an `app-song-details` block right under the controls. Reason: the score stays visible by default, and the cost is one click. The title stays always visible, as in the old app, because it costs one line and is the field people check most. The open state is page state (not saved, not in the URL) and is closed again by every Edit.
- **The open block is capped at 30vh, or 20vh while the entry panel is open, and scrolls on its own** (`max-height: 30vh; overflow-y: auto; overscroll-behavior: contain` in `song-details.scss`; `.song-container--panel-open app-song-details { max-height: 20vh; }` in `score-page.editing.scss`). At 375 × 667 the header without the block is about 129 px tall (it ends at 145 px), so with the 200 px block it ends at about 353 px, just over half the screen, and the score below it is still visible. With the entry panel (50vh, from 333 px) also open the block drops to 133 px, the header ends at about 286 px and about 47 px of score (the top of the first row) is left; that is accepted, since both are opened on purpose and closing Details gives about 189 px back. The caps are a fixed share of the viewport for the same reason as the panel's 50vh (feature 8): no measuring, no `ResizeObserver`. Features 11 and 12 add capped blocks to the same sticky header, so their specs must set a height budget with the entry panel open, checked in a browser.
- **Features 11 and 12 follow the same pattern** for the lyrics and phrase area: their own toggle button in `.title-controls` (after Details) and their own capped block after `app-song-details`, so the header never shows both large blocks unasked. Their specs decide the details; this is the recommended shape, recorded here so the header stays predictable.
- **`.title-controls` wraps in edit mode** (`flex-wrap: wrap; justify-content: center`), set in `score-page.editing.scss`. With a third button, Done + Details + Save + pill no longer fit one line at 375 px; the read-only header (only Edit) is unchanged.
- **Title: stored as typed**, no trimming, an empty string included, so the validator's `title` rule blocks saving an empty title with its usual message. The input is the only child of the `h1` in edit mode; the subtitle is not shown there (as in the old app). The read-only `h1` and its DOM are unchanged.
- **Time, row length and BPM: only valid values reach the draft.** A value that is not valid leaves the draft as it was and marks the field (`.song-details-input--invalid`, `aria-invalid="true"`) until the next valid value. Reasons: an invalid time (`3/`, ``, `0/4`) would redraw the whole song as one row on every keystroke (`findBarEnds` gets `NaN`), and a `rowLength` of 0 makes `splitOversized` loop forever in read-only mode and in the milestone 5 preview. Valid:
  - time: `N/N` with both numbers above zero, surrounding spaces trimmed (the validator's `^\d+\/\d+$`, minus zeros);
  - row length: blank (removes `rowLength`) or a positive integer;
  - BPM: blank (removes `bpm`) or a positive finite number (fractions allowed, as the validator's `positiveNumber`).
    For a number field whose `validity.badInput` is true (a browser holds text such as `1e` as `value === ''`), the value counts as invalid, not as blank. Save stores the last valid value; the marked field tells the user it was not taken.
- **Row length and "Break after bar" do not change the edit-mode rows.** Edit mode keeps one bar per row (feature 3), exactly as the old editor, which also passed `editing: true` to `computeRows`. Their effect shows in the read-only score after Save and Done (as the README's Done-when says), and live in the milestone 5 print preview; the tests pin both.
- **Defaulted booleans keep the saved form.** `breakAfterBar` defaults to `true`, `parked` to `false`. A non-default value is written. A default value is written only if the last saved version (`draft.saved()`) has that same value written; otherwise the key is left out. So turning a box off and on always gives back the saved document and clears the pill, whether the song had `breakAfterBar: true` (Mennyből az angyal) or no key (most songs). The old app always wrote `breakAfterBar` and wrote `parked` only when true; neither form changes rendering.
- **Published is always written** (`published` is required by the validator).
- **Tags, origin and locale are chips, as in the old app**, now real `<button type="button">`s with `aria-pressed`. Tags toggle on and off (appended at the end, so the saved order is the click order after the existing tags); an emptied list is left out. Origin and locale are single-choice: picking another replaces, picking the active one removes the key.
- **Chips match ignoring case, and values the lists do not know get their own chip.** The chips are the old lists in order, then any value found in the original, the saved or the draft song that the list does not hold (ignoring case), in order of first appearance. A tag `easy` lights the `Easy` chip, and clicking it removes every case variant. An own tag (`My tag`) or origin (`Japanese`) keeps its chip after it is unticked, so it can be ticked again before leaving. The old app listed extra tags only, compared case-sensitively (an `easy` tag could not be removed), and hid unknown origins.
- **Chip texts are the stored values, untranslated.** Tags and origins are data written into the published JSON in English; locales are codes. Only the labels around them are translated.
- **The lists move to `src/app/music/song-choices.ts`** as `TAGS`, `ORIGINS`, `LOCALES` (one file for three short constant lists). Milestone 4's admin table will use them too.
- **`locale` does not move the song between the `/hu` and `/en` lists.** The list language comes from the song's source (`StoredSong.lang`), as in milestone 1. Locale is what the lyrics syllabifier will use (feature 11, old `lyricsLangFor`).
- **The song list needs no change.** It already groups by `song.published` of what the store returns, and after a save the store returns the local edit. Unsaved changes never reach it (they are dropped on a confirmed Done).
- **Not here:** `debugPrint` ("Debug print") is in the milestone 5 backlog; `subtitle`, `artist`, `isChristmas`, `verses` and `bookletExclude` had no control in the old editor either; Octave −/+ is feature 13.
- **Styles stay within budget.** `score-page.scss` (nearly full) is not touched. The title input, the details button and the wrapping go in `score-page.editing.scss` (about 2.1 kB after). Everything else is in the new `song-details.scss` (about 1.3 kB).
- **TypeScript lib is ES2022**: no `toSpliced`, `toSorted` or `with`.

## Non-goals

- "Debug print" (milestone 5 backlog), print preview, Octave −/+ (feature 13), lyrics and phrases in the header (features 11, 12).
- Editing `subtitle`, `artist`, `isChristmas`, `verses`, `bookletExclude`, the song key or its language.
- Showing row length or "Break after bar" in the edit-mode rows.
- Translating tag, origin or locale values; adding new free-text tags or origins (the old editor could not either; the admin table may, in milestone 4).
- Any change to `computeRows`, `scoreRows`, `SongDraft`, `SaveControls`, the validator, the store, the song list, the guard, `score-page.scss` or the read-only DOM.

## Behavior

Edit mode only, unless stated.

1. **Controls.** `.title-controls` children are `button.done-button`, `button.details-button` (`type="button"`), `app-save-controls`. The details button's text is `editor.details`, a space, then `▾` when closed or `▴` when open (`Details ▾`); `aria-expanded` is `"false"` / `"true"`. Read-only mode has no details button.
2. **Toggle.** Clicking the button opens or closes the block. Open, `.title-container` children are `h1`, `div.title-controls`, `app-song-details`, then `div.forced-row-starts` when it exists. Each Edit starts closed. Opening or closing never changes the draft.
3. **Title.** In edit mode the `h1`'s only child is `input.edit-title-input` (`type="text"`, `aria-label` = `editor.title`, value = draft title). Each `input` event sets the draft's `title` to the field value as typed. Done shows the read-only `h1` again (title and subtitle as before).
4. **Block layout.** `app-song-details` computes `display: block`, `max-height: 30vh` (`20vh` while the entry panel is open, back to `30vh` when it closes), `overflow-y: auto`. Its children, in order: `div.song-details-fields`, `div.song-details-flags`, three `div.song-details-chips` with `data-group` `tags`, `origin`, `locale`.
5. **Fields row.** Three `label.song-details-field`, each a `span` with the label then the input:
   - `editor.time-signature`, `input.song-details-time` (`type="text"`, placeholder `4/4`), value = `time`;
   - `editor.row-length`, `input.song-details-row-length` (`type="number"`, `min="1"`, `step="1"`), value = `rowLength` or `''`;
   - `editor.bpm`, `input.song-details-bpm` (`type="number"`, `min="1"`, placeholder `75`), value = `bpm` or `''`.
6. **Field input.** On each `input` event the field's value goes through `setTime` / `setRowLength` / `setBpm`. A result replaces the draft song (`draft.update(() => next)`) and clears the field's invalid mark. `null`, or a number field with `validity.badInput`, leaves the draft unchanged and marks the field: class `song-details-input--invalid` and `aria-invalid="true"`; a valid field has neither (no `aria-invalid` attribute).
7. **Time redraws at once.** The edit-mode rows and the `.time` signature follow the draft time (fixture two at `2/4`: rows `[2, 1, 2, 1]`, `.time` shows `2` over `4`).
8. **Flags row.** Three `label.song-details-flag`, each an `input[type=checkbox]` followed by its text, with `data-field` `breakAfterBar` (`editor.break-after-bar`), `published` (`editor.published`), `parked` (`editor.parked`). Checked: `breakAfterBar !== false`, `published`, `!!parked`. A `change` sets the field with `setDefaultedFlag(song, field, checked, draft.saved())` for `breakAfterBar` and `parked`, and `setPublished` for `published`.
9. **Chip groups.** Each `div.song-details-chips` holds `span.song-details-label` (`editor.tags`, `editor.origin`, `editor.locale`), then one `button.tag-chip` (`type="button"`) per chip with the value as text. Origin chips also have `tag-chip--origin`, locale chips `tag-chip--locale`. An active chip has `tag-chip--active` and `aria-pressed="true"`, others `aria-pressed="false"`. The exact class attribute is, in order, `tag-chip`, the group class, then `tag-chip--active` (`tag-chip tag-chip--origin tag-chip--active`).
10. **Chip lists.** `chipList(TAGS, all tags of original, saved and draft)`, `chipList(ORIGINS, [original.origin, saved.origin, draft.origin])`, `chipList(LOCALES, …)` likewise. Active: `hasTag(song, chip)`, `hasChoice(song, 'origin' | 'locale', chip)`.
11. **Chip clicks.** A tag chip applies `toggleTag`; an origin or locale chip applies `toggleChoice`.
12. **Dirty.** Every change above marks the draft dirty through `SongDraft.dirty`; undoing it (typing the old title back, ticking a box back, picking the old origin) makes it clean.
13. **Saving.** Save stores exactly the edited fields; unset fields are absent from the saved document (never `undefined`). After Save, Done, and opening the song again, the read-only `h1`, the list and all the fields show the saved values.
14. **Song list.** After a saved change of Published, `/:lang` lists the song under Drafts (`a.song.song-unpublished`) when unticked, or among the published songs when ticked. A dropped change (Done, confirmed) leaves the list unchanged.
15. **Keys.** Unchanged. The arrow keys are already ignored in `INPUT` elements (title, fields, checkboxes); on a focused chip they step entries as anywhere else. Escape behaves as before.
16. **Labels** (new translation keys):

| Key                      | en                | hu                   |
| ------------------------ | ----------------- | -------------------- |
| `editor.title`           | `Title`           | `Cím`                |
| `editor.details`         | `Details`         | `Adatok`             |
| `editor.time-signature`  | `Time:`           | `Ütemmutató:`        |
| `editor.row-length`      | `Row length:`     | `Sorhossz:`          |
| `editor.bpm`             | `BPM:`            | `Tempó (BPM):`       |
| `editor.break-after-bar` | `Break after bar` | `Sortörés ütemvégen` |
| `editor.published`       | `Published`       | `Közzétéve`          |
| `editor.parked`          | `Parked`          | `Félretéve`          |
| `editor.tags`            | `Tags:`           | `Címkék:`            |
| `editor.origin`          | `Origin:`         | `Eredet:`            |
| `editor.locale`          | `Language:`       | `Nyelv:`             |

The en texts are the old labels. `editor.time` (the note-duration label, hu `Hossz:`) stays as it is; `editor.time-signature` is a new key because Hungarian needs a different word.

## Design

### Files

| File                                                                                                                           | State                | Content                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------ | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/editor/song-edits.ts`                                                                                                 | stubs now, implement | The pure edits below. Remove the stub comment and the `eslint-disable` line.                                                                                                     |
| `src/app/music/song-choices.ts`                                                                                                | new                  | `TAGS`, `ORIGINS`, `LOCALES` as `readonly string[]`, copied in order from the old `tags.js`, `origins.js`, `locales.js`.                                                         |
| `src/app/editor/song-details/song-details.{ts,html,scss}`                                                                      | new                  | `SongDetails` (`app-song-details`).                                                                                                                                              |
| `src/app/score/score-page/score-page.ts`                                                                                       | change               | Import `SongDetails` and `setTitle`. `detailsOpen = signal(false)`, set to `false` in `startEditing`. `toggleDetails()`, `setTitle(event)`. A header comment line for feature 9. |
| `src/app/score/score-page/score-page.html`                                                                                     | change               | The edit-mode `h1`, the details button, `app-song-details`.                                                                                                                      |
| `src/app/score/score-page/score-page.editing.scss`                                                                             | change               | Wrapping controls, the stretched edit-mode `h1`, `.edit-title-input`, `.details-button`, the 20vh cap of `app-song-details` while the panel is open.                             |
| `src/app/i18n/translations.ts`                                                                                                 | change               | The 11 keys in both languages.                                                                                                                                                   |
| `score-page.scss`, `song-draft.ts`, `save-controls/*`, `song-list/*`, `src/app/music/store/**`, `validate-song.ts`, `print/**` | unchanged            |                                                                                                                                                                                  |

### Pure edits (`song-edits.ts`)

```ts
export type DefaultedFlag = 'breakAfterBar' | 'parked';
export type ChoiceField = 'origin' | 'locale';
export function setTitle(song: Song, title: string): Song;
export function isTimeSignature(value: string): boolean;
export function setTime(song: Song, value: string): Song | null;
export function setRowLength(song: Song, value: string): Song | null;
export function setBpm(song: Song, value: string): Song | null;
export function setPublished(song: Song, value: boolean): Song;
export function setDefaultedFlag(
  song: Song,
  field: DefaultedFlag,
  value: boolean,
  saved: Song,
): Song;
export function hasTag(song: Song, tag: string): boolean;
export function toggleTag(song: Song, tag: string): Song;
export function hasChoice(song: Song, field: ChoiceField, value: string): boolean;
export function toggleChoice(song: Song, field: ChoiceField, value: string): Song;
export function chipList(
  known: readonly string[],
  extras: readonly (string | undefined)[],
): string[];
```

- Every edit returns a new object and never mutates its input (tests deep-freeze); untouched fields are kept, including the same `entries` array. A key is removed by leaving it out of a copy (a small `omit` helper filtering `Object.entries`), never by setting `undefined`. `toggleTag` always makes a new array.
- `isTimeSignature`: `/^(\d+)\/(\d+)$/` on the trimmed value, both numbers `> 0`. `setTime` stores the trimmed value.
- `setRowLength`: trimmed `''` removes; `/^\d+$/` and `> 0` sets `Number(text)`; else `null` (`'0'`, `'-2'`, `'2.5'`, `'1e'`, `'NaN'`, `'Infinity'`).
- `setBpm`: trimmed `''` removes; `Number(text)` finite and `> 0` sets; else `null`.
- `setDefaultedFlag`: defaults `{ breakAfterBar: true, parked: false }`. If `value !== default` or `saved[field] === value`, set `field: value`; otherwise remove the key.
- Case-insensitive comparison is `a.toLowerCase() === b.toLowerCase()`. `toggleTag` removes every case-insensitive match if any, else appends `tag` as given; an empty result removes `tags`. `toggleChoice` removes `field` on a case-insensitive match, else sets it to `value`.
- `chipList`: a copy of `known`, then each extra that is a non-blank string and not already in the result (case-insensitive), in order.

### `SongDetails`

```ts
@Component({ selector: 'app-song-details', templateUrl, styleUrl })
export class SongDetails {
  readonly draft = input.required<SongDraft>();
  // I18n; song = computed(() => draft().song());
  // invalid = signal({ time: false, rowLength: false, bpm: false });
  // tagChips / originChips / localeChips = computed chipList(...) over [original, saved(), song()];
  // onText(field, event), setPublished(event), setFlag(field, event), toggleTag(tag), toggleChoice(field, value)
}
```

- `onText` reads `event.target as HTMLInputElement`; `validity.badInput` → treat as `null`. A non-null result is passed as `draft().update(() => next)`.
- Bind values with `[value]` and `[checked]` (as feature 8): Angular rewrites the DOM only when the bound value changes, so an invalid text the user typed stays in the field while the draft keeps the last valid value.
- `[attr.aria-invalid]="invalid().time ? 'true' : null"` (`null` removes the attribute).
- Use `interface`s for object shapes (`consistent-type-definitions` lint rule).
- `song-details.scss`: `:host { display: block; max-height: 30vh; overflow-y: auto; overscroll-behavior: contain; width: 100%; max-width: 600px; margin-top: 8px; }`. The three row types are centred wrapping flex rows (`gap: 6px 12px`, chips `gap: 6px`, `margin-top: 6px`). Labels `font-size: 14px; white-space: nowrap`. Inputs `font: inherit; border: 1px solid #ccc; border-radius: 4px; padding: 3px 6px`, width about 5em (number fields 4em). `.song-details-input--invalid { border-color: #dc3545; outline-color: #dc3545; }`. `.song-details-label` 13px, 600. `.tag-chip` and its variants: the old rules (`font-size: 12px; padding: 2px 10px; border-radius: 12px; border: 1px solid #ccc; background: #f5f5f5; color: #666; cursor: pointer; user-select: none`, active `#007bff`, origin active `#6f42c1`, locale active `#28a745`, white text), plus `font: inherit` before `font-size` as a button reset.

### Score page

`score-page.html`, in `.title-container`:

```html
@if (draft(); as d) {
<h1>
  <input
    type="text"
    class="edit-title-input"
    [value]="d.song().title"
    [attr.aria-label]="i18n.t('editor.title')"
    (input)="setTitle($event)"
  />
</h1>
} @else {
<!-- the existing read-only h1, unchanged, with its two comments -->
}
<div class="title-controls">
  @if (draft(); as d) {
  <button type="button" class="done-button" …>…</button>
  <button
    type="button"
    class="details-button"
    [attr.aria-expanded]="detailsOpen()"
    (click)="toggleDetails()"
  >
    {{ i18n.t('editor.details') }} {{ detailsOpen() ? '▴' : '▾' }}
  </button>
  <app-save-controls … />
  } @else { … }
</div>
@if (draft(); as d) { @if (detailsOpen()) { <app-song-details [draft]="d" /> } }
<!-- then the existing .forced-row-starts block -->
```

`score-page.ts`: `setTitle(event)` does `this.draft()?.update((song) => setTitle(song, value))`.

`score-page.editing.scss`, added:

```scss
.song-container--panel-open app-song-details {
  max-height: 20vh;
}
.title-container--editing .title-controls {
  flex-wrap: wrap;
  justify-content: center;
}
// Stretched, so the field is sized by the header: a fixed width would widen the page on a phone.
.title-container--editing h1 {
  align-self: stretch;
  text-align: center;
}
.edit-title-input {
  font: inherit;
  text-align: center;
  width: 100%;
  max-width: 300px;
  box-sizing: border-box;
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 4px 8px;
}
// The Done button's look.
.details-button {
  padding: 6px 14px;
  font-size: 13px;
  border: 1px solid #b0c4de;
  border-radius: 6px;
  background: #e8f0fe;
  cursor: pointer;
  white-space: nowrap;
}
```

## Test plan

| File                                                            | Covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/editor/song-edits.spec.ts` (new)                       | Every pure edit: title as typed; valid and invalid time signatures and trimming; row length and BPM (set, blank removes, invalid `null`); Published; defaulted flags in all four saved-form cases; tags (case-insensitive match and removal, append order, emptied list left out, new array); origin and locale (set, replace, remove, case); `chipList` (known order, extras once, case, blanks, input untouched). Inputs deep-frozen.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/app/score/score-page/score-page.details.spec.ts` (new)     | Behavior 1–14 through the router harness with a fake source whose saves replace the stored song, the score fixtures and a details fixture (fixture two with `bpm`, `breakAfterBar: true`, `parked: false`, tags `['Folk', 'easy', 'My tag']`, origin `Japanese`, locale `hu`): the button, toggle, order, closed on Edit, not dirty; read-only header unchanged; title field in en and hu; wrapping; the 30vh cap and the 20vh cap while the entry panel is open (added in the fix round); the block's DOM, labels in en and hu, values, defaults, chip lists and classes; title dirty/clean, save, page and list; empty title blocked by the validator; time redraws rows (expectations cross-checked with `computeRows`) and `.time`, invalid times ignored and marked, last valid time saved; row length (edit rows unchanged, saved, read-only rows after Done; blank; invalid); BPM; Break after bar (saved, read-only rows packed by entry; off-and-on clean in both saved forms); Published moving the song between the list groups both ways, dropped change; Parked both forms; tags, origin, locale clicks and saved values; one test saving every field and reading them back. |
| `src/app/i18n/translations.spec.ts` (changed)                   | The 11 keys. The milestone 1 "no Parked texts" guard now exempts `editor.parked` only.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `src/app/score/score-page/score-page.editing.spec.ts` (changed) | `.title-controls` children now include `button.details-button`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

Before implementation: 110 of 902 tests fail (`Not implemented` from the stubs, missing `button.details-button`, `app-song-details`, the title input and the translation keys, the controls not wrapping); 792 pass. A trial implementation written from this spec, then removed, passed all 902, with lint clean, `npm run build` free of budget warnings, `test:scaffold` and `prettier --check src` passing.

## Acceptance criteria

- [ ] `npm test` passes: 903 tests, with no spec file edited other than the 20vh-cap test added to `score-page.details.spec.ts` in the fix round.
- [ ] `npm run lint` passes. `HEAD` lints clean, and the stubs' unused parameters are covered by their `eslint-disable` line, which goes with the stubs.
- [ ] `npm run build` passes with no `anyComponentStyle` warning and no new warning compared to `HEAD`; `score-page.scss` is unchanged.
- [ ] `npm run test:scaffold` and `npx prettier --check src` pass.
- [ ] `git status` shows only: `song-edits.ts`, `song-choices.ts`, the three `song-details` files, `score-page.ts`, `score-page.html`, `score-page.editing.scss`, `translations.ts`, the test files in the test plan (already written), this spec, and the status line in `README.md`.
- [ ] Manual, `npm start`, desktop width, `http://localhost:4200/en/song/twinkle-twinkle-little-star` (tags Children, Easy; origin English; locale en; bpm 90; published): Edit. The title is a text field; "Details ▾" is after Done. Open it: Time 4/4, Row length empty, BPM 90, Break after bar and Published ticked, Parked not; Children and Easy blue, English purple, en green. Type `3/4` in Time: the rows change at once and the time signature shows 3 over 4; the pill appears. Type `3/` : the field turns red and the rows stay. Type `4/4`: the pill goes. Untick Published, change the title to `Twinkle test`, Save, Done: the heading reads "Twinkle test". Go to `/en`: it is under "In Progress", marked Edited. Open it, Edit, Reset to original, confirm: it is back among the published songs as "Twinkle, Twinkle, Little Star".
- [ ] Manual, `http://localhost:4200/hu/song/mennybol-az-angyal` (written `breakAfterBar: true`), Szerkesztés, Adatok: untick and tick "Sortörés ütemvégen": no pill. Set Sorhossz to `6`, Mentés, Kész: the read-only rows go from 5 5 3 3 5 5 3 3 entries to 5 5 6 5 5 6 (checked with `computeRows`). Reset to original afterwards.
- [ ] Manual, 375 × 667 (device toolbar), `http://localhost:4200/hu/song/tavaszi-szel-vizet-araszt` (it has a forced-row-start list too), Szerkesztés: the header shows the title field, then Kész, "Adatok ▾", Mentés wrapped onto as few lines as fit, then "Új sorok (A5): 32"; the first score row is visible below it. Open Adatok: the block is at most about a third of the screen tall, scrolls on its own to the Nyelv chips, and the score is still visible below the header. No horizontal page scroll. Close it with "Adatok ▴": the header is as short as before. Select an entry with Adatok open: the panel and the header leave part of the score visible, and closing Adatok gives more back.
