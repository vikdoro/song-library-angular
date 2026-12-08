# Save and reset

Status: done

Milestone 2, feature 5. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [01-local-edits-in-the-song-store.md](01-local-edits-in-the-song-store.md) (`store.save`, `store.reset`, `StoredSong.edited`, `LocalStorageError`), [02-song-validation.md](02-song-validation.md) (`validateSong`), [03-edit-mode-and-entry-selection.md](03-edit-mode-and-entry-selection.md) (`SongDraft`, Edit/Done) and [04-note-and-timing-editing.md](04-note-and-timing-editing.md). Behaviour reference: the old app's `src/pages/KalimbaPrintSong.vue` in `~/dev/song-library` (read-only): `saveStatus`, `isDirty`, the dirty-tracking `watch`, `saveSong`, the `.save-button` / `.save-status` markup in the editor header and their styles.

## Goal

In edit mode the header gets a **Save** button and the old **"Unsaved changes"** pill. Save validates the draft (errors block, warnings are shown but do not block, as agreed with the user), then stores it through `SongStore.save` as a local edit, so it survives a reload. A song with a local edit gets a **"Reset to original"** button that, after asking, removes the edit and shows the shipped song. The song list marks songs that have a local edit.

`SongDraft` gets the **dirty state** (`saved`, `dirty`, `markSaved`) that feature 6 (leave guard) and the later editing features (song details, lyrics, phrases) use without further work: everything they change is part of the draft song, so `dirty` covers it.

## Decisions

- **Dirty means "differs from the last saved version", by comparing documents.** The old app set a flag on any change of its watched refs and never cleared it except on save. Here `SongDraft.dirty` is `!sameSong(song(), saved())`, where `saved` starts as the song the draft was created from and is moved by `markSaved`. Undoing a change (tine on, then off) makes the draft clean again. Reason: feature 3 already made the draft one document for this purpose; the comparison needs no per-field watch list, so features 8–13 are covered for free, and feature 6 reads one signal. A small, deliberate departure from the old app.
- **`sameSong` treats a property set to `undefined` as missing**, ignores object key order, and compares arrays in order. Helpers may write `{ lyrics: undefined }` or leave a key out (feature 8: "an unset flag is left out"); both must count as the same song.
- **The saved version is the snapshot that was saved**, captured when Save was clicked. A change made while the save is pending keeps the draft dirty afterwards.
- **Save and its status live in a new component, `SaveControls`** (`app-save-controls`) inside `.title-controls`, after Done. As in the old app the Save button and pill sit in the editor header next to the back/Done button. It has its own stylesheet because `score-page.scss` is about 20 bytes under the 4 kB `anyComponentStyle` budget. Nothing is added to the editor panel, so the panel height and the fixed `padding-bottom: 280px` (`score-page.scss:67`) are not affected.
- **The status texts follow the old app**: at most one of "Unsaved changes" (pill), "Saved ✓", or an error text is shown. "Saved ✓" and the error texts stay only until the draft changes (the old watch set the status back to idle on the next change). While saving, the button reads "Saving…", both buttons are disabled and no status is shown.
- **Validation runs on every Save click.** Errors: nothing is written, the errors are listed under "This song can't be saved:". Warnings: the song is saved, and the warnings are listed under "Warnings:". The messages are the validator's English texts (feature 2 decided not to translate them). They stay visible through later changes, so the user can fix the errors one by one, and are replaced by the next Save click (cleared when it finds nothing), cleared by a Reset click, and gone when edit mode ends. They are shown in the sticky header under the buttons, in a box with a maximum height that scrolls.
- **Store failures** (`LocalStorageError` from a refused `setItem`, or any other rejection) show one translated text, "Couldn't save ✗", like the old "Error ✗". The draft, edit mode and the selection are kept; Save stays enabled for a retry. The error's own message is not shown.
- **Reset to original is shown only in edit mode, and only when the stored song has a local edit** (`StoredSong.edited`). Read-only mode keeps the milestone 1 DOM (the parity goldens) unchanged. It asks first with `window.confirm` (translated text), because it throws away the saved edit and any unsaved changes. When confirmed and successful, edit mode ends and the page shows the shipped song read-only (the store is read again). A failed reset shows "Couldn't reset ✗" and stays in edit mode with the draft. Cancelling changes nothing.
- **After a save, the page's loaded song becomes the saved one**, marked `edited`, without reading the store again: Done then shows the saved version, Edit starts from it, and Reset appears. To let the page replace its loaded song without leaving edit mode, the draft's `linkedSignal` source becomes the route **key** instead of the loaded song (a new key still ends edit mode; a size change still keeps it).
- **Done still drops unsaved changes without asking.** The prompt is feature 6, which reads `draft.dirty()`.
- **The edited mark in the list** is a small "Edited" / "Módosítva" label after the title (and subtitle) in the row, for published songs and drafts alike.
- **Interface text** (new keys; `en` follows the old labels where there were any):

  | Key                    | en                                                                  | hu                                                                  |
  | ---------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------- |
  | `editor.save`          | Save                                                                | Mentés                                                              |
  | `editor.saving`        | Saving…                                                             | Mentés…                                                             |
  | `editor.unsaved`       | Unsaved changes                                                     | Nem mentett változások                                              |
  | `editor.saved`         | Saved ✓                                                             | Mentve ✓                                                            |
  | `editor.save-failed`   | Couldn’t save ✗                                                     | Nem sikerült menteni ✗                                              |
  | `editor.save-errors`   | This song can’t be saved:                                           | A dal nem menthető:                                                 |
  | `editor.save-warnings` | Warnings:                                                           | Figyelmeztetések:                                                   |
  | `editor.reset`         | Reset to original                                                   | Eredeti visszaállítása                                              |
  | `editor.reset-confirm` | Reset this song to the original? Your changes to it will be lost.   | Visszaállítod a dal eredeti változatát? A módosításaid elvesznek.   |
  | `editor.reset-failed`  | Couldn’t reset ✗                                                    | Nem sikerült visszaállítani ✗                                       |
  | `songs.edited`         | Edited                                                              | Módosítva                                                           |

  The apostrophes are the typographic `’` (U+2019), as pinned by the tests.

