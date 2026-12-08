# Edit mode and entry selection

Status: done

Milestone 2, feature 3. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Behaviour reference: the old app's `src/pages/KalimbaPrintSong.vue` in `~/dev/song-library` (read-only), mainly `startEditing`, `selectEntry`, the `onKeydown` handler in `onMounted`, the `.editor-panel` header and `computeRows(…, { editing })`.

## Goal

The score page (`/:lang/song/:key`, milestone 1 feature 8) gets an **Edit** button. Edit turns the score into the editor, working on a **draft copy** of the song: the rows switch to the old editing layout (one bar per row), entries can be clicked to select them, and a bottom panel shows "Entry 3 / 40" with prev, next and Close. The arrow keys step through entries and Escape closes the panel. **Done** drops the draft and shows the read-only score again.

This feature lays the base that features 4–14 build on: a framework-light draft model (`SongDraft`) that holds the whole draft song and the selection, and an `EditorPanel` component that later features add sections to. The old 2,500-line component is split: the editor lives in `src/app/editor/`, and `ScorePage` only switches between showing the stored song and showing a draft.

## Decisions

- **Opens read-only; Edit and Done switch modes.** Agreed with the user. The old app opened straight into the editor (unless `?size=` was given) and had a "← Back" button. Here the page opens as the read-only score with an Edit button; Done returns to it. Edit mode is page state, not in the URL: a reload or navigating away and back opens the read-only score again.
- **The draft is the whole song document.** The old component kept the draft in thirteen separate refs (`editEntries`, `editTitle`, `editTime`, …) and rebuilt the song on save. `SongDraft` holds one `Song` signal instead, deep-copied from the loaded song with `structuredClone`. Later features change it only through `SongDraft.update(fn)`, where `fn` returns a new song (no mutation). Reason: one place to change, dirty tracking (feature 5) can compare whole documents, save writes `draft.song()` as is, and the old "edited field fallback" logic (`editTitle || currentSong.title`) disappears.
- **Selection belongs to the draft.** `SongDraft.selectedIndex` is `number | null` and is always a valid entry index or `null`. `update` clamps it (to the last entry, or `null` when no entries are left), which is what the old `deleteEntry` did; features 7 and 13 rely on it.
- **The selection is not kept across reloads.** The old app stored `selectedEntryIndex` in `sessionStorage`, which only made sense because it reopened in edit mode. Edit mode is not restored on reload, so neither is the selection.
- **Done in this feature just leaves edit mode.** Nothing can be changed yet, so there is nothing to lose. Feature 5 adds Save and the pill; feature 6 makes Done (and every other way out) ask before discarding unsaved changes.
- **Panel "next" stops at the last entry.** In the old app "next →" on the last entry appended a quarter rest; that is feature 7 ("next on the last entry appends one"). Here prev stops at the first entry and next at the last, exactly like the arrow keys.
- **Keyboard** (old `onKeydown`, minus later features), listened on `document` while the page is shown:
  - ArrowLeft / ArrowRight in edit mode with an entry selected: select the previous / next entry, stopping at the ends, and `preventDefault()`. Ignored when the event target is an `INPUT`, `TEXTAREA` or `SELECT` (the old app checked `INPUT`/`TEXTAREA`; `SELECT` is added because later features add selects), when Shift is held (Shift+arrows shift lyrics in feature 11), and when Alt, Ctrl or Meta is held (browser shortcuts such as Alt+Left = back; a small, deliberate departure).
  - Escape in edit mode with an entry selected: clear the selection (the panel closes). Otherwise Escape goes back to the list, as the read-only page already does and as the old editor did. Escape is handled whatever has focus, as in the old app. Feature 6 adds the unsaved-changes prompt to this path.
  - Enter (focus lyrics, feature 10), Space (audio, not ported) and Shift+arrows (feature 11) do nothing here.
