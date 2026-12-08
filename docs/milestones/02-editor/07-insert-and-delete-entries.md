# Insert and delete entries

Status: done

Milestone 2, feature 7. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [03-edit-mode-and-entry-selection.md](03-edit-mode-and-entry-selection.md) (`SongDraft`, the panel, the edit-mode rows), [04-note-and-timing-editing.md](04-note-and-timing-editing.md) (`NoteEditor`, pure edits in `entry-edits.ts`) and [05-save-and-reset.md](05-save-and-reset.md) (`dirty`, the pill, Save). Behaviour reference: the old app's `src/pages/KalimbaPrintSong.vue` in `~/dev/song-library` (read-only): `insertEntry`, `goToNextEntry`, `deleteEntry`, the `.insert-btn-wrap` and `.entry-delete-btn` elements in the score template, the panel's "Delete entry" row, and the CSS rules of the same names.

## Goal

In edit mode, a "+" before every entry and one after the last entry insert a quarter rest there and select it; the panel's "next →" on the last entry appends one. A "×" on every entry and a "Delete entry" button in the panel delete an entry. Song phrases (`Song.phrases`) stay attached to the same entries through inserts and deletes.

## Decisions

- **Phrases follow their entries (agreed with the user; a deliberate departure from the old app).** `phrases` holds the index of each phrase's last entry (old `phraseStartSet`, `togglePhraseBreak`, `applyPhraseLines`). The old app never updated it on insert or delete, so breaks drifted onto other entries. Now:
  - Insert at `i`: every end `p >= i` becomes `p + 1`. So an entry inserted right before a phrase's first entry joins that phrase (the end before it does not move), and an entry appended after the last end belongs to no phrase, as the old `applyPhraseLines` already allows.
  - Delete at `d`: every end `p >= d` becomes `p - 1`. Deleting a phrase's last entry makes the entry before it the end. Then ends below 0 are dropped and duplicates are dropped (first kept), so a one-entry phrase disappears with its entry. Order is otherwise kept (no sorting; out-of-range values, which the validator only warns about, are moved by the same rule).
  - If `phrases` was missing or empty it is left exactly as it was. If a non-empty `phrases` ends up empty, the key is removed (the old save wrote `phrases: undefined` for an empty list).
- **The selection follows its entry on delete.** Old `deleteEntry` kept the index, so deleting an entry before the selected one silently moved the selection to the next entry. Here, deleting an earlier entry decrements the selection so it stays on the same entry; this is the same "keep things attached to their entries" fix as for phrases. Deleting a later entry keeps it. Deleting the selected entry selects the entry that took its place, or the new last entry when it was the last (old behaviour).
- **The panel's "Delete entry" closes the panel**, as in the old app (`deleteEntry(selectedEntryIndex); selectedEntryIndex = null`). The "×" never changes whether the panel is open; it does not select its entry (`click.stop` in the old app).
- **The only entry cannot be deleted.** The validator rejects a song with no entries, and the old end "+" only showed when the last row had entries, so deleting the last entry left no way back. With one entry the "×" is not rendered and the panel button is `disabled`; `deleteEntry` is a no-op.
- **"next →" appends, the arrow key does not**, both as in the old app (`goToNextEntry` vs the `ArrowRight` branch of `onKeydown`). `SongDraft.selectNext()` (used by ArrowRight) keeps stopping at the last entry; a new `selectNextOrAppend()` backs the panel button. "← prev" is unchanged.
- **Buttons, not divs.** The old "+" was a `div` with a click handler; here "+" and "×" are `<button type="button">` with `title` and `aria-label` (new keys), so they are focusable and need no lint exceptions. Their visible text stays `+` and `×`.
- **Pure edits in a new `src/app/editor/entry-list.ts`** (the entry list as a whole; `entry-edits.ts` stays about one entry). `SongDraft` wraps them and handles the selection.
- **Styles.** `score-page.scss` is about 20 bytes under the 4 kB `anyComponentStyle` budget, which is checked per stylesheet file (verified: a warning names the file). So `ScorePage` gets a second stylesheet, `score-page.editing.scss`, via `styleUrls: ['./score-page.scss', './score-page.editing.scss']`, holding the "+" and "×" rules and the panel-open padding (moved out of `score-page.scss`, which only shrinks). The panel's delete row goes in `editor-panel.scss` (about 1 kB).
- **The panel grows, so the bottom padding grows.** The panel is `position: fixed`; the score keeps a fixed `padding-bottom` while it is open so the last row can scroll clear of it. At 375 px in Hungarian the panel is 257.5 px tall today; the delete row adds about 36 px (10 px flex gap + a ~26 px button), about 294 px, over the current 280 px. New value: **`padding-bottom: 320px`** (rule `.song-container--panel-open`, now in `score-page.editing.scss`). Features 8 onward that add panel rows must re-check this.
- **The delete row sits directly in `EditorPanel`'s template**, not in a subcomponent, so it is spaced by `.editor-panel`'s own `gap: 10px`; no `:host` gap is needed. Later panel rows go between `app-note-editor` and the delete row, keeping the old order (delete last).

