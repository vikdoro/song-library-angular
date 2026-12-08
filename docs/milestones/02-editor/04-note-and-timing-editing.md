# Note and timing editing

Status: done

Milestone 2, feature 4. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [03-edit-mode-and-entry-selection.md](03-edit-mode-and-entry-selection.md). Behaviour reference: the old app's `src/pages/KalimbaPrintSong.vue` in `~/dev/song-library` (read-only): the "Tine keyboard" and "Time buttons" blocks of the editor panel template, `timeOptions`, `restTimeMap`, `noteTimeMap`, `isEditNoteActive`, `getEditTime`, `setEditTime`, `toggleEditNote`, `getDisplayNote`, `NOTE_COLORS`/`getNoteColor`, and the `.editor-tines`, `.editor-tine*`, `.editor-row`, `.editor-label`, `.editor-time-btn*` styles.

## Goal

The editor panel gets the old **tine keyboard** (17 tines in kalimba order) and the **time buttons** (13 durations). Clicking a tine adds that note to the selected entry or removes it, so an entry becomes a single note, a chord, or (when its last note is removed) a rest of the matching length. Clicking a time button sets the duration of every note in the entry. Every change goes through `SongDraft.update`, so the score redraws at once.

The editing logic is a set of pure functions in `src/app/editor/entry-edits.ts`; the UI is a new `NoteEditor` component that the panel shows under its header. The panel's header is also fixed so its Hungarian labels no longer wrap at phone width.

## Decisions

- **Port the old rules exactly** ("port, don't redesign"), including their quirks:
  - The entry's **current time** is the time of its first note, or `fourth` when it has no notes (old `getEditTime`).
  - **Adding** a tine keeps the entry's non-rest notes in their order, drops any rest, and appends `{ note, time }`, where `time` is the current time turned into its note form when it is a rest time (`halfRest → half`, `dottedHalfRest → dottedHalf`, `fourthRest → fourth`, `dottedFourthRest → dottedFourth`, `eighthRest → eighth`), else the current time unchanged.
  - **Removing** a tine drops every note with that name. If no non-rest note is left, the notes become a single `{ note: 'rest', time }`, where `time` is the current time's rest form (`half → halfRest`, `dottedHalf → dottedHalfRest`, `fourth → fourthRest`, `dottedFourth → dottedFourthRest`, `eighth → eighthRest`, rest times map to themselves), and `fourthRest` for the times without a rest form (`full`, `dottedEighth`, `sixteenth`).
  - Lyrics are not moved: a removed note takes its `lyrics` with it, a rest replaced by a note loses its `lyrics`, and the new note has none (as in the old app; lyrics are fixed with features 10–11).
  - **A time button** sets `time` on every note of the entry, rests included, with no conversion. A rest time on a note (or a note time on a rest) is allowed, as in the old app; the validator already reports it as a warning (`… does not match note …`), and the renderer draws it.
  - Every other field of the entry (`hidden`, `endsBar`, flags, `lyrics` on kept notes, …) is kept.