## Non-goals

- Any prompt before leaving with unsaved changes (Done, links, Escape, back, reload): feature 6.
- Saving with a keyboard shortcut (Ctrl/Cmd+S), autosave, undo: not in the old app.
- Creating and deleting songs, and changing `LocalEditsSongSource.reset` for keys the inner source lacks (the open note from feature 1): feature 14.
- An "edited" mark on the score page, or Reset in read-only mode.
- Translating validator messages, or distinguishing `LocalStorageError` from other save failures in the text.
- Any change to `src/app/music/` (store, sources, validator), `score-page.scss`, the editor panel, or the read-only DOM.

## Behavior

### `SongDraft` (`src/app/editor/song-draft.ts`)

1. `saved()` is the last saved version: at first `original` itself (same object), then whatever was last passed to `markSaved`.
2. `dirty()` is `!sameSong(song(), saved())`. It is `false` at first, `true` after any change to the song, and `false` again when the song equals `saved()` (for example a change that is undone). Selecting entries never changes it.
3. `markSaved(song)` sets `saved` to `song` (not copied; drafts are never mutated). It does not change `song()` or the selection. If the draft changed after `song` was taken, `dirty()` stays `true`.
4. `sameSong(a: unknown, b: unknown): boolean`, exported from the same file: deep equality of JSON-like values. Primitives and `null` by `===`; arrays by length and item order; an array never equals a non-array object; plain objects by their keys whose value is not `undefined` (key order ignored). `null` is not `undefined`.

### Save controls