## Non-goals

- The phrase-start marker on entries (`.phrase-start`), "Phrase break before", the phrase editor: feature 12.
- Moving or copying entries, multi-select, undo.
- Inserting anything other than a quarter rest, or inserting after the selected entry by key.
- Changing `ArrowRight`, "← prev", Escape or any other key.
- Any change to the read-only score (its DOM must stay exactly as it is), `src/app/music/`, `SaveControls`, `NoteEditor`, or the guard.
- Recomputing `forcedRowStart`, repeats or sections: they are flags on entries and move with them.

## Behavior

All of this is edit mode only. The read-only score shows no "+" and no "×".

1. **"+" controls.** Each `.bar` (one entry per bar in edit mode) starts with a `button.insert-btn-wrap` "+", before the start-repeat sign and the entry. The last `.row` ends with one more `button.insert-btn-wrap`, after its last `.bar`. So there are `entryCount + 1` of them, and the n-th (0-based) inserts before entry n; the last appends.
2. **Insert.** Clicking a "+" inserts `{ notes: [{ note: 'rest', time: 'fourthRest' }] }` (nothing else set) at that place, selects the new entry (whatever was selected before) and so opens the panel at "Entry n / count". Phrase ends move as in Decisions. The score redraws at once and the draft is dirty (pill shows).
3. **"next →".** With entry i selected and i < last, it selects i + 1 and changes nothing. On the last entry it appends a quarter rest and selects it ("Entry 7 / 7" on a 6-entry song); pressing it again appends another. `ArrowRight` on the last entry still does nothing (feature 3).
4. **"×" controls.** Each `.entry-wrapper` starts with a `button.entry-delete-btn` "×", before `app-kalimba-entry`, except when the song has exactly one entry (then there is none).
5. **Delete with "×".** Removes that entry. The click does not reach the wrapper (no selection change from the click). Selection afterwards: none stays none; an earlier entry deleted → same entry (index − 1); a later one → unchanged; the selected one → the entry now at that index, or the new last entry if it was the last. The panel stays open or closed as it was. Phrase ends move as in Decisions. Dirty.
6. **Panel "Delete entry".** The panel's last child is `div.editor-delete-row` containing only `button.editor-delete-btn` with the text `editor.delete-entry`. It deletes the selected entry and clears the selection (panel closes); edit mode stays. With one entry it is `disabled` and nothing happens.
7. **Labels** (new keys): `editor.insert-entry` en `Insert entry`, hu `Elem beszúrása` (title and aria-label of every "+"); `editor.delete-entry` en `Delete entry`, hu `Elem törlése` (title and aria-label of every "×", and the panel button's text).
8. **Undo by inverse.** An insert at i followed by a delete at i gives back an equal song, so `dirty` clears (by `sameSong`).
9. **Invalid indices** (`SongDraft.insertEntry` outside `0..entryCount` or not an integer; `deleteEntry` outside `0..entryCount-1`, not an integer, or with one entry) change nothing: same song object, same selection.
10. **Save** writes the entries and the moved `phrases` (with the key removed when it emptied).
11. **Layout.** With the panel open, `.song-container` has `padding-bottom: 320px`; at 375 px wide in Hungarian, scrolled to the bottom, the last row including its end "+" is fully above the panel.

## Design

### Files

| File | State | Content |
| --- | --- | --- |
| `src/app/editor/entry-list.ts` | stub, implement | `restEntry`, `insertEntry`, `deleteEntry` (below). |
| `src/app/editor/song-draft.ts` | stubs added, implement | `insertEntry`, `deleteEntry`, `selectNextOrAppend`. |
| `src/app/editor/editor-panel/editor-panel.html` | change | "next →" calls `draft().selectNextOrAppend()`; the delete row after `<app-note-editor>`. |
| `src/app/editor/editor-panel/editor-panel.ts` | change | `protected deleteSelected()` (delete the selected entry, then `clearSelection()`). |
| `src/app/editor/editor-panel/editor-panel.scss` | change | `.editor-delete-row` and `.editor-delete-btn`. |
| `src/app/score/score-page/score-page.html` | change | The "+" and "×" buttons, edit mode only. |
| `src/app/score/score-page/score-page.ts` | change | `styleUrls` with the second file; `insertEntry(index)`, `deleteEntry(index, event)` handlers. |
| `src/app/score/score-page/score-page.editing.scss` | new | "+", "×", panel-open padding. |
| `src/app/score/score-page/score-page.scss` | change | Only remove `.song-container--panel-open` (moved). |
| `src/app/i18n/translations.ts` | change | The two keys, both languages. |

### `entry-list.ts`

```ts
/** The entry the old editor inserts: a quarter rest. A new object on every call. */
export function restEntry(): Entry; // { notes: [{ note: 'rest', time: 'fourthRest' }] }

/** Quarter rest before entries[index] (index === length appends), phrase ends moved. */
export function insertEntry(song: Song, index: number): Song;

/** Without entries[index], phrase ends moved. `song` itself if no such entry or the only one. */
export function deleteEntry(song: Song, index: number): Song;
```

Both return `song` itself for an invalid index, and otherwise a new song (`{ ...song, entries: [...] }`) that shares the untouched entry objects and never mutates `song` or `song.phrases`. Every other field is unchanged. Phrase rules: Decisions. Keep the phrase helpers private to the module.

### `SongDraft`

```ts
/** The panel's "next": the next entry, or a new quarter rest appended after the last one. */
selectNextOrAppend(): void;   // no selection: nothing
/** Inserts a quarter rest before `index` (`entryCount` appends) and selects it. */
insertEntry(index: number): void;
/** Deletes the entry at `index`, keeping the selection on a valid entry (Behavior 5). */
deleteEntry(index: number): void;
```

Change the draft through the existing private signal (or `update`), and set the selection explicitly afterwards; an invalid index must leave `song()` the same object. `selectNext()` does not change.

### Score template

Inside `@for (view of row.entries …)`, as the first child of `.bar`:

```html
@if (editing()) {
  <button type="button" class="insert-btn-wrap" [title]="i18n.t('editor.insert-entry')"
    [attr.aria-label]="i18n.t('editor.insert-entry')" (click)="insertEntry(view.index)">+</button>
}
```

After the `@for` over the row's entries, when the row is the last (`$last` of the rows loop) and in edit mode, the same button calling `insertEntry(entryCount)`.

First child of `.entry-wrapper`, when editing and `entryCount > 1`: `button.entry-delete-btn` "×" with `editor.delete-entry` as title and aria-label, `(click)="deleteEntry(view.index, $event)"`; the handler calls `event.stopPropagation()` before `draft()?.deleteEntry(index)`. The read-only DOM must not change (the parity and shape tests check it), so every new element is inside an `editing()` condition.

### Styles

`score-page.editing.scss` (ported from the old rules, reset for buttons):

```scss
.song-container--panel-open { padding-bottom: 320px; }

.insert-btn-wrap {       // old values
  width: 18px; height: 18px; border-radius: 50%; background: #007bff; color: white;
  font-size: 14px; line-height: 18px; text-align: center; cursor: pointer; flex-shrink: 0;
  user-select: none; opacity: 0.7; transition: opacity 150ms;
  border: none; padding: 0; font-family: inherit;   // button reset
  &:hover { opacity: 1; }
}

.entry-delete-btn {      // old values; .entry-wrapper is already position: relative
  position: absolute; top: -8px; right: -8px; width: 18px; height: 18px; border-radius: 50%;
  background: #dc3545; color: white; border: none; font-size: 12px; line-height: 18px;
  padding: 0; cursor: pointer; z-index: 10; display: flex; align-items: center;
  justify-content: center;
}

@media print { .insert-btn-wrap, .entry-delete-btn { display: none; } }
```

Selectors may need the same nesting as the existing `.menu-container .row .bar …` rules only if a test or the browser shows a conflict; flat class selectors are enough since nothing else styles these classes.

`editor-panel.scss`: `.editor-delete-row { display: flex; }` and `.editor-delete-btn` with the old values (`padding: 4px 12px; border: 1px solid #dc3545; border-radius: 4px; background: #fff0f0; color: #dc3545; cursor: pointer; font-size: 13px;` hover `#ffe0e0`), plus `&:disabled { opacity: 0.5; cursor: default; }`.

## Test plan

| File | Covers |
| --- | --- |
| `src/app/editor/entry-list.spec.ts` (new) | `restEntry`; insert and delete at every position, immutability, invalid indices, the only entry; the phrase rules at every boundary, one-entry phrases, emptied and missing `phrases`; insert then delete gives the song back. |
| `src/app/editor/song-draft.spec.ts` (appended block) | `insertEntry`, `deleteEntry` (every selection case, phrases, invalid, only entry, dirty and undo), `selectNextOrAppend`, `selectNext` still stopping. |
| `src/app/score/score-page/score-page.entries.spec.ts` (new) | The "+" and "×" placement, type, text, labels in both languages, none read-only or after Done, none "×" on one entry; insert at a "+", the start, the end; selection; "next →" appending vs ArrowRight; "×" deletes and selection; panel delete row, text, closing, disabled; saved phrases after insert and delete. |
| `score-page.editing.spec.ts` (changed) | "steps with prev and next" no longer expects "next →" to stop at the end. |
| `score-page.notes.spec.ts` (changed) | The panel's children now end with `div.editor-delete-row`. |

Before implementation: 96 of 737 tests fail (`Not implemented` from the stubs, missing buttons, the panel children); 641 pass.

## Acceptance criteria

- [ ] `npm test` passes (all 737), with no test file edited.
- [ ] `npm run lint` passes (it passes at `HEAD` plus these tests).
- [ ] `npm run build` passes with no style budget warning (`anyComponentStyle` 4 kB) and no new warning compared to `HEAD`; `score-page.scss` only lost the `.song-container--panel-open` rule.
- [ ] Manual, `npm start`, `/hu/song/tavaszi-szel-vizet-araszt` (a demo song with `phrases: [8, 15, 25, 32]`), browser width 375 px: Szerkesztés, select the last entry, scroll to the bottom. The last row and its end "+" are fully visible above the panel; the panel shows "Elem törlése" as its last row. Click "×" on a few entries and "+" in a few places: the "+" never overlaps an entry, the "×" sits on the entry's top-right corner and is clickable on the first row (not under the sticky title).
- [ ] Manual, same song, desktop width: insert a rest before entry 10 (the first entry of the second phrase), Mentés, reload: the saved song (DevTools → Application → Local Storage, key `song-library:edit:tavaszi-szel-vizet-araszt`) has `phrases` `[8, 16, 26, 33]`. Then delete entry 9 (the last entry of the first phrase, index 8): `phrases` becomes `[7, 15, 25, 32]`.