- **Pure helpers, no mutation.** The old code replaced `editEntries.value[i]` in place. Here helpers return a new `Entry` / `Song` and the component calls `draft.update(song => replaceEntry(song, index, e => toggleNote(e, note)))`. Notes that are kept may be the same objects as before (the draft is never mutated, so sharing is safe).
- **The keyboard and time row are one new component**, `NoteEditor` (`app-note-editor`), as feature 3 suggested ("each preferably as its own component taking the draft"). Its styles go in its own `note-editor.scss`: `score-page.scss` is about 20 bytes under the 4 kB `anyComponentStyle` budget and must not grow, and `editor-panel.scss` keeps only the panel frame.
- **Tines are `<button type="button">`, not `<div>`.** The old tines were clickable divs; the repo's template lint (`click-events-have-key-events`, `interactive-supports-focus`) rejects that, and a button is keyboard-usable. The look is the old `.editor-tine` look (button defaults reset: `font: inherit`, `padding: 0`, `color: inherit`). Tines and time buttons get `aria-pressed` (`"true"`/`"false"`) matching their active class.
- **Tine labels are the old letters in both languages**: `displayNote(note)` from `entry-view.ts` (`c1 → C`, `d2 → D`, `b → B`), also used as the tine's `title`. The Hungarian "H" for B is not introduced: the score itself labels tines with numbers and the old editor used these letters; changing note naming is not part of a port.
- **Active tine colour**: an active tine's background is its note colour, set with `[style.background]` (the panel is edit-only, so the read-only DOM's "no style attributes" rule is not affected). The colours are the old `NOTE_COLORS`, by letter, moved to `entry-edits.ts` as `tineColor(note)`; any other value gives `#888`.
- **Time button labels are the old Unicode symbols** (`𝅝`, `𝅗𝅥`, `♩.r`, …) in both languages; only the row label is translated.
- **Panel labels at 375 px.** Feature 3's check found that the Hungarian header labels (`← előző`, `következő →`, `× Bezárás`) wrap onto two lines at phone width (`editor-panel.scss` rules for `.editor-panel-nav button` and `.editor-close-btn`). Fix: no label in the panel may break inside itself (`white-space: nowrap` on the header `span`, the header buttons, the row label and the time buttons); the header row may wrap as a whole (`flex-wrap: wrap` with a `6px` row gap), so at 375 px "× Bezárás" moves to a second header line, still right-aligned by its `margin-left: auto`. The time buttons already wrap between buttons (`.editor-time-btns { flex-wrap: wrap }`), and the tine strip scrolls sideways (`overflow-x: auto`), as in the old app.
- **Interface text** (one new key):

  | Key           | en    | hu     |
  | ------------- | ----- | ------ |
  | `editor.time` | Time: | Hossz: |

  `en` is the old label. "Hossz" (length) was picked over "Időtartam" to stay short at phone width.

## Non-goals

- Saving, dirty tracking, the "Unsaved changes" pill (feature 5) and leave prompts (feature 6).
- Inserting or deleting entries, and "next" appending one (feature 7).
- Flags, row breaks, sections (feature 8); lyrics input and tools (features 10–11); octave buttons (feature 13).
- Playing a note when a tine is clicked, and `middleCSide` editing (not in the old panel).
- Any change to the read-only DOM, `src/app/music/`, `src/app/print/`, `src/app/score/kalimba-entry/` or `score-page.scss`.

## Behavior

### Helpers (`src/app/editor/entry-edits.ts`)

1. `TIME_OPTIONS` is the old `timeOptions` list, in this order, as `{ value, label }`: `full 𝅝`, `half 𝅗𝅥`, `dottedHalf 𝅗𝅥.`, `fourth ♩`, `dottedFourth ♩.`, `eighth ♪`, `dottedEighth ♪.`, `sixteenth ♬`, `halfRest 𝅗𝅥r`, `dottedHalfRest 𝅗𝅥.r`, `fourthRest ♩r`, `dottedFourthRest ♩.r`, `eighthRest ♪r`. Copy the labels byte for byte from the old file.
2. `entryTime(entry)` is `entry.notes[0]?.time ?? 'fourth'`.
3. `hasNote(entry, note)` is true when any note of the entry has that name.
4. `toggleNote(entry, note)` follows the add/remove rules in Decisions and returns a new entry; `entry` is not changed. Examples:
   - `{c fourth}` + `e` → `[{c fourth}, {e fourth}]`; then − `c` → `[{e fourth}]`; then − `e` → `[{rest fourthRest}]`.
   - `{rest dottedHalfRest}` + `g` → `[{g dottedHalf}]`.
   - `{rest eighthRest, lyrics 'x'}` + `a` → `[{a eighth}]` (no lyrics).
   - `[{g half 'chord'}, {a half}]` − `g` → `[{a half}]`; − `a` again → `[{rest halfRest}]`.
   - `{c full}` − `c` → `[{rest fourthRest}]`; same for `dottedEighth` and `sixteenth`.
   - `{c fourthRest}` (mismatched) + `e` → `[{c fourthRest}, {e fourth}]`.
   - `{ notes: [] }` + `d` → `[{d fourth}]`.
   - Flags such as `endsBar: true`, `hidden: true`, `forcedRowStart: ['a5']` are kept.