5. In edit mode, `.title-controls` holds `button.done-button`, then `app-save-controls`. In read-only mode there is no `app-save-controls`.
6. `app-save-controls` contains, as direct children, in this order:
   ```
   button.save-button                    (type="button")  editor.save, or editor.saving while saving
   span.save-status.save-status--dirty   editor.unsaved        ┐
   span.save-status.save-status--ok      editor.saved          │ at most one of these
   span.save-status.save-status--err     editor.save-failed    │
   span.save-status.save-status--err     editor.reset-failed   ┘
   button.reset-button                   (type="button")  editor.reset — only when the stored song is edited
   div.save-messages                     only when there are messages
     div.save-errors                     only with errors
       p.save-messages-heading           editor.save-errors
       ul > li × n                       each error, validator text as is
     div.save-warnings                   only with warnings
       p.save-messages-heading           editor.save-warnings
       ul > li × n                       each warning
   ```
7. Save is disabled while not dirty, and while a save or reset is pending.
8. Status (one span or none):
   - while a save or reset is pending: none;
   - after a save succeeded, while the draft song is still the one saved: `--ok` "Saved ✓";
   - after a save failed, while the draft song is still the one that failed: `--err` "Couldn't save ✗";
   - after a reset failed, while the draft song is unchanged since the click: `--err` "Couldn't reset ✗";
   - otherwise, when dirty: `--dirty` "Unsaved changes";
   - otherwise none.
9. Clicking Save (when enabled):
   1. clears the previous status and messages, and validates `draft.song()` with `validateSong`;
   2. shows the errors and warnings, if any (Behavior 6);
   3. with any error: stops. Nothing is written, the draft stays dirty, the pill shows, Save stays enabled;
   4. otherwise calls `store.save(song)` with that same song object, showing "Saving…";
   5. on success: `draft.markSaved(song)`, status "Saved ✓", and the page's loaded song becomes `song` with `edited: true` (so Reset appears and Done shows it). Edit mode, the selection and the panel stay;
   6. on failure: status "Couldn't save ✗"; the draft, edit mode and selection stay.
10. Saving writes the song under `song-library:edit:<key>` (feature 1); after a reload the page and the list show the saved version, the list row marked.
11. Messages from a Save click stay until the next Save click, a Reset click, or the end of edit mode (Done, a confirmed reset, another song).
12. Clicking Reset to original:
    1. asks `window.confirm(t('editor.reset-confirm'))`; on cancel, nothing happens;
    2. otherwise clears the status and messages and calls `store.reset(key)`, with both buttons disabled while it is pending;
    3. on success: edit mode ends (the draft and any unsaved changes are dropped) and the page reads the song from the store again, showing the shipped song read-only, unmarked;
    4. on failure: status "Couldn't reset ✗"; edit mode, the draft and the Reset button stay.
13. Done behaves as in feature 3: it drops the draft, including unsaved changes, without writing anything. If a save is still pending when the controls are removed, its result is not reported (no output is emitted from a destroyed component).

### Song list

14. A row whose `StoredSong` has `edited: true` has, as the last child of `.song-title-group`, `span.song-edited` with `songs.edited`. Rows without it are unchanged (no element added).

## Design

### Files

| File | State | Content |
| --- | --- | --- |
| `src/app/editor/song-draft.ts` | stubs now | Replace the stubs: `saved` (`asReadonly()` of a private `signal<Song>(original)`), `dirty` (`computed`), `markSaved`, `sameSong`. Remove the stub comments and `eslint-disable` lines. |
| `src/app/editor/save-controls/save-controls.{ts,html,scss}` | new | `SaveControls`, below. |
| `src/app/score/score-page/score-page.ts` | change | Import `SaveControls`. Draft `linkedSignal` source → `this.key`. `edited` computed from the resource. `onSaved(song)` and `onRestored()`. |
| `src/app/score/score-page/score-page.html` | change | In edit mode, after the Done button: `<app-save-controls [draft]="d" [edited]="edited()" (saved)="onSaved($event)" (restored)="onRestored()" />` (switch the `@if (editing())` there to `@if (draft(); as d)`). |
| `src/app/song-list/song-list.{html,scss}` | change | `@if (stored.edited) { <span class="song-edited">…</span> }` after the subtitle in both loops; a small style for it. |
| `src/app/i18n/translations.ts` | change | The eleven keys above, both languages. |
| `score-page.scss`, `editor-panel.*`, `src/app/music/**` | unchanged | |

