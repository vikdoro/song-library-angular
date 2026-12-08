# Bars, repeats, row breaks and sections

Status: done

Milestone 2, feature 8. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [03-edit-mode-and-entry-selection.md](03-edit-mode-and-entry-selection.md) (`SongDraft`, `EditorPanel`, edit-mode rows), [04-note-and-timing-editing.md](04-note-and-timing-editing.md) (`NoteEditor`, pure edits in `entry-edits.ts`, `replaceEntry`), [05-save-and-reset.md](05-save-and-reset.md) (`dirty`, the pill, Save) and [07-insert-and-delete-entries.md](07-insert-and-delete-entries.md) (the panel's delete row, `score-page.editing.scss`). Behaviour reference: the old app's `src/pages/KalimbaPrintSong.vue` in `~/dev/song-library` (read-only): the panel's "Flags" `editor-row`, `toggleFlag`, `toggleForcedRowStart`, `forcedRowStartIndexes` and the `.edit-forced-row-start-row` in the header.

## Goal

The editor panel gets a flags block for the selected entry: bar end, forced row start for A5 and for A4, repeat start, repeat end, hidden, and (new here) section start with a section label. Each change redraws the score at once and marks the draft dirty. Unset flags are removed from the entry, so they never reach the saved document. In edit mode the title block lists the entries that force a row start, per page size.

The panel gets taller with this, and features 11 and 12 add more to it. So the panel is now capped at half the viewport and scrolls on its own, and the score's bottom padding while the panel is open matches that cap. This replaces the guessed `320px`.

## Decisions

- **Section start and label are editable, though nothing draws them.** Agreed with the user. The old app had no control for either; songs had them from converters. Drawing section labels stays in the backlog. Section start is a checkbox in a second panel row, followed by a text field for the label.
- **The label field is enabled only on a section start, and unticking section start removes the label too.** A label only means something on the entry that starts a section: the old `MobilePlayer.vue` reads `sectionLabel` from section-start entries only. Keeping it would leave hidden data. The disabled field then shows `''`.
- **The label is stored as typed.** It is updated on every `input` event, with no trimming, because trimming while the user types would fight the cursor. An empty string removes the key. Whitespace-only labels are allowed: the validator only checks for a string.
- **Toggling follows the old `toggleFlag`, but deletes the key.** The old code set `!entry[flag] || undefined`. Here a truthy flag is removed with the key itself (not set to `undefined`), so the draft and the saved document match without relying on `JSON.stringify` or `sameSong`. A stored `false` counts as unset and toggles to `true`.
- **Forced row start follows the old `toggleForcedRowStart`.** A size is appended at the end of the list or removed from it. Other values (an unknown size) are kept in order. An emptied list removes the key. The order is not normalised, because old songs have both `['a5', 'a4']` and `['a4', 'a5']`.
- **Checkbox order is the old order**: Bar end, New row (A5), New row (A4), Repeat start, Repeat end, Hidden. The old raw field names (`endsBar`, `forcedRowStart A5` and so on) become translated labels.
- **Edit mode keeps one bar per row and ignores forced row starts**, as in the old app (feature 3). A forced row start only shows in the read-only score at its size (`?size=a4|a5`). That is why the editor lists them.
- **The forced-row-start list shows 1-based entry numbers.** This is a deliberate change: the old list was 0-based, but the panel says "Entry 5 / 24". It sits at the end of the title block (old: a header meta row), shows only in edit mode and only when some entry has one, with A4 first, as in the old app.
- **"Phrase break before" and lyric shifting are not here.** The old flags row holds them, but they belong to features 12 and 11. Those features add them to the end of the flags row (`.editor-flags`) or as their own rows inside `app-entry-flags`, before the delete row.
- **A new `EntryFlags` component** (`app-entry-flags`) sits between `app-note-editor` and the delete row, so `EditorPanel` stays a frame. Its `:host` is a flex column with `gap: 10px`, because the panel's gap does not reach inside a child component. It repeats the small `.editor-row` and `.editor-label` rules, since `NoteEditor`'s rules are scoped to `NoteEditor`.
- **The panel height: a cap, not a measured number.** `.editor-panel` gets `max-height: 50vh; overflow-y: auto`, and `.song-container--panel-open` gets `padding-bottom: 50vh`. Because the panel is never taller than 50vh and the padding is exactly 50vh in the same unit, the last row can always scroll clear of the panel, at any width, in any language, and with any rows that later features add. Nothing needs re-checking per feature.
  - Measuring the panel with a `ResizeObserver` was rejected. It still needs a cap for panels taller than the screen, it adds JS and an effect, and jsdom has no `ResizeObserver`. Its only gain is less empty space under the last row on tall desktop screens, which costs nothing.
  - Use `vh` for both values, not `dvh`. They must use the same unit, and `vh` is the large viewport, so the panel never grows past the padding.
  - `.editor-panel > * { flex-shrink: 0; }` stops the capped flex column from squashing its rows (`.editor-tines` has `overflow-x: auto`, so its automatic minimum height is 0). The panel scrolls instead.
  - `.editor-panel-header` becomes `position: sticky; top: 0; background: #fff; z-index: 1`, so position, prev and next, and Close stay reachable while the panel is scrolled. The panel's `padding-top` of 12px stays above it, and the scrolled rows pass under it.
  - At 375 × 667 the cap is 333px. The panel's content today is about 294px and will be about 400px with the flags in Hungarian. So on a phone the flags are reached by scrolling the panel, while the tines and time buttons stay at the top. That trade is accepted: the old app's uncapped panel covered most of a phone screen.
- **Styles stay within budget.** `score-page.scss` is not touched. The `.forced-row-starts` rule and the changed padding go in `score-page.editing.scss` (about 1.2 kB). The panel changes go in `editor-panel.scss` (about 1.4 kB). `entry-flags.scss` is new.
- **TypeScript lib is ES2022**: no `toSpliced`, `toSorted` or `with`. Use spread, `filter` and destructuring to drop keys.

## Non-goals

- Drawing section starts or labels in the score.
- "Phrase break before", lyric shift buttons (features 11, 12), song-level fields such as row length and "Break after bar" (feature 9).
- Previewing forced row starts in edit mode, or a print preview (milestone 5).
- Making the forced-row-start list clickable.
- Any change to `computeRows`, `scoreRows`, the read-only score DOM, `KalimbaEntry`, `SongDraft`, the validator or the guard.
- `extraBottomMargin` and `middleCSide` (not editable in the old app either).

## Behavior

Edit mode only, with an entry selected.

1. **Panel order.** The `.editor-panel` children are `div.editor-panel-header`, `app-note-editor`, `app-entry-flags`, `div.editor-delete-row`.
2. **Flags row.** The first child of `app-entry-flags` is `div.editor-row.editor-flags` (class attribute exactly `editor-row editor-flags`). It holds `span.editor-label` (`editor.flags`), then six `label.editor-flag`, each with an `input[type=checkbox]` followed by its text. The checkboxes' `data-flag` values, in order, are `endsBar`, `rowStartA5`, `rowStartA4`, `startsRepeat`, `endsRepeat`, `hidden`.
3. **Section row.** The second child is `div.editor-row.editor-section` (exactly `editor-row editor-section`): a `label.editor-flag` with a checkbox (`data-flag="sectionStart"`, text `editor.section-start`), then `input.editor-section-label` of `type="text"`, whose `placeholder` and `aria-label` are `editor.section-label`.
4. **State.** Each checkbox's `checked` shows the selected entry's value: truthy flag, `forcedRowStart` includes `a5` or `a4`, or truthy `sectionStart`. The label field's value is `sectionLabel ?? ''`, and it is `disabled` unless `sectionStart` is truthy. All of these follow the selection (click, prev and next, arrows).
5. **Toggle.** A checkbox `change` replaces the selected entry with the result of the pure edit (Design) through `draft.update(song => replaceEntry(song, index, edit))`. The selection, the open panel and the other entries stay as they are. The score redraws at once:
   - Bar end: `findBarEnds` gains or loses that bar end, so the edit-mode rows split or join (fixture two, entry 0: rows `[3,3]` → `[1,3,2]`, because an explicit bar end restarts the beat count) and a `.bar-divider-container` appears or goes.
   - Repeat start and end: `.start-repeat-sign` before, `.end-repeat-sign` after the entry (the end sign replaces the bar line, as before).
   - Hidden: the entry's `.thumb-columns` or `.rest-container` gets `fixMeHidden`, which makes it invisible as in the old app. The wrapper stays clickable.
   - New row: no change in edit mode. The list (8) changes, and so does the read-only score at that size once saved and back from Done.
6. **Section start.** Ticking sets `sectionStart: true` and enables the field. Unticking removes `sectionStart` and `sectionLabel` and disables the empty field.
7. **Label.** Each `input` event sets `sectionLabel` to the field's value, or removes it when the value is `''`.
8. **Clean document.** Unsetting removes the key. Toggling a flag on and off gives back an equal song, so `dirty` clears. The saved entries carry only the keys that are set.
9. **Forced-row-start list.** In edit mode, when any entry has `a4` or `a5` in `forcedRowStart`, the last child of `.title-container` is `div.forced-row-starts`. It holds one `span` per size that has entries, A4 first: `editor.row-starts-a4` / `editor.row-starts-a5`, a space, then the 1-based entry numbers joined by `", "` (`New rows (A4): 5, 11`). It is absent when there are none, and always absent in the read-only score.
10. **Panel height.** `.editor-panel` computes `max-height: 50vh` and `overflow-y: auto`, every direct child has `flex-shrink: 0`, and the header is sticky. `.song-container--panel-open` computes `padding-bottom: 50vh`. (jsdom resolves `vh` against `innerHeight` in computed styles, so the tests expect `` `${window.innerHeight / 2}px` ``.)
11. **Keys.** Unchanged. Arrow keys are already ignored while focus is in an `INPUT`, which covers the checkboxes and the label field. Escape still closes the panel from either.
12. **Labels** (new translation keys):

| Key                    | en               | hu               |
| ---------------------- | ---------------- | ---------------- |
| `editor.flags`         | `Flags:`         | `Jelölők:`       |
| `editor.ends-bar`      | `Bar end`        | `Ütem vége`      |
| `editor.row-start-a5`  | `New row (A5)`   | `Új sor (A5)`    |
| `editor.row-start-a4`  | `New row (A4)`   | `Új sor (A4)`    |
| `editor.starts-repeat` | `Repeat start`   | `Ismétlés eleje` |
| `editor.ends-repeat`   | `Repeat end`     | `Ismétlés vége`  |
| `editor.hidden`        | `Hidden`         | `Rejtett`        |
| `editor.section-start` | `Section start`  | `Szakasz eleje`  |
| `editor.section-label` | `Section label`  | `Szakasz neve`   |
| `editor.row-starts-a4` | `New rows (A4):` | `Új sorok (A4):` |
| `editor.row-starts-a5` | `New rows (A5):` | `Új sorok (A5):` |

## Design

### Files

| File                                                            | State                  | Content                                                                                                                                                              |
| --------------------------------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/editor/entry-edits.ts`                                 | stubs added, implement | `EntryFlag`, `toggleFlag`, `hasForcedRowStart`, `toggleForcedRowStart`, `toggleSectionStart`, `setSectionLabel`, `forcedRowStarts`.                                  |
| `src/app/editor/entry-flags/entry-flags.ts` / `.html` / `.scss` | new                    | `EntryFlags` (`app-entry-flags`), `draft = input.required<SongDraft>()`.                                                                                             |
| `src/app/editor/editor-panel/editor-panel.ts` / `.html`         | change                 | Import `EntryFlags`, put `<app-entry-flags [draft]="draft()" />` between `app-note-editor` and the delete row. Update the class comment.                             |
| `src/app/editor/editor-panel/editor-panel.scss`                 | change                 | Cap, scroll, `> * { flex-shrink: 0 }`, sticky header.                                                                                                                |
| `src/app/score/score-page/score-page.ts`                        | change                 | `protected readonly rowStarts = computed(() => { const d = this.draft(); return d ? forcedRowStarts(d.song()) : null; })`, plus a header comment line for feature 8. |
| `src/app/score/score-page/score-page.html`                      | change                 | `div.forced-row-starts` as the last child of `.title-container`.                                                                                                     |
| `src/app/score/score-page/score-page.editing.scss`              | change                 | `padding-bottom: 50vh`, `.forced-row-starts` rule.                                                                                                                   |
| `src/app/i18n/translations.ts`                                  | change                 | The 11 keys in both languages.                                                                                                                                       |

### Pure edits (`entry-edits.ts`)

```ts
export type EntryFlag = 'endsBar' | 'startsRepeat' | 'endsRepeat' | 'hidden';
export function toggleFlag(entry: Entry, flag: EntryFlag): Entry;
export function hasForcedRowStart(entry: Entry, size: PrintSize): boolean;
export function toggleForcedRowStart(entry: Entry, size: PrintSize): Entry;
export function toggleSectionStart(entry: Entry): Entry;
export function setSectionLabel(entry: Entry, label: string): Entry;
/** 0-based indices per size, in song order. */
export function forcedRowStarts(song: Song): Record<PrintSize, number[]>;
```

Each edit returns a new entry and never mutates its input: tests deep-freeze it. Untouched fields are kept, including the same `notes` array. A key is removed by leaving it out of a copy (`const { [flag]: _, ...rest } = entry`, or a small `omit` helper), never by setting it to `undefined`. `toggleForcedRowStart` always makes a new array. Keep lint clean: if `@typescript-eslint/no-unused-vars` objects to `_`, use a helper that filters `Object.entries`.

### `EntryFlags`

```ts
@Component({ selector: 'app-entry-flags', templateUrl, styleUrl })
export class EntryFlags {
  readonly draft = input.required<SongDraft>();
  protected readonly i18n = inject(I18n);
  protected readonly entry = computed(() => this.draft().selectedEntry());
  protected readonly flags: readonly {
    id: string;
    label: TranslationKey;
    checked(e: Entry): boolean;
    toggle(e: Entry): Entry;
  }[];
  protected toggle(edit: (e: Entry) => Entry): void; // as NoteEditor.change
  protected setLabel(event: Event): void; // setSectionLabel with (event.target as HTMLInputElement).value
}
```

Template sketch:

```html
<div class="editor-row editor-flags">
  <span class="editor-label">{{ i18n.t('editor.flags') }}</span>
  @for (flag of flags; track flag.id) {
  <label class="editor-flag">
    <input
      type="checkbox"
      [attr.data-flag]="flag.id"
      [checked]="checked(flag)"
      (change)="toggle(flag.toggle)"
    />
    {{ i18n.t(flag.label) }}
  </label>
  }
</div>
<div class="editor-row editor-section">
  <label class="editor-flag">
    <input
      type="checkbox"
      data-flag="sectionStart"
      [checked]="!!entry()?.sectionStart"
      (change)="toggle(toggleSectionStart)"
    />
    {{ i18n.t('editor.section-start') }}
  </label>
  <input
    type="text"
    class="editor-section-label"
    [value]="entry()?.sectionLabel ?? ''"
    [disabled]="!entry()?.sectionStart"
    [placeholder]="i18n.t('editor.section-label')"
    [attr.aria-label]="i18n.t('editor.section-label')"
    (input)="setLabel($event)"
  />
</div>
```

Watch out for `[checked]` and `[value]`: Angular writes a DOM property only when the bound value changes. After a click the DOM `checked` already matches the new model, so this is fine. The section-start untick must leave the field at `''`. `[value]` goes from `'Verse'` to `''`, so it is written; the test checks it.

`entry-flags.scss`:

```scss
:host {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.editor-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.editor-label {
  font-size: 13px;
  font-weight: 600;
  min-width: 50px;
  white-space: nowrap;
}
.editor-flag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}
.editor-section-label {
  font: inherit;
  font-size: 13px;
  padding: 3px 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
  width: 10em;
  max-width: 100%;
  &:disabled {
    background: #f5f5f5;
  }
}
```

### Panel (`editor-panel.scss`)

```scss
.editor-panel {
  /* existing */
  max-height: 50vh;
  overflow-y: auto;
  overscroll-behavior: contain;
  > * {
    flex-shrink: 0;
  }
}
.editor-panel-header {
  /* existing */
  position: sticky;
  top: 0;
  z-index: 1;
  background: #fff;
}
```

Sticky `top: 0` in a scroll container with padding sticks at the padding edge. If the browser shows content peeking above the header while scrolled, use `top: -12px` with `padding-top: 12px; margin-top: -12px` on the header. Check this by eye (acceptance).

### Score page

`score-page.editing.scss`:

```scss
// The panel is capped at 50vh (editor-panel.scss), so this always lets the last row scroll clear.
.song-container--panel-open {
  padding-bottom: 50vh;
}
// The old .edit-meta-row look.
.forced-row-starts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 12px;
  margin-top: 8px;
  font-size: 14px;
}
```

`score-page.html`, after `div.title-controls` inside `.title-container`:

```html
@if (rowStarts(); as rs) { @if (rs.a4.length || rs.a5.length) {
<div class="forced-row-starts">
  @if (rs.a4.length) { <span>{{ i18n.t('editor.row-starts-a4') }} {{ entryNumbers(rs.a4) }}</span> }
  @if (rs.a5.length) { <span>{{ i18n.t('editor.row-starts-a5') }} {{ entryNumbers(rs.a5) }}</span> }
</div>
} }
```

`entryNumbers` is a small function, either module-level or a protected method: `indices.map(i => i + 1).join(', ')`.

## Test plan

| File                                                          | Covers                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/editor/entry-edits.spec.ts` (appended)               | `toggleFlag` (set, key removed, stored `false`, round trip, one flag only), `hasForcedRowStart`, `toggleForcedRowStart` (append, order, unknown values, emptied, new array, effect on `computeRows` per size), `forcedRowStarts`, `toggleSectionStart` (on, off removes label), `setSectionLabel` (as typed, `''` removes). Inputs are deep-frozen.                                                                   |
| `src/app/score/score-page/score-page.flags.spec.ts` (new)     | Panel order, both rows' DOM, labels in en and hu, state following the selection, panel staying open; redraws for bar end, repeats and hidden; section start and label with dirty clearing; saved document keys; the forced-row-start list (1-based, A4 first, edit mode only, Hungarian); rows after save and Done at A4 and A5; the 50vh cap, scroll, `flex-shrink: 0`, padding; `app-entry-flags` `:host` flex gap. |
| `src/app/i18n/translations.spec.ts` (changed)                 | The 11 keys.                                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/app/score/score-page/score-page.notes.spec.ts` (changed) | The panel's children now include `app-entry-flags.`.                                                                                                                                                                                                                                                                                                                                                                  |

Before implementation: 56 of 793 tests fail (`Not implemented` from the stubs, the missing component, the list, the keys, the CSS). 737 pass.

## Acceptance criteria

- [ ] `npm test` passes (all 793), with no test file edited.
- [ ] `npm run lint` passes. At `HEAD` plus these tests it reports only what the stubs cause (unused stub parameters), and those go once they are implemented.
- [ ] `npm run build` passes with no `anyComponentStyle` warning and no new warning compared to `HEAD`. `score-page.scss` is unchanged.
- [ ] Manual, `npm start`, `/hu/song/ode-to-joy` (a demo song with sections A, A', B, A' at entries 1, 16, 31, 48 and a repeat from 31 to 62): Szerkesztés, select entry 31. "Ismétlés eleje" and "Szakasz eleje" are ticked and the field shows `B`. Tick "Ütem vége" on entry 2: the first row splits and a bar line is drawn after entry 2. Tick "Rejtett": the entry's notes disappear and it can still be clicked.
- [ ] Manual, `/hu/song/tavaszi-szel-vizet-araszt` (entry 32 has `forcedRowStart: ['a5']`): in edit mode the title shows "Új sorok (A5): 32". Tick "Új sor (A4)" on entry 7, then Mentés and Kész. With `?size=a4`, the rows go from 4 5 5 2 4 3 3 5 2 entries to 4 2 3 5 2 4 3 3 5 2, so a row starts at entry 7. With `?size=a5`, the rows stay 4 3 2 3 4 4 3 3 3 2 2. Afterwards, use "Eredeti visszaállítása" to reset.
- [ ] Manual, browser width 375 px, same song in Hungarian: select the last entry and scroll the page to the bottom. The last row and its end "+" are fully above the panel. The panel is at most half the screen tall, scrolls on its own to "Elem törlése", and while it scrolls the header (Elem n / m, előző, következő, Bezárás) stays on top with nothing showing through above it. The tines are not squashed.
- [ ] Manual, desktop width: the panel is not capped (all rows visible, no inner scrollbar), and the flags wrap cleanly.