5. `setEntryTime(entry, time)` returns a new entry whose every note has `time` (rests included, no conversion), keeping each note's other fields and the entry's flags; `entry` is not changed.
6. `replaceEntry(song, index, change)` returns a new song with `entries[index]` replaced by `change(entries[index])` (new `entries` array, other entries the same objects, other song fields kept); an index that is not an integer in `0 … entries.length - 1` returns `song` itself and does not call `change`.
7. `tineColor(note)` is the old `getNoteColor`: the colour of the note's letter (`c` `rgba(209, 66, 92, 1)`, `d` `rgba(233, 153, 80, 1)`, `e` `rgba(234, 218, 82, 1)`, `f` `rgba(159, 197, 77, 1)`, `g` `rgba(59, 128, 110, 1)`, `a` `rgba(86, 57, 196, 1)`, `b` `rgba(217, 97, 175, 1)`), so `c1` and `c2` are red too; anything else `#888`.

### The panel

8. While an entry is selected, `.editor-panel` contains, after `.editor-panel-header`, one `app-note-editor`:
   ```
   app-note-editor
     div.editor-tines
       button.editor-tine × 17      (type="button", in TINE_NOTES order: d2 b1 g1 e1 c1 a f d c e g b d1 f1 a1 c2 e2)
         span.editor-tine-label     displayNote(note)
     div.editor-row
       span.editor-label            "<editor.time>"
       div.editor-time-btns
         button.editor-time-btn × 13  (type="button", TIME_OPTIONS order, text = label)
   ```
9. A tine has `editor-tine--active`, `aria-pressed="true"` and `style` background `tineColor(note)` exactly when `hasNote(selected entry, note)`; otherwise `aria-pressed="false"` and no background. The middle C tine (`c`, the 9th) has `editor-tine--middlec`. Its `title` is its label.
10. Exactly the time button whose value is `entryTime(selected entry)` has class `active` and `aria-pressed="true"`; the others have `aria-pressed="false"`.
11. Clicking a tine applies `toggleNote` to the selected entry through `draft.update`; clicking a time button applies `setEntryTime`. The selection stays on the same entry, the panel stays open, and the panel header ("Entry n / N") is unchanged.
12. The score redraws at once from the draft: the selected entry's `app-kalimba-entry` shows the new notes (`.note-image.<note>` per played tine), a rest shows `.rest-container`, and the `time-notation` / `rest-notation` image `src` follows the new time (`NOTATION_SRC`). Other entries do not change. Bar lines and rows stay as they are (no time-signature logic depends on durations here).
13. Nothing is written to the store; leaving with Done drops the changes (Save is feature 5), and Edit again starts from the stored song.
14. Keyboard behaviour from feature 3 is unchanged. Focus on a clicked tine or time button does not block ArrowLeft/ArrowRight (the target is a `BUTTON`) or Escape.
15. At 375 px wide, in both languages, no text in the panel wraps inside itself: the header span and the prev, next and close buttons each stay on one line (the header row may wrap as a whole), and the time row label stays on one line. There is no horizontal page scroll; the tine strip scrolls on its own.

## Design

### Files

| File                                                    | State    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/editor/entry-edits.ts`                         | stub now | The helpers below. No Angular imports.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `src/app/editor/note-editor/note-editor.{ts,html,scss}` | new      | `NoteEditor`, selector `app-note-editor`, `draft = input.required<SongDraft>()`, injects `I18n`. Template per Behavior 8–10; `toggle(note)` and `setTime(time)` call `draft.update(...)` with the selected index (no-op without a selection). Styles: the old `.editor-tines`, `.editor-tine` (+ `--active`, `--middlec`, `:hover`), `.editor-tine-label`, `.editor-row`, `.editor-label`, `.editor-time-btns`, `.editor-time-btn` (+ `.active`, `:hover`) rules, plus the button resets and `white-space: nowrap` on `.editor-label` and `.editor-time-btn`. |
| `src/app/editor/editor-panel/editor-panel.{ts,html}`    | change   | Import `NoteEditor`; render `<app-note-editor [draft]="draft()" />` after the header.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `src/app/editor/editor-panel/editor-panel.scss`         | change   | `.editor-panel-header { flex-wrap: wrap; row-gap: 6px; }`; `white-space: nowrap` on the header `span`, `.editor-panel-nav button` and `.editor-close-btn`.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `src/app/i18n/translations.ts`                          | change   | `editor.time` in both languages.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

### `entry-edits.ts`

```ts
import type { Entry, NoteName, NoteTime, Song } from '../music/types';