### `SaveControls`

```ts
@Component({ selector: 'app-save-controls', templateUrl, styleUrl })
export class SaveControls {
  readonly draft = input.required<SongDraft>();
  readonly edited = input(false);          // the stored song has a local edit
  readonly saved = output<Song>();         // the song that was saved
  readonly restored = output<void>();      // the local edit was removed
}
```

- Injects `I18n` and `SongStore`. Calls `validateSong` from `../../music/validate-song`.
- State: `busy = signal<'saving' | 'resetting' | null>`, an outcome `signal<{ kind: 'saved' | 'save-failed' | 'reset-failed'; song: Song } | null>` shown only while `outcome.song === draft().song()` (identity: `SongDraft.update` always sets a new object), and `messages = signal<SongValidation | null>`. Use `interface`s, not `type` aliases, for object shapes (the repo lints `consistent-type-definitions`).
- `status` is a `computed` implementing Behavior 8; the template uses `@switch`.
- Track destruction with `DestroyRef.onDestroy` and skip `emit` after it (Behavior 13).
- `window.confirm` is called directly (the tests spy on it). Do not add `PendingTasks` around save; the tests do not depend on it either way.
- Styles (`save-controls.scss`): `:host { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; min-width: 0; }`. The old `.save-button` (header variant: `padding: 6px 16px; font-size: 14px; border: 1px solid #2b4570; border-radius: 6px; background: #2b4570; color: #fff; cursor: pointer`, `:disabled { opacity: 0.6; cursor: default }`) and `.save-status` (`font-size: 13px; color: #888`, `--ok #28a745`, `--err #dc3545`, `--dirty` `color #b45309; background #fef3c7; padding 2px 8px; border-radius 10px; font-weight 500`) rules, plus `white-space: nowrap` on the buttons and status spans. `.reset-button` uses the Done button's look (`padding: 6px 14px; font-size: 13px; border: 1px solid #b0c4de; border-radius: 6px; background: #e8f0fe; cursor: pointer`, disabled as Save). `.save-messages { flex-basis: 100%; max-width: 600px; max-height: 30vh; overflow-y: auto; text-align: left; font-size: 13px; }`, `.save-errors` in `#dc3545`, `.save-warnings` in `#b45309`, compact `p`/`ul` margins. The header is a column-flex, centred; the controls wrap onto further lines at phone width.

### `ScorePage`

```ts
protected readonly draft = linkedSignal<string, SongDraft | null>({ source: this.key, computation: () => null });
protected readonly edited = computed(() => this.stored.hasValue() && this.stored.value().edited === true);

protected onSaved(song: Song): void {
  if (this.stored.hasValue()) this.stored.set({ ...this.stored.value(), song, edited: true });
}
protected onRestored(): void {
  this.draft.set(null);
  this.stored.reload();
}
```

`stored.set` puts the resource in the `local` state; `song()` and `notFound()` already read it through `hasValue()`, so nothing else changes.

### Song list

The span goes inside `.song-title-group`, after the subtitle `@if`, in both the published and the drafts loop. Style it small (`font-size: 11px; font-weight: 600; letter-spacing: 0.5px; text-transform: uppercase; color: #b45309`); `song-list.scss` has plenty of room under the budget.

## Test plan

