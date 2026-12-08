# Local edits in the song store

Status: done

Milestone 2, feature 1. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). The store it extends: [../01-song-list-and-score-viewer/04-song-store.md](../01-song-list-and-score-viewer/04-song-store.md).

## Goal

Saving a song through `SongStore` keeps the whole song document in the browser's `localStorage`. From then on it replaces the shipped demo song in `get` and `list`, marked as edited, until it is reset. This is the plan's "Local edit": the visitor's own version of a demo song, kept in their browser only.

It is done as a new source, `LocalEditsSongSource`, that wraps the demo source and becomes the default behind `SONG_SOURCE`. Screens keep talking to `SongStore` and never learn where a song lives.

The old app has nothing to port here: it saved through the `/api/save-song` dev-server endpoint into song files. Only the saved shape carries over: the whole `Song` document, keyed by `song.key`.

Later features build on this one:

- Save and reset buttons, and the "edited" mark in the list (feature 5), use `store.save`, `store.reset` and `StoredSong.edited`.
- Creating and deleting local songs (feature 14) adds to this source.

## Non-goals

- Any UI. The editor, the Save and Reset buttons, the error message and the "edited" mark in the list come in features 3 to 5.
- Validation. Feature 2 ports the validator and feature 5 calls it before saving. The store saves any `Song` it is given.
- Creating and deleting songs (feature 14). `create` and `delete` pass through to the demo source, which still rejects them with `NotSupportedError`.
- Saving a song under a different key (renaming). `song.key` is the song's identity.
- Syncing between tabs (`storage` events), caching, signals or observables in the store.
- Telling the user anything about failures. The source rejects; the screen that called it decides what to show.
- Any change to `src/app/music/demo/` or `types.ts`. `tests/scaffold/demo-songs-public.test.mjs` pins the demo folder's file list.

## Behavior

1. **`StoredSong.edited`.** `StoredSong` gets an optional `edited?: boolean`. A song with a local edit has `edited: true`. A song without one has no `edited` property at all, so an unedited `StoredSong` stays deep-equal to what the demo source hands out.
2. **`reset(key)` on `SongSource` and `SongStore`.** Both get `reset(key: string): Promise<void>`. `SongStore.reset` passes the call to the source and returns its promise, like `save`, `create` and `delete`.
3. **`DemoSongSource.reset`** rejects with `NotSupportedError` and the message `Resetting songs is not supported yet (demo source)`. Nothing changes. The demo source itself stays read-only; the wrapper does the work.
4. **The default source.** `SONG_SOURCE`'s root factory becomes `new LocalEditsSongSource(new DemoSongSource(), browserStorage())`. A test or later milestone that provides its own source is unaffected.
5. **`LocalEditsSongSource(inner, storage)`** wraps any `SongSource` (`inner`) and a `KeyValueStorage` or `undefined` (`storage`):
   - **`id`** is `inner.id`. Local edits are a layer over the demo songs, not a new source, so the source label stays `demo`.
   - **Storage format.** A song's local edit is kept under the storage key `LOCAL_EDIT_PREFIX + song.key`, with `LOCAL_EDIT_PREFIX = 'song-library:edit:'`. The key is used as it is, spaces included, with no encoding. The value is `JSON.stringify(song)`: the whole song document and nothing around it (no wrapper object, no version field).
   - **`list()`** returns `inner.list()` in the same order. For each song with a readable local edit (point 6), it returns `{ song: <the edit>, lang: <inner's lang>, source: <inner's source>, edited: true }`. Every other entry is returned as `inner` gave it.
   - **`get(key)`** returns `inner.get(key)` with the same overlay, or `undefined` when `inner` has no song with that key.
   - **Local edits for keys `inner` doesn't have** are ignored by `list` and `get`. Feature 14 decides how songs created locally are stored.
   - **`save(song)`**:
     - If `inner.get(song.key)` gives `undefined`, it rejects with `Error('Song not found: <key>')` and writes nothing.
     - Otherwise it writes the song under its storage key and resolves. Any earlier edit is replaced.
     - A song saved unchanged still counts as edited. Comparing it with the shipped version is not this feature's job.
     - The stored song is a snapshot. Changing the object after `save` doesn't change what is stored.
   - **`reset(key)`** removes the storage item for `key` and resolves. When there is no such item, or `inner` has no such song, it resolves and changes nothing. Other storage items are never touched.
   - **`create(song, lang)` and `delete(key)`** pass the call to `inner` and return its promise as it is.
   - **Errors from `inner`** (`list`, `get`, and `get` inside `save`) are passed on as they are.
   - **Copies.** Every `get` and `list` parses the stored JSON afresh, so changing a returned song never changes what is stored or what later reads return. Songs with no edit come from `inner`, which already hands out copies.
