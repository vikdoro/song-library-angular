# Create and delete songs

Status: done

Milestone 2, feature 14. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [01-local-edits-in-the-song-store.md](01-local-edits-in-the-song-store.md) (`LocalEditsSongSource`, `KeyValueStorage`, `LocalStorageError`, the unreadable-item rules), [05-save-and-reset.md](05-save-and-reset.md) (`SaveControls`, Reset, `onSaved`), [06-unsaved-changes-guard.md](06-unsaved-changes-guard.md) (`canLeave`, `confirmDiscard`) and [09-song-details.md](09-song-details.md) (the edit header, Published). Behaviour reference (read-only): the old app's `scripts/lib/song-store.mjs` in `~/dev/song-library` (`slugifyKey`, `createSong`, `deleteSong`) with its `tests/songStore.test.ts`, and `src/pages/SongAdmin.vue` (the "+ New song" form, `startCreate`, `createSong`).

## Goal

A visitor can create a song from the song list: "+ New song" opens a small form that asks for a title and a language (Hungarian, English or both; the page language by default). Create stores the old app's new-song draft in this browser, under a unique key made from the title, and opens it straight in the editor. The song is listed as a draft in its language, marked "Yours", and survives a reload. In the editor, a song the visitor created has a **Delete song** button (with a question first) and never a "Reset to original"; demo songs keep Reset and never get Delete.

The storage part is a new wrapping source, `LocalSongsSongSource`, over feature 1's `LocalEditsSongSource`. Screens keep talking to `SongStore`.

## Decisions