| File | Covers |
| --- | --- |
| `src/app/editor/song-draft.spec.ts` (added) | Behavior 1–4: starts clean with `saved() === original`; dirty after a change and clean after undoing it; an equal copy is clean; selection does not dirty; `markSaved` moves the baseline (going back to the original is then a change); a change after the snapshot stays dirty; `markSaved` keeps song and selection; the original is never changed. `sameSong`: copies, key order, `undefined` as missing, changed/added/removed values, arrays, primitives and `null`. |
| `src/app/score/score-page/score-page.save.spec.ts` (new) | Behavior 5–13 through the router harness, with the real `LocalEditsSongSource` over an in-memory storage (write/remove failure switches), a gate that can hold saves back, the score fixtures and a "broken" fixture missing `isChristmas`: controls and texts in both languages; pill on change and off on undo; not dirty from navigation; Done drops changes; saving writes the draft, shows Saved, keeps edit mode and selection; pill after the next change; Reset appears; Done/Edit show the saved version; a reload (new TestBed over the same storage) keeps it and marks the list row; Saving… and disabled buttons while pending; a change while pending stays dirty; storage refusal shows the error, then a retry; validation errors block and list; warnings save and list; both in order; messages kept until the next save and cleared by Done; Reset shown only for edited songs, confirm text in both languages, success back to the shipped song read-only and unmarked in the list, cancel, failure, save again after reset. |
| `src/app/song-list/song-list.spec.ts` (added) | Behavior 14: the mark in both languages on published and draft rows, its position, and unedited rows unchanged. |
| `src/app/i18n/translations.spec.ts` (added rows) | The eleven texts. |
| `src/app/score/score-page/score-page.editing.spec.ts` (changed) | Edit-mode `.title-controls` children are now `button.done-button`, `app-save-controls`; the Done text is read from the button itself. |

Before implementation: 64 of 601 tests fail (`Not implemented` from the `SongDraft` stubs, missing translations, missing `app-save-controls`, `.song-edited` and buttons); 537 pass. A trial implementation written from this spec, then removed, passed all 601 tests, and the build passed with no budget warning; its only lint error was a `type` alias, hence the `interface` note above.

## Acceptance criteria

- [ ] `npm test` passes: 601 tests, with no spec file edited.
- [ ] `npm run lint` passes. `HEAD` lints clean ("All files pass linting."), so any error or warning is new.
- [ ] `npm run build` passes with no style budget warning (`anyComponentStyle` 4 kB) and no new warning compared to `HEAD`; `score-page.scss` is unchanged.
- [ ] `npm run test:scaffold` passes. Nothing was added to `src/app/music/demo/`.
- [ ] `npx prettier --check src` passes.
- [ ] `git status` shows only: `song-draft.ts`, the three new `save-controls` files, `score-page.ts`, `score-page.html`, `song-list.html`, `song-list.scss`, `translations.ts`, the test files listed in the test plan (already written), this spec, and the status line in `README.md`.
- [ ] Manual, `npm start`, desktop width, `http://localhost:4200/en/song/ode-to-joy`: Edit; Save is disabled and there is no pill. Click the first entry, click another tine: "Unsaved changes" appears and Save is enabled. Click that tine again: the pill goes and Save is disabled. Add the tine again and Save: "Saved ✓", Reset to original appears. Reload: the chord is still there. Go to `/en`: Ode to Joy is marked "Edited". Back to the song, Edit, select the first entry (now the two-note chord saved above), click ♩r (a rest time on notes), Save: it saves and lists two warnings under "Warnings:", `entries[0].notes[0].time: fourthRest does not match note e1` and `entries[0].notes[1].time: fourthRest does not match note c`. Reset to original, confirm: the shipped Ode to Joy shows read-only, and `/en` no longer marks it.
- [ ] Manual, validation errors: on `http://localhost:4200/en/song/ode-to-joy`, in the console run `localStorage.setItem('song-library:edit:ode-to-joy', '{"title":"Ode (broken)","key":"ode-to-joy","time":"4/4","published":true,"entries":[{"notes":[{"note":"c1","time":"fourth"}]}]}')` (no `isChristmas`) and reload. Edit, select the entry, add a tine, Save: nothing is saved, "This song can't be saved:" lists `isChristmas: expected boolean`, and the pill stays. Reset to original and confirm to clean up.
- [ ] Manual, `http://localhost:4200/hu/song/mennybol-az-angyal` at 375 px wide (browser device toolbar), Edit, make a change, Save, make another change: "Kész", "Mentés", "Nem mentett változások" and "Eredeti visszaállítása" each stay on one line; the header wraps between controls without horizontal page scroll; the sticky header does not cover the first row badly; with an entry selected the editor panel (unchanged by this feature) still leaves the last row reachable.