- **Editing layout comes from the ported `computeRows`.** `src/app/print/layout.ts` (milestone 1, feature 6) already has the old `editing` option: one row per bar, ignoring row length, `breakAfterBar` and forced row starts. `scoreRows` gains an `editing` option that passes it through. As in the old app, everything else stays the same in edit mode: the time signature in row 0, bar lines, repeat signs, the final double bar, the first-page row classes and the first-page break (old `firstPageRows` did not depend on editing), the page size from `?size=`.
- **Each entry view carries its flat index.** `ScoreEntryView.index` is the entry's position in `song.entries`. The old template recomputed it as `rowStartIndices[rowIndex] + barIndex`; here the clicks, the selected class and later the insert/delete buttons (feature 7) read `view.index`.
- **The Edit button sits in `.title-controls`.** That is where the old page put its play button and, in edit mode, all its editor controls (Back, Save, …), so features 5 and 9 add theirs next to Done. In read-only mode `.title-controls` now holds exactly one `button.edit-button`, so the milestone 1 test "keeps the empty title controls" changes to "holds only the Edit button", and the DOM parity test removes that one button before comparing with the old goldens (the rest of the read-only DOM must still match exactly). The button is hidden in print (`@media print`).
- **Old CSS that edit mode needs is ported now**: `.title-container--editing` (sticky header), `.entry-wrapper.entry-editable` and `.entry-selected`, the edit-mode padding of `.song-container` (old inline `songContainerStyle`: `16px 48px 16px`, bottom `280px` while the panel is open; here as classes so the read-only DOM keeps no `style` attribute), and the panel rules `.editor-panel`, `.editor-panel-header`, `.editor-panel-nav`, `.editor-close-btn`. The Edit and Done buttons use the old `.preview-button` look (the old "← Back" button's class), under their own class names. Panel styles go in the panel's own stylesheet so `score-page.scss` stays under the 4 kB `anyComponentStyle` budget.
- **Interface text** (new keys; `en` follows the old labels, `hu` is new):

  | Key               | en      | hu          |
  | ----------------- | ------- | ----------- |
  | `editor.edit`     | Edit    | Szerkesztés |
  | `editor.done`     | Done    | Kész        |
  | `editor.entry`    | Entry   | Elem        |
  | `editor.previous` | ← prev  | ← előző     |
  | `editor.next`     | next →  | következő → |
  | `editor.close`    | × Close | × Bezárás   |

  The panel header is `` `${t('editor.entry')} ${index + 1} / ${count}` ``, e.g. "Entry 3 / 40", "Elem 3 / 40". "Elem" was picked for _entry_ because an entry can be a note, a chord or a rest; see the manual checks.

## Non-goals

- Changing anything in the draft: tine keyboard, time buttons (feature 4), flags (8), song details and the title input (9), lyrics input and Enter (10), lyrics tools and Shift+arrows (11), phrases and `.phrase-start` (12), octave buttons (13).
- Save, the "Unsaved changes" pill, validation, reset (feature 5); any unsaved-changes prompt (feature 6).
- The "+" insert controls, the "×" delete button and "Delete entry", and "next" appending on the last entry (feature 7).
- Print preview, the A4/A5 switch and pagination (milestone 5); audio, play button and playback classes (backlog).
- Any change to `src/app/print/layout.ts`, `src/app/music/`, `src/app/score/kalimba-entry/` or the read-only DOM apart from the Edit button.

## Behavior

### Read-only mode (default)

1. The page opens read-only, as in milestone 1. The only difference: `.title-container > .title-controls` contains exactly one element, `button.edit-button` (`type="button"`), text `editor.edit`. The rest of the DOM is unchanged, so the parity goldens still match with that button removed.
2. Clicking an entry in read-only mode does nothing; no entry wrapper has `entry-editable` or `entry-selected`. ArrowLeft/ArrowRight do nothing. Escape goes back to `/:lang` (unchanged).

### Entering and leaving edit mode

3. Clicking Edit creates a `SongDraft` from the loaded song and switches to edit mode. Nothing is selected and no panel is shown. Nothing is saved, and the store is not read again.
4. In edit mode:
   - `.title-container` also has class `title-container--editing`.
   - `.title-controls` holds exactly one `button.done-button` (`type="button"`), text `editor.done`, and no Edit button.
   - `.song-container` has class `song-container--editing`, plus `song-container--panel-open` while an entry is selected.
   - The score is drawn from `draft.song()` with `scoreRows(song, size, { editing: true })`: one `.row` per bar. Example: fixture one (`score fixture one`) at `?size=a5` is `[3,3,3,3,3,3,1,2,3]` read-only and `[3,3,3,3,3,3,3,3]` in edit mode (the A5 forced row start at entry 19 is ignored).
   - Every `.entry-wrapper` has class `entry-editable`.
5. Clicking Done drops the draft and returns to read-only mode: the read-only DOM is again exactly the milestone 1 DOM plus the Edit button (no `--editing` classes, no panel, no `entry-*` classes), at the current size.
6. Edit mode ends without asking when the route key changes (another song is loaded) or the page is left. A change of `?size=` keeps edit mode, the draft and the selection, and re-lays the rows at the new size.

### Selection and the panel

7. Clicking an entry's `.entry-wrapper` in edit mode selects that entry (by `view.index`). Clicking another entry moves the selection. Clicking the selected entry keeps it selected.
8. Exactly the selected entry's `.entry-wrapper` has class `entry-selected`.
9. While an entry is selected, `app-editor-panel` is shown as the last child of `.menu-container` (after the inner wrapper `div`), containing:
   ```
   div.editor-panel
     div.editor-panel-header
       span                    "<editor.entry> <selected + 1> / <entry count>"
       div.editor-panel-nav
         button.editor-prev-btn  "<editor.previous>"   (type="button")
         button.editor-next-btn  "<editor.next>"       (type="button")
       button.editor-close-btn   "<editor.close>"      (type="button")
   ```
   With no selection there is no `app-editor-panel` element at all.
10. Prev selects the previous entry, staying on 0 at the first. Next selects the next entry, staying on the last at the end (no entry is added). Close clears the selection.
11. Keys (listener on `document`, gone when the page is left):
    - ArrowLeft / ArrowRight: as prev / next, only in edit mode with a selection, only without Shift/Alt/Ctrl/Meta, and only when the target is not an `INPUT`, `TEXTAREA` or `SELECT`. When handled, `preventDefault()` is called; otherwise the event is left alone.
    - Escape: in edit mode with a selection, clears the selection and stays on the page in edit mode. Otherwise navigates to `/:lang`.
    - Other keys do nothing.

### `SongDraft`

12. `new SongDraft(original)` deep-copies `original`; changing the draft never changes `original` or the object the store returned. `draft.original` is the song it was created from (not copied, not changed).
13. `song()` is the current draft; `entryCount()` its number of entries; `selectedIndex()` the selection (`null` at start); `selectedEntry()` the selected entry or `undefined`.
14. `select(i)` selects `i` when `0 <= i < entryCount()` and `i` is an integer; otherwise it changes nothing.
15. `selectPrevious()` / `selectNext()` move the selection by one, stopping at the first / last entry; with no selection they do nothing.
16. `clearSelection()` sets the selection to `null`.
17. `update(fn)` sets the draft to `fn(song())`. `fn` must return a new object (the draft is never mutated in place). Afterwards, a selection beyond the last entry becomes the last entry, or `null` when there are no entries; a valid selection is kept.

### `scoreRows`

18. `scoreRows(song, size, options?)`, `options = { editing?: boolean }`, default `false`. Read-only output is unchanged. With `editing: true` the rows come from `computeRows(song, { size, editing: true })`; the first-page, page-break, time, repeat and bar-line flags are computed exactly as for read-only rows.
19. Every `ScoreEntryView` has `index`: its flat position in `song.entries` (0, 1, 2, … across rows), in both modes.

## Design

### Files

| File                                                      | State        | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/editor/song-draft.ts`                            | stub now     | `SongDraft` (below). Plain class using `signal`/`computed` from `@angular/core`; no DI, so it is tested without TestBed.                                                                                                                                                                                                                                                                                                                                        |
| `src/app/editor/editor-panel/editor-panel.{ts,html,scss}` | new          | `EditorPanel`, selector `app-editor-panel`, `draft = input.required<SongDraft>()`, injects `I18n`. Template per Behavior 9. Styles: the old `.editor-panel`, `.editor-panel-header`, `.editor-panel-nav` (with its `button` rule) and `.editor-close-btn` rules, copied. Later features add their sections (tine keyboard, time buttons, flags, delete) inside `.editor-panel` after the header, each preferably as its own component taking the draft.         |
| `src/app/score/score-view.ts`                             | stub now     | `ScoreEntryView.index`; `scoreRows(song, size, options: { editing?: boolean } = {})` passes `editing` to `computeRows` and fills `index` from the running flat index it already keeps.                                                                                                                                                                                                                                                                          |
| `src/app/score/score-page/score-page.ts`                  | change       | Edit mode, below.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `src/app/score/score-page/score-page.html`                | change       | Edit/Done button, classes, entry click, panel.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `src/app/score/score-page/score-page.scss`                | change       | `.title-container--editing` (old rule), `.song-container--editing { padding: 16px 48px 16px; box-sizing: border-box; }`, `.song-container--panel-open { padding-bottom: 280px; }`, `.entry-wrapper.entry-editable` (cursor + hover outline) and `.entry-selected` (old rules, nested as in the old file), `.edit-button, .done-button` with the old `.preview-button` + `.preview-button` radius rules, and `@media print { .edit-button { display: none; } }`. |
| `src/app/i18n/translations.ts`                            | change       | The six keys above, in both languages.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/app/score/score-page/score-page.spec.ts`             | test changed | "keeps the empty title controls" → "holds only the Edit button".                                                                                                                                                                                                                                                                                                                                                                                                |
| `src/app/score/score-page/score-page.parity.spec.ts`      | test changed | Removes the one `.title-controls > button.edit-button` from the DOM before serializing (the serializer itself is unchanged).                                                                                                                                                                                                                                                                                                                                    |

### `SongDraft`

```ts
export class SongDraft {
  readonly original: Song;
  readonly song: Signal<Song>;
  readonly entryCount: Signal<number>;
  readonly selectedIndex: Signal<number | null>;
  readonly selectedEntry: Signal<Entry | undefined>;

  constructor(original: Song);
  select(index: number): void;
  selectPrevious(): void;
  selectNext(): void;
  clearSelection(): void;
  update(change: (song: Song) => Song): void;
}
```

Private `WritableSignal`s back `song` and `selectedIndex`; the public ones are `asReadonly()` / `computed`. Later features add pure helpers (`(song, …) => Song`) next to it in `src/app/editor/` and call `draft.update(s => helper(s, …))`; dirty tracking (feature 5) can compare `draft.song()` with the saved version.

### `ScorePage`

- `protected readonly draft = linkedSignal<Song | undefined, SongDraft | null>({ source: this.song, computation: () => null })`: a new loaded song (key change) resets it to `null`; a size change does not, since `song` does not change.
- `protected readonly editing = computed(() => this.draft() !== null)`.
- `protected readonly shown = computed(() => this.draft()?.song() ?? this.song())`; `rows`, `time` and `verseGroups` read `shown()` and `rows` passes `{ editing: this.editing() }`.
- `startEditing()`: `this.draft.set(new SongDraft(song))` for the loaded song. `done()`: `this.draft.set(null)`.
- `selectEntry(index)`: `this.draft()?.select(index)` (no-op read-only).
- Host listener: replace `'(document:keydown.escape)': 'backToList()'` with `'(document:keydown)': 'onKeydown($event)'`, implementing Behavior 11.
- Template: the `h1` keeps reading `song.title` from the `@if (song(); as song)` block (title editing is feature 9, which switches it to the draft). Each `.entry-wrapper` gets `[class.entry-editable]="editing()"`, `[class.entry-selected]="draft()?.selectedIndex() === view.index"` and `(click)="selectEntry(view.index)"`. The panel: `@if (draft(); as d) { @if (d.selectedIndex() !== null) { <app-editor-panel [draft]="d" /> } }` after the inner `div` of `.menu-container`.
- No new element may appear in the read-only DOM besides the Edit button; no `style` attributes are added.

## Test plan

| File                                                        | Covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/editor/song-draft.spec.ts` (new)                   | Behavior 12–17: deep copy and independence from the original, initial state, `select` bounds and non-integers, prev/next stopping at the ends and doing nothing without a selection, `clearSelection`, `update` replacing the song, keeping a valid selection and clamping or clearing an invalid one, `entryCount`/`selectedEntry` following updates.                                                                                                                                                                              |
| `src/app/score/score-view.spec.ts` (added cases)            | Behavior 18–19: `index` in both modes; editing rows are one bar per row for fixture one at A5 and for `mennybol-az-angyal` at A5 (read-only `[3,2,3,2,3,3,3,2,3,2,3,3]`, editing `[5,5,3,3,5,5,3,3]`); flags in editing rows; read-only output unchanged with `{}` and `{ editing: false }`.                                                                                                                                                                                                                                        |
| `src/app/score/score-page/score-page.editing.spec.ts` (new) | Behavior 1–11 through the router harness with the score fixtures: Edit button text in both languages; read-only clicks and arrows do nothing; Edit switches classes, layout and buttons; selection by click; panel content and text in both languages; prev/next/Close; arrow keys (ends, Shift/Alt/Ctrl/Meta and input targets ignored, `preventDefault`); Escape closing the panel vs. leaving; Done restoring the read-only DOM; size change keeping and key change ending edit mode; the store not being read again or written. |
| `src/app/i18n/translations.spec.ts` (added rows)            | The six new texts.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `score-page.spec.ts`, `score-page.parity.spec.ts` (changed) | Read-only DOM unchanged apart from the Edit button.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Acceptance criteria

- [ ] `npm test` passes: all new and changed tests above, and every existing test.
- [ ] `npm run lint` passes with no warnings (same per-rule result as `HEAD`: zero).
- [ ] `npm run build` passes without a style budget warning (`anyComponentStyle` 4 kB) and with no new warning compared to `HEAD`.
- [ ] `npx prettier --check src` passes (the docs are not prettier-clean at `HEAD` either).
- [ ] Manual, `npm start`, desktop width, `http://localhost:4200/hu/song/en-elmentem-a-vasarba-felpenzzel` (its A4 rows are `[4,4,4,4,…]` read-only and `[4,4,2,2,…]` in edit mode, so the switch to one bar per row is visible): the read-only score looks as before apart from the Edit button under the title; Edit makes the header sticky and lays out one bar per row; clicking an entry outlines it in blue and opens the bottom panel "Entry n / N"; prev/next, ←/→, Close and Escape behave as above; the panel does not hide the last row (bottom padding); Done shows the read-only score again.
- [ ] Manual, `http://localhost:4200/hu/song/mennybol-az-angyal?size=a5` at phone width (375 px): the Hungarian labels (Szerkesztés, Kész, Elem, ← előző, következő →, × Bezárás) fit in the panel, and Edit turns the A5 rows `[3,2,3,2,…]` into one bar per row `[5,5,3,3,…]` (rows of 5 may wrap inside the row at this width, as in the old editor).
- [ ] Manual, print preview from the browser on the read-only score: the Edit button is not printed.