export interface TimeOption {
  readonly value: NoteTime;
  readonly label: string;
}
export const TIME_OPTIONS: readonly TimeOption[];
export function entryTime(entry: Entry): NoteTime;
export function hasNote(entry: Entry, note: NoteName): boolean;
export function toggleNote(entry: Entry, note: NoteName): Entry;
export function setEntryTime(entry: Entry, time: NoteTime): Entry;
export function replaceEntry(song: Song, index: number, change: (entry: Entry) => Entry): Song;
export function tineColor(note: string): string;
```

`TINE_NOTES` (from `print/layout.ts`) is `string[]`; the component casts it to `NoteName[]` once (`TINE_NOTES as NoteName[]`) rather than changing the ported layout module.

### `NoteEditor`

- `protected readonly tines = TINE_NOTES as NoteName[]`, `protected readonly times = TIME_OPTIONS`, `displayNote`, `tineColor` exposed to the template.
- `protected readonly entry = computed(() => this.draft().selectedEntry())`, and `active(note)` / `currentTime` read it.
- `toggle(note)`: `const i = draft.selectedIndex(); if (i !== null) draft.update(s => replaceEntry(s, i, e => toggleNote(e, note)))`. `setTime(time)` likewise with `setEntryTime`.
- Use `@for (… ; track note)` / `track t.value`.

## Test plan

| File                                                      | Covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/editor/entry-edits.spec.ts` (new)                | Behavior 1–7: the time list, `entryTime`, `hasNote`, every `toggleNote` example (note, chord, rest of each length, the `fourthRest` fallback, lyrics, flags kept, mismatched times, empty notes, no mutation), `setEntryTime` on notes, chords and rests, `replaceEntry` in and out of range, `tineColor`.                                                                                                                                                                                          |
| `src/app/score/score-page/score-page.notes.spec.ts` (new) | Behavior 8–14 through the router harness with the score fixtures: panel structure, tine order, labels and middle C; active tines and time button for a note, a chord and a rest; toggling builds a chord and back to a rest and redraws the entry; time buttons change every note and the notation image; other entries unchanged; selection, panel header and arrow keys after a click; `editor.time` in both languages; nothing written to the store; Done then Edit starts from the stored song. |
| `src/app/i18n/translations.spec.ts` (added row)           | `editor.time`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

Behavior 15 (wrapping at 375 px) is a manual check; jsdom does no layout.

## Acceptance criteria

- [ ] `npm test` passes: the new tests above and every existing test.
- [ ] `npm run lint` passes with no warnings (same per-rule result as `HEAD`: zero).
- [ ] `npm run build` passes with no style budget warning (`anyComponentStyle` 4 kB) and no new warning compared to `HEAD`; `score-page.scss` is unchanged.
- [ ] `npx prettier --check src` passes.
- [ ] Manual, `npm start`, desktop width, `http://localhost:4200/en/song/ode-to-joy`: Edit, click the first entry: the tine keyboard shows 17 tines with the played tine raised and coloured, and ♩ highlighted. Click another tine: the entry becomes a two-note chord in the score at once. Click both tines off: the entry becomes a quarter rest (♩r highlighted). Click 𝅗𝅥: the rest becomes a half rest in the score. Done, then Edit: the entry is back to the stored note.
- [ ] Manual, `http://localhost:4200/hu/song/mennybol-az-angyal?size=a5` at 375 px wide (browser device toolbar), Edit, select an entry: "Elem n / N", "← előző", "következő →", "× Bezárás" and "Hossz:" each stay on one line (× Bezárás may sit on its own second header line); the tine strip scrolls sideways without the page scrolling sideways; the time buttons wrap between buttons.