- **A new layer for created songs.** `LocalSongsSongSource(inner, storage)` wraps `LocalEditsSongSource(DemoSongSource, storage)` and becomes the default behind `SONG_SOURCE`. It owns `create`, and `save`/`delete`/`reset` for the keys it created, and passes everything else to `inner`. Reason: the same "one source behind one token" layering as feature 1; milestone 3's database source can be composed in instead of this layer when signed in, without touching screens.
- **Storage format: one index item plus one item per song.** `song-library:local-songs` holds a JSON array of `{ key, lang }` in creation order; each song's document is the bare song JSON under `song-library:local:<key>` (key as is, like feature 1). Reasons: `KeyValueStorage` has no enumeration and `localStorage` key order is not defined, so an index gives a stable order and the language; one item per song keeps a bad or large item to that song, and the document item has the same shape as a local edit. The separate prefix (feature 1's suggestion) means a created song can never be mistaken for a local edit, which settles feature 1's open note: `LocalEditsSongSource.reset` is not changed, because it is never called for a created key (this layer answers `reset` for those itself) and an `edit:` item for a key the inner source lacks cannot be written by `save`.
- **`create` resolves with the stored song, and the source picks the final key.** `SongSource.create(song, lang): Promise<StoredSong>` (was `Promise<void>`): `song.key` is the wanted key; the source adds `-2`, `-3`, … until it is free and resolves with what it stored. Only the source knows every key (demo, local, and in milestone 3 the database's per-owner keys), so it is the one place that can keep them unique; a database source does the same with a unique index and a retry. The interface change is already made (with the spec fakes updated); `DemoSongSource` and `LocalEditsSongSource` still reject/pass through as before.
- **A third source id, `local`.** `SongSourceId` is now `'demo' | 'private' | 'local'` (already made). Created songs are `source: 'local'`; nothing else is. This is how the UI tells "created here" (deletable, labelled "Yours", no Reset) from a demo song, and milestone 3's source labels get a truthful value.
- **Key rules are the old app's.** `slugifyKey` is ported as is (NFD, drop U+0300–U+036F, lower case, drop `'` and `’`, runs of anything else to `-`, trim `-`). An empty slug becomes `song`. A key is taken when any song of `inner.list()` or any index entry (even one whose document is unreadable) has it, compared exactly. The new document is the old `createSong` one: title trimmed, `time: '4/4'`, `isChristmas: false`, `published: false`, one `c1` quarter note. It validates with no errors and no warnings, so it can be saved as is.
- **A created song with the key of a demo song wins** (only possible if a later app version ships a demo song with that key): `get`, `list`, `save` and `delete` act on the created one and the demo song is hidden until the created one is deleted. This follows the plan's "the user's own song wins" rule for key clashes.
- **Reads never write; unreadable items are ignored**, as in feature 1. An unreadable index means no created songs; a bad index entry or an unreadable document skips that song. A later `create` writes a fresh index (the unreadable one carried nothing usable).
- **Write order keeps failures harmless.** Create writes the document, then the index; if the index write fails it removes the document (best effort) and rejects. Delete writes the index first, then removes the document; if the index write fails nothing changed and it rejects, and if only the removal fails it still resolves (the left-over item is not listed and is overwritten by the next song with that key). Everything after `await inner.list()` in `create` runs without another `await`, so two creates started together get different keys.
- **Opening straight in the editor: a one-shot `EditRequest` service.** The form calls `editRequest.request(key)` before navigating; the score page, once its song has loaded, calls `take(key)` and starts editing when it returns true. Not a query parameter (it would stay in a bookmark and the address bar) and not router `state` (it is kept in `history.state` and would reopen edit mode on reload). Visiting a created song by its URL, or reloading it, opens it read-only like any song.
- **Where Create navigates:** to `/<lang>/song/<key>` for a `hu` or `en` song, and to the current page language for a `shared` one, as the old `createSong` did. So a Hungarian song created from `/en` opens under `/hu` (Hungarian interface), and "back to the list" then shows it.
- **The form lives on the song list, right under the subtitle**, as `app-new-song` (milestone 4's admin table will be the main place later). It uses signals and `(input)`/`(change)` events like the rest of the app, not a forms module. It is a real `<form>` so Enter in the title creates; its `submit` handler calls `event.preventDefault()`.
- **Delete sits in `SaveControls`, in Reset's slot.** In edit mode only (like Reset), after the status and before the messages. A song never shows both: Reset needs `edited`, Delete needs `source === 'local'`, and created songs are never `edited`. At 375 × 667 it wraps onto the third header line, exactly where "Eredeti visszaállítása" goes for an edited demo song (checked in a browser with a trial implementation: header bottom at 197 px with the entry panel open from 334 px, no horizontal scroll). Reason: no new header line compared with today's worst case, and Delete is next to the other "whole song" actions.
- **Delete never asks twice.** It asks its own question (`editor.delete-confirm`, which says it can't be undone). On success the page sets the draft to `null` before navigating to the list, so the leave guard (feature 6) sees nothing unsaved and does not ask the discard question, and the `beforeunload` listener goes away.
- **Saving a created song does not mark it edited.** `ScorePage.onSaved` keeps `edited` unset when the loaded song's `source` is `local`, so Reset never appears for it; the store never returns `edited` for it either. In the list a created song shows "Yours" / "Saját" (`span.song-local`) instead of "Edited".
- **A deleted song's URL** (a bookmark, or back in history) shows the existing "This song could not be found." page with its link back to the list. Nothing new is needed: `get` returns `undefined`.
- **Storage failures** reject with `LocalStorageError`: `Could not create "<title>" in this browser` (title, since the key is not final yet), `Could not save "<key>" in this browser`, `Could not delete "<key>" in this browser`. With no storage at all, the demo songs still work and `create` rejects. The screens show one translated text each, like feature 5.
- **Styles stay within budget.** `score-page.scss` and `score-page.editing.scss` are not touched. Delete's style goes in `save-controls.scss` (about 1.2 kB now), the label in `song-list.scss` (about 1.9 kB), the form in the new `new-song.scss`.
- **TypeScript lib is ES2022**: no `toSpliced`, `toSorted`, `with`, `Set` methods like `union`.

## Non-goals

- The admin table, bulk delete, renaming a song's key or moving it to another language (milestone 4).
- Creating private songs in the database, copying a demo song into the private library (milestone 3).
- Deleting demo songs, or hiding them.
- Syncing created songs between tabs (`storage` events).
- Undo after delete.
- Any change to `LocalEditsSongSource`'s behaviour, the validator, the guard, `SongDraft`, `score-page.scss`, `score-page.editing.scss` or the read-only score DOM of demo songs.

## Behavior

### Pure helpers (`src/app/music/new-song.ts`)

1. `slugifyKey(title)`: the old function, see Decisions. `'Átalmennek én a Tiszán'` → `atalmennek-en-a-tiszan`, `"  Lavender's Blue! "` → `lavenders-blue`, `'Őszi ŰRHAJÓ'` → `oszi-urhajo`, `'Rock’n’roll'` → `rocknroll`, `'さくら'` → `''`.
2. `uniqueKey(base, taken)`: `''` base counts as `song`. Returns the base when it is not in `taken`, else the first of `base-2`, `base-3`, … not in it. Exact comparison. Does not change `taken` (any iterable).
3. `newSong(title)`: `{ title: trimmed, key: slugifyKey(trimmed) || 'song', time: '4/4', isChristmas: false, published: false, entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }] }`, in that property order, a new object each time.

### `LocalSongsSongSource` (`src/app/music/store/local-songs-song-source.ts`)

4. **`id`** is `inner.id`.
5. **Index.** `LOCAL_SONG_INDEX = 'song-library:local-songs'` holds `JSON.stringify(LocalSongRef[])`, oldest first. Reading it: not JSON, not an array, or `getItem` throwing → `[]`. Entries that are not plain objects with a non-empty string `key` and a `lang` of `hu`, `en` or `shared` are skipped; a repeated key keeps the first.
6. **Documents.** `LOCAL_SONG_PREFIX = 'song-library:local:'` + key holds `JSON.stringify(song)`. A document is readable under feature 1's rules (valid JSON, plain object, `key` equal to the key it is stored under, string `title`, array `entries`); export feature 1's check as a shared helper rather than copying it (see Design).
7. **`list()`**: `inner.list()` without the songs whose key a readable created song has, then each readable created song as `{ song, lang, source: 'local' }` (no `edited`), in index order. Fresh copies on every read.
8. **`get(key)`**: the created song when `key` is in the index and its document is readable; otherwise `inner.get(key)`.
9. **`create(song, lang)`**:
   1. snapshots `song` (JSON) before any `await`;
   2. with no storage, rejects `LocalStorageError('Could not create "<title>" in this browser')` (no `cause`);
   3. `await inner.list()` (its errors are passed on, nothing written); from here on no further `await`;
   4. reads the index; `key = uniqueKey(snapshot.key, [inner keys, index keys])`;
   5. writes the document `{ ...snapshot, key }` under its storage key; on failure rejects `LocalStorageError(<same message>, { cause })`, nothing changed;
   6. writes the index with `{ key, lang }` appended; on failure removes the document (ignoring a failure of that removal) and rejects as in 5;
   7. resolves `{ song: <a copy of the stored document>, lang, source: 'local' }`.
   It never calls `inner.create`.
10. **`save(song)`**: snapshot first. If `song.key` is in the index (readable document or not), writes the document; a failure (or no storage) rejects `LocalStorageError('Could not save "<key>" in this browser'[, { cause }])` and the earlier version stays. The index is not touched. Otherwise `inner.save(song)` (a local edit, or "Song not found").
11. **`delete(key)`**: if `key` is in the index: writes the index without it (failure → `LocalStorageError('Could not delete "<key>" in this browser', { cause })`, nothing changed), then removes the document, ignoring a failure of that removal; resolves. Otherwise `inner.delete(key)` (demo songs: `NotSupportedError`).
12. **`reset(key)`**: if `key` is in the index, resolves and touches nothing. Otherwise `inner.reset(key)`.
13. Every method returns a promise; failures are rejections, never synchronous throws.

### Store

14. `SongStore.create(song, lang)` returns the source's `Promise<StoredSong>` (done). `SONG_SOURCE`'s root factory: `const storage = browserStorage(); return new LocalSongsSongSource(new LocalEditsSongSource(new DemoSongSource(), storage), storage);`.

### `EditRequest` (`src/app/editor/edit-request.ts`)

15. Root service. `request(key)` remembers `key` (replacing any earlier one). `take(key)` returns `true` when `key` is the remembered one, and clears the request either way.

### New song form (song list)

16. `song-list.html` has `<app-new-song />` right after `div.subtitle`. Closed, its only child is `button.new-song-button` (`type="button"`, `songs.new`).
17. Clicking it replaces the button with `form.new-song-form`, whose children are, in this order and with exactly these classes:
    ```
    input.new-song-title    type="text", placeholder and aria-label songs.new-title, value = the typed title
    select.new-song-lang    aria-label songs.new-lang; options value hu, en, shared with texts
                            songs.lang-hu, songs.lang-en, songs.lang-shared
    button.new-song-create  type="submit", songs.create
    button.new-song-cancel  type="button", songs.cancel
    span.new-song-error     songs.create-failed — only after a failed create
    ```
    Each opening starts with an empty title, the current page language selected and no error, and focuses the title field (after render).
18. The title follows the field's `input` events, the language its `change` events. Create is disabled while the trimmed title is empty or a create is pending.
19. Cancel, or Escape (`keydown` on the form), closes the form without creating anything.
20. Submitting the form (Create, or Enter in the title): `event.preventDefault()`; does nothing when disabled; otherwise `store.create(newSong(title), lang)`. On success: `editRequest.request(created.song.key)`, then navigate to `['/', lang === 'shared' ? i18n.lang() : lang, 'song', created.song.key]`. On failure: the error span shows, the title and language stay, Create is enabled again.

### Song list

21. A row whose `StoredSong.source` is `'local'` gets `span.song-local` (`songs.local`) as the last child of `.song-title-group`, in both loops. Other rows are unchanged. A created song is a draft until Published is ticked and saved (feature 9), then it lists among the published songs.

### Score page

22. **Edit on arrival.** When the page's song has loaded, the page is not editing, and `editRequest.take(key)` is true, it starts editing (as the Edit button). The draft is clean: no pill, Save disabled, no Reset, Delete shown.
23. **`deletable`** is `stored.source === 'local'`. `app-save-controls` gets `[deletable]="deletable()"` and `(deleted)="onDeleted()"`.
24. **`onSaved(song)`** sets the loaded song to `song`, with `edited: true` only when its `source` is not `local`.
25. **`onDeleted()`**: `draft.set(null)`, then navigate to `/<page lang>` (as `backToList`).

### Save controls

26. New input `deletable = input(false)` and output `deleted = output<void>()`. When `deletable()`, `button.delete-button` (`type="button"`, `editor.delete`) comes after the status span and the Reset button slot, before `div.save-messages`. Disabled while any save, reset or delete is pending.
27. Clicking it: `window.confirm(t('editor.delete-confirm'))`; cancel → nothing. Otherwise clears status and messages, `busy = 'deleting'` (Save and Delete disabled, no status), `store.delete(draft.original.key)`. Success → emit `deleted` (not after destruction). Failure → status `span.save-status.save-status--err` `editor.delete-failed`, shown like the other outcomes until the draft changes; edit mode and the draft stay.

### Interface text (new keys)

| Key                     | en                                        | hu                                          |
| ----------------------- | ----------------------------------------- | ------------------------------------------- |
| `songs.new`             | `+ New song`                              | `+ Új dal`                                  |
| `songs.new-title`       | `Title`                                   | `Cím`                                       |
| `songs.new-lang`        | `Language`                                | `Nyelv`                                     |
| `songs.lang-hu`         | `Hungarian`                               | `Magyar`                                    |
| `songs.lang-en`         | `English`                                 | `Angol`                                     |
| `songs.lang-shared`     | `Both languages`                          | `Mindkét nyelv`                             |
| `songs.create`          | `Create`                                  | `Létrehozás`                                |
| `songs.cancel`          | `Cancel`                                  | `Mégse`                                     |
| `songs.create-failed`   | `Couldn’t create the song ✗`              | `Nem sikerült létrehozni a dalt ✗`          |
| `songs.local`           | `Yours`                                   | `Saját`                                     |
| `editor.delete`         | `Delete song`                             | `Dal törlése`                               |
| `editor.delete-confirm` | `Delete this song? This can’t be undone.` | `Törlöd ezt a dalt? Ez nem vonható vissza.` |
| `editor.delete-failed`  | `Couldn’t delete ✗`                       | `Nem sikerült törölni ✗`                    |

Apostrophes are the typographic `’`. `en` "+ New song" is the old app's label.

## Design

### Files

| File | State | Content |
| --- | --- | --- |
| `src/app/music/store/song-source.ts` | done | `'local'` in `SongSourceId`; `create(): Promise<StoredSong>` with its doc comment. |
| `demo-song-source.ts`, `local-edits-song-source.ts`, `song-store.ts` | done (types only) | `create` return type. |
| `src/app/music/new-song.ts` | stubs now | Implement `slugifyKey`, `uniqueKey`, `newSong`. Remove the stub line and `eslint-disable`. |
| `src/app/music/store/local-songs-song-source.ts` | stubs now (constants and `LocalSongRef` final) | Implement the class. Remove the stub line and `eslint-disable`. |
| `src/app/music/store/local-edits-song-source.ts` | change | Export the document check as `readSongItem(storage, storageKey, key): Song \| undefined` (the body of today's `readEdit`, with the storage key passed in) and use it in `readEdit`; no behaviour change. |
| `src/app/music/store/song-store.ts` | change | The `SONG_SOURCE` factory (Behavior 14). Add a header comment line for feature 14. |
| `src/app/editor/edit-request.ts` | stubs now | Implement. Remove the stub line and `eslint-disable`. |
| `src/app/song-list/new-song/new-song.{ts,html,scss}` | new | `NewSong` (`app-new-song`). |
| `src/app/song-list/song-list.{ts,html,scss}` | change | Import `NewSong`; `<app-new-song />`; `span.song-local`; its style. |
| `src/app/editor/save-controls/save-controls.{ts,html,scss}` | change | `deletable`, `deleted`, `remove()`, the `delete-failed` outcome, the button and its style. |
| `src/app/score/score-page/score-page.{ts,html}` | change | `EditRequest`, `deletable`, `onSaved`, `onDeleted`, the bindings, a header comment line for feature 14. |
| `src/app/i18n/translations.ts` | change | The 13 keys in both languages. |
| `score-page.scss`, `score-page.editing.scss`, `song-draft.ts`, the guard, `validate-song.ts`, `src/app/music/demo/**` | unchanged | |

### `LocalSongsSongSource`

```ts
export const LOCAL_SONG_PREFIX = 'song-library:local:';
export const LOCAL_SONG_INDEX = 'song-library:local-songs';
export interface LocalSongRef { key: string; lang: SongFolder }
export class LocalSongsSongSource implements SongSource {
  constructor(inner: SongSource, storage: KeyValueStorage | undefined);
}
```

Private helpers `readIndex(): LocalSongRef[]` and `readSong(key): Song | undefined` (via `readSongItem`), both inside `try`, keep the methods short. `list` reads the index once. Use `interface`s for object shapes (`consistent-type-definitions`).

### `NewSong`

Signals: `open`, `title`, `lang` (`SongFolder`), `busy`, `failed`. Injects `I18n`, `SongStore`, `Router`, `EditRequest`, `ElementRef`, `Injector` (for `afterNextRender` focus). Template: `@if (open()) { <form …> } @else { <button …> }`; the form binds `(submit)="create($event)"` and `(keydown.escape)="cancel()"`; the select's options use `[value]` and `[selected]="l === lang()"`. A trial implementation used exactly this.

`new-song.scss` (small): `:host { display: block; width: 100%; max-width: 400px; margin-bottom: 16px; }`; the form a centred wrapping flex row (`gap: 6px`) with the title on its own line (`flex: 1 1 100%; min-width: 0; font: inherit; padding: 4px 8px; box-sizing: border-box`); `.new-song-error { flex-basis: 100%; text-align: center; color: #dc3545; font-size: 13px; }`; `.new-song-button` centred with the Done button's look (`padding: 6px 14px; border: 1px solid #b0c4de; border-radius: 6px; background: #e8f0fe; cursor: pointer`).

### Save controls

`busy: 'saving' | 'resetting' | 'deleting' | null`; `Outcome.kind` gains `'delete-failed'`. `remove()` mirrors `reset()` (the name avoids the `delete` keyword). Style: add `.delete-button` to the shared `.save-button, .reset-button` rule, plus `padding: 6px 14px; font-size: 13px; border: 1px solid #dc3545; background: #fff; color: #dc3545`.

### Score page

```ts
private readonly editRequest = inject(EditRequest);
protected readonly deletable = computed(
  () => this.stored.hasValue() && this.stored.value().source === 'local',
);
// in the constructor: open in the editor when the list asked for it
effect(() => {
  if (!this.song()) return;
  untracked(() => {
    if (this.draft() === null && this.editRequest.take(this.key())) this.startEditing();
  });
});
protected onDeleted(): void {
  this.draft.set(null); // nothing left to lose: the leave guard must not ask
  this.backToList();
}
```

`onSaved`: `const stored = this.stored.value(); this.stored.set(stored.source === 'local' ? { ...stored, song } : { ...stored, song, edited: true });`.

## Test plan

| File | Covers |
| --- | --- |
| `src/app/music/new-song.spec.ts` (new) | Behavior 1–3: the old `slugifyKey` case, the demo titles, double-acute accents and `’`, empty results; `uniqueKey` (free, `-2`/`-3`/gaps, exact match, `song` fallback, any iterable untouched); `newSong` (old document, property order, `song` key fallback, Hungarian key, new objects, validates clean). |
| `src/app/music/store/local-songs-song-source.spec.ts` (new) | Behavior 4–13 over `LocalEditsSongSource(DemoSongSource)` and an in-memory storage with read/write/remove failure switches and a per-key write failure: create (stored document and index, write order, list order and a new instance, never edited, demo and local key clashes, unreadable-document keys taken, `song` fallback, snapshot, fresh copies, never `inner.create`, two creates at once); save (created in place, demo as local edit, unknown key, snapshot, overwrite unreadable); delete (index then document, key freed, demo and unknown passed on); reset (no-op for created, passed on for demo); created key over a demo key; unreadable index values and entries, unreadable documents; storage failures (none, read, document write, index write with and without removal failure, save, delete index write, document removal only, no synchronous throws); inner errors passed on. |
| `src/app/music/store/song-store.spec.ts` (changed) | Default source is `LocalSongsSongSource`; create over real jsdom `localStorage` (suffixed key, items, a new store instance, language lists, delete); demo delete refused; the fake's `create` result passed through. |
| `src/app/editor/edit-request.spec.ts` (new) | Behavior 15. |
| `src/app/song-list/song-list.create.spec.ts` (new) | Behavior 16–21 and 22 through the router harness with the real sources over memory storage: button place and texts; form children, focus, labels in en and hu, default language; Create disabled; Cancel and Escape; create opens the editor clean with Delete and no Reset; `submit` prevented; hu song from `/en` opens under `/hu`; shared opens in the page language; suffixed keys; draft row with "Yours"/"Saját", no "Edited", after a reload; language lists; read-only when visited by URL; Create disabled while pending; storage refusal and retry; Hungarian error, cleared on Cancel. |
| `src/app/score/score-page/score-page.delete.spec.ts` (new) | Behavior 23–27: Delete only in edit mode for created songs, its place, en/hu texts; never for demo songs, Reset instead; saving a created song (no local edit, no Reset after save and reload, "Yours" not "Edited", Published moves it); delete question in en and hu; cancel keeps everything; confirm removes it and goes to `/en` or `/hu`; one question only with unsaved changes and `beforeunload` off afterwards; "not found" for its URL, also after a reload; buttons disabled while pending; storage refusal shows the error, which goes with the next change; Hungarian error; reset never called. |
| `src/app/i18n/translations.spec.ts` (rows added) | The 13 texts. |
| The spec fakes with `create(): Promise<void>` (`title-text.spec.ts` and the `score-page*.spec.ts` files) | `create(): Promise<StoredSong>` (type only; done). |

Before implementation: 121 of 1422 tests fail, all for the right reason (`Not implemented` from the stubs, the default source, missing `app-new-song`, `.song-local`, `.delete-button` and translation keys); 1301 pass. A trial implementation written from this spec, then removed, passed all 1422 tests, lint and `npm run build` with no budget warning, and was checked in a browser at 375 × 667 (see Decisions).

## Acceptance criteria

- [ ] `npm test` passes: 1422 tests, with no spec file edited.
- [ ] `npm run lint` passes. `HEAD` lints clean, and the stubs' unused parameters are covered by their `eslint-disable` lines, which go with the stubs.
- [ ] `npm run build` passes with no `anyComponentStyle` warning and no new warning compared to `HEAD`; `score-page.scss` and `score-page.editing.scss` are unchanged.
- [ ] `npm run test:scaffold` (31 tests) and `npx prettier --check src` pass. Nothing was added to `src/app/music/demo/`.
- [ ] `git status` shows only: the files in the Design table, the test files in the test plan (already written), this spec, and the status line in `README.md`.
- [ ] Manual, `npm start`, desktop width. In the console on `http://localhost:4200/hu` run `localStorage.clear()` and reload. Click "+ Új dal": the form shows with the title field focused and "Magyar" selected. Type `Tavaszi szél vizet áraszt` (the title of two demo songs) and press Enter: the page is `/hu/song/tavaszi-szel-vizet-araszt-2`, in edit mode, with "Mentés" disabled, no pill, "Dal törlése" and no "Eredeti visszaállítása". Select the entry, add a tine, "Mentés": "Mentve ✓", still no Reset. Reload: the song opens read-only with the chord. Go to `/hu`: it is under "Folyamatban", marked "Saját", not "Módosítva". Open it, Szerkesztés, add another tine (pill shows), "Dal törlése" → one dialog "Törlöd ezt a dalt? Ez nem vonható vissza." → OK: the list, without the song, and no "Elveted…" dialog. Browser back to the song's URL: "Ez a dal nem található."
- [ ] Manual, `http://localhost:4200/en`: "+ New song", title `Amazing Grace`, language "Hungarian", Create: the page is `/hu/song/amazing-grace` in Hungarian. Go to `/en`: not listed; `/hu`: listed. Open `http://localhost:4200/en/song/ode-to-joy`, Edit, change a tine, Save: "Reset to original" shows and there is no "Delete song". Reset to original to clean up.
- [ ] Manual, 375 × 667 (device toolbar), a created song as above, Szerkesztés, select an entry, add a tine: the header shows the title field, then Kész / Adatok / Dalszöveg, then Mentés and the pill, then "Dal törlése" on its own line; part of the score row is visible between the header and the entry panel; no horizontal page scroll. On `/hu` the open form shows the title on its own line and the language, Létrehozás and Mégse on the next, without horizontal scroll.