6. **Unreadable local edits are ignored.** The shipped song is shown, unmarked. The storage item is left alone; a later `save` overwrites it, and `reset` removes it. An item is unreadable when any of these hold:
   - it is not valid JSON;
   - it is not a plain object (`null`, a string, an array);
   - its `key` is not the song key it is stored under;
   - its `title` is not a string;
   - its `entries` is not an array.

   This is a sanity check, not validation. Feature 2's validator decides what a good song is.

   Each item is checked on its own, so one bad item doesn't hide other edits.
7. **Browser storage failures.** The demo songs keep working, and only writes report errors:
   - `storage` is `undefined`: `list` and `get` return the inner songs unmarked. `save` rejects with a `LocalStorageError`. `reset` resolves, because there is nothing to remove.
   - `getItem` throws: that song is treated as having no edit.
   - `setItem` throws (quota, private mode): `save` rejects with `LocalStorageError('Could not save "<key>" in this browser', { cause })`, where `cause` is the thrown error. The earlier edit, if any, stays.
   - `removeItem` throws: `reset` rejects with `LocalStorageError('Could not reset "<key>" in this browser', { cause })`, and the edit stays.
   - With no storage, `save` rejects with the same "Could not save" message and no `cause`.
   - Failures are always rejections, never synchronous throws (all methods are `async` or return promises).
8. **`LocalStorageError`** extends `Error`. Its `name` is `'LocalStorageError'`, and it takes the standard `(message, { cause })` arguments. Feature 5 can catch it by type to show "couldn't save in this browser".
9. **`browserStorage(get = () => localStorage)`** returns `get()`, or `undefined` if `get` throws. Some browsers throw a `SecurityError` just for reading `window.localStorage` when site data is blocked. The getter parameter exists so tests can simulate that without changing jsdom's globals.

## Design

### Files

| File | Change |
|---|---|
| `src/app/music/store/song-source.ts` | Done (types are final): `edited?: boolean` on `StoredSong`, `reset(key)` on `SongSource`. |
| `src/app/music/store/local-edits-song-source.ts` | New. Stubs are in place with final exports and signatures: `KeyValueStorage`, `LOCAL_EDIT_PREFIX`, `LocalStorageError`, `browserStorage`, `LocalEditsSongSource`. Replace the bodies and remove the file-wide `eslint-disable` and the "Stubs only" comment. |
| `src/app/music/store/demo-song-source.ts` | `reset` stub: replace its body with `return notSupported('Resetting');` (Behavior 3). It is already inside the `no-unused-vars` disable block. |
| `src/app/music/store/song-store.ts` | `reset` stub: pass to the source, and drop the stub's comment and `eslint-disable-next-line`. Change the `SONG_SOURCE` factory (Behavior 4). |
| `src/app/music/store/local-edits-song-source.spec.ts` | New tests. Do not edit. |
| `song-store.spec.ts`, `demo-song-source.spec.ts` | Updated for `reset` and the new default. Do not edit. |
| `title-text.spec.ts`, `song-list.spec.ts`, `song-list.preload.spec.ts`, `score-page.spec.ts`, `score-page.parity.spec.ts` | Their fake sources got a `reset` that rejects with "not used", so they compile against the new interface. Already done. Do not edit. |

```ts
// local-edits-song-source.ts
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export const LOCAL_EDIT_PREFIX = 'song-library:edit:';
export class LocalStorageError extends Error { /* name = 'LocalStorageError' */ }
export function browserStorage(get?: () => KeyValueStorage): KeyValueStorage | undefined;
export class LocalEditsSongSource implements SongSource {
  constructor(inner: SongSource, storage: KeyValueStorage | undefined);
  get id(): SongSourceId;            // inner.id
  list(): Promise<StoredSong[]>;
  get(key: string): Promise<StoredSong | undefined>;
  save(song: Song): Promise<void>;
  create(song: Song, lang: SongFolder): Promise<void>;
  delete(key: string): Promise<void>;
  reset(key: string): Promise<void>;
}
```

A private helper `readEdit(key): Song | undefined` that does the storage read, `JSON.parse` and shape check (Behavior 6), all inside one `try`, keeps `list` and `get` short. `list` calls it once per inner song.

### Key decisions

- **A wrapping source, not a second source inside `SongStore`.** Milestone 1 chose "one source behind one token" so that layers slot in without touching `SongStore` or screens. Milestone 3's combining source (private plus demo) can wrap this one in the same way.
- **One storage item per song, holding the bare song JSON.** The plan says local edits are stored "per song key, as a whole song document". One item per song means a bad or oversized item affects only that song, and reset is a single `removeItem`. The bare document (no wrapper, no version) keeps it the same shape as a song file. If the shape ever changes, a new prefix can be used.
- **The prefix `song-library:edit:`.** It names the app and the kind of item. Feature 14 can use a sibling prefix such as `song-library:local:` for songs created in the browser, which need a `lang` that edits get from the shipped song.
- **`edited` is optional and left out when false.** An unedited `StoredSong` stays deep-equal to the demo source's, and none of the existing fakes or tests need it.
- **`reset` is a required `SongSource` method.** An optional method would push "does this source support reset?" into every caller. Sources that can't reset reject with `NotSupportedError`, like the other writes. Five spec fakes got a one-line `reset`.
- **Saving an unknown key rejects rather than creating.** Creating needs a language and a unique key, which is feature 14. An explicit "Song not found" error stops a typo'd key from leaving a hidden item behind.
- **Ignore, don't delete, unreadable items.** Reading never writes. That keeps `list`/`get` side-effect free, and nothing is lost if a future version reads an item this one can't.
- **`storage` is injected through the constructor.** The tests use an in-memory fake with failure switches, so every failure path (Behavior 7) is covered without patching jsdom.
- **Saves are never compared with the shipped song.** "Saved but identical" still counts as edited, and Reset removes it. Comparing documents would mean a deep-equality rule for optional fields (`parked: undefined` and so on) that no requirement asks for.

## Test plan

- `src/app/music/store/local-edits-song-source.spec.ts` (new), against `DemoSongSource` and an in-memory `MemoryStorage` with `failReads`, `failWrites` and `failRemoves` switches:
  - `id` comes from the inner source; with no edits, `list`/`get` equal the demo source's, with no `edited` property.
  - **save**:
    - the exact storage key and value;
    - a new instance over the same storage sees the edit in `get` and `list`, with the same order and `lang`/`source` and `edited: true`, and the others unmarked;
    - the snapshot is taken at save time, and reads hand out fresh copies;
    - the snapshot is taken when `save` is called, so changing the song while `save` is pending doesn't reach storage;
    - a second save replaces the first;
    - a song saved unchanged is still marked;
    - keys with spaces work (an inline fake inner source);
    - an unknown key rejects with "Song not found" and writes nothing.
  - **reset**:
    - removes the item, and the shipped song is back unmarked, including for a new instance;
    - other edits stay;
    - a song with no edit, or an unknown key, resolves and touches nothing.
  - **Unreadable items**: eight bad values (Behavior 6). Each shows the shipped song unmarked and leaves the item in storage. A readable edit next to a bad one still applies. Edits for unknown keys are ignored.
  - **Storage failures**:
    - no storage;
    - `getItem` throws;
    - `setItem` throws: exact message, `cause`, and the earlier edit kept;
    - `removeItem` throws: exact message, `cause`, and the edit kept;
    - failures are promises, never synchronous throws.
  - **Pass-through**: `create`/`delete` rejections from the demo source, and `list`/`get` errors from the inner source.
  - **`LocalStorageError`**: `name`, `message` and `cause`.
  - **`browserStorage`**: by default it returns jsdom's `localStorage`. With a getter it returns what the getter gives, and `undefined` when the getter throws.
- `src/app/music/store/song-store.spec.ts` (updated):
  - **Default store**: the default `SONG_SOURCE` is a `LocalEditsSongSource` with id `demo`, and create/delete still reject `NotSupportedError`.
  - **Default store, real jsdom `localStorage`**, cleared before and after each test:
    - a save through the store lands under the prefixed key;
    - a fresh `TestBed` store sees the edit, marked, in `get` and `list('en')`, and other songs stay unmarked;
    - `reset` brings the shipped song back.
  - **Fake source**: `reset` delegation and its rejections are added to the existing cases.
- `src/app/music/store/demo-song-source.spec.ts` (updated): `reset` rejects with `NotSupportedError` ("Resetting songs is not supported yet"), and nothing changes.

Before implementation, 40 of 341 tests fail (in the three store spec files): `Not implemented` from the stubs, the default source still being a bare `DemoSongSource`, and `LocalStorageError`'s name. The other 301 pass. A trial implementation built from this spec, then removed, passed all 341 and linted clean.

## Acceptance criteria

- [ ] `npm test` passes: 342 tests, with no spec file edited.
- [ ] `npm run lint` passes. `HEAD` lints clean ("All files pass linting."), so any error or warning is new.
- [ ] `npm run build` passes.
- [ ] `npm run test:scaffold` passes (31 tests). Nothing was added to `src/app/music/demo/`.
- [ ] `npx prettier --check src tests` passes.
- [ ] Manual: run `npm start` and open `http://localhost:4200/en/song/ode-to-joy`. In the browser console, run `localStorage.setItem('song-library:edit:ode-to-joy', '{"title":"Ode (local)","key":"ode-to-joy","time":"4/4","isChristmas":false,"published":true,"entries":[{"notes":[{"note":"c1","time":"fourth"}]}]}')`. After a reload, the page shows the "Ode (local)" title with one note. Run `localStorage.setItem('song-library:edit:ode-to-joy', '{oops')` and reload: the shipped Ode to Joy is back and nothing errors. Run `localStorage.removeItem('song-library:edit:ode-to-joy')`.
- [ ] `git status` shows only:
  - the four source files and three store spec files in `src/app/music/store/`;
  - the five other spec files listed under Files (already changed);
  - this spec;
  - the status line in `README.md`;
  - plus the files that were already uncommitted before this feature: `docs/backlog.md` and the rest of `docs/milestones/02-editor/`.
