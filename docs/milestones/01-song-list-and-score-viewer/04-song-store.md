# Song store

Status: done

Milestone 1, feature 4. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Previous feature: [03-song-types-and-demo-songs.md](03-song-types-and-demo-songs.md).

## Goal

Every screen reads and writes songs through one `SongStore` and never asks where a song lives. In milestone 1 the store has one source, the demo songs (`DEMO_SONGS` from feature 3). The interface already covers listing, reading, saving, creating and deleting, so milestone 2's local edits and milestone 3's database fit in by adding sources, without changing screens.

This replaces the old app's `src/music/index.ts` (`getSongsForLang`, `getAllSongs`, `findSong`), and its tests carry over in meaning.

## Non-goals

- Local edits, the database, sign-in, or combining several sources. These come in milestones 2 and 3.
- Real save, create and delete. The demo source rejects them (Behavior 6).
- Sorting, filtering by `published` or `parked`, or grouping drafts. The song list (feature 5) does that.
- Validation, key renames and key clashes.
- Caching, signals or observables in the store. Screens wrap the promises themselves, for example with Angular's `resource()`.
- Any change to `src/app/music/demo/` or `types.ts`. The public-repo guard in `tests/scaffold/demo-songs-public.test.mjs` pins the demo folder's exact file list, so new files go in `src/app/music/store/`.

## Behavior

1. **Shapes.** The store hands out `StoredSong` objects: `{ song: Song; lang: SongFolder; source: SongSourceId }`. `lang` is the folder the song is filed in (`'hu' | 'en' | 'shared'`, the plan's `lang` column). `source` is `'demo'` or `'private'`. Screens get the source label now, so milestone 3 doesn't change them.
2. **All operations are async** and return promises, because the database source will be async. Errors are promise rejections, never synchronous throws.
3. **`store.list(lang: Lang)`** returns the songs filed under `lang`, then the songs filed under `'shared'`. Each group keeps the source's order, and songs from the other language are left out. This is the old `getSongsForLang`.
4. **`store.listAll()`** returns every song from the source, in the source's order. This is the old `getAllSongs`.
5. **`store.get(key)`** returns the song with that key whatever its language, or `undefined` if there isn't one. Keys may contain spaces. This is the old `findSong`. The old `lang` argument is dropped: keys are unique within a source (feature 3 tests this for the demo songs, and the database makes `key` unique per owner), so it never changed the result. Precedence between sources is milestone 3's job.
6. **`store.save(song)`, `store.create(song, lang: SongFolder)` and `store.delete(key)`** pass the call to the source and return its promise. `save` finds the song by `song.key`.
7. **The store does not change results or errors.** It hands out the source's `StoredSong` objects as they are (the same references), passes rejections on as they are, and holds no state. Every call reads the source again.
8. **The source is injectable.** `SONG_SOURCE` is an `InjectionToken<SongSource>` with a root default of `new DemoSongSource()`. A test, or a later milestone, provides another source, and `SongStore` works without any other change.
9. **`DemoSongSource`:**
   - `id` is `'demo'`.
   - `list()` returns every song in `DEMO_SONGS` in folder order `hu`, `en`, `shared`, each folder in its array order, as `{ song, lang: <folder>, source: 'demo' }`.
   - `get(key)` returns the matching entry, or `undefined`.
   - **It hands out deep copies** (`structuredClone`). Changing a returned song never changes `DEMO_SONGS` or later reads. This matters from milestone 2 on, when the editor changes songs in place and "Reset to original" needs the shipped version.
   - `save`, `create` and `delete` return a rejected promise with a `NotSupportedError`, and nothing changes. The messages are, exactly:
     - `Saving songs is not supported yet (demo source)`
     - `Creating songs is not supported yet (demo source)`
     - `Deleting songs is not supported yet (demo source)`
10. **`NotSupportedError`** extends `Error`. Its `name` is `'NotSupportedError'` and its message is the one passed in. Milestone 2 can catch it by type.

## Design

### Files

All new, in `src/app/music/store/`. Stubs are in place so the specs compile; keep their exports and signatures.

| File | Content |
|---|---|
| `song-source.ts` | `SongSourceId`, `StoredSong`, the `SongSource` interface, `NotSupportedError`. Types are final; finish `NotSupportedError`. |
| `demo-song-source.ts` | `class DemoSongSource implements SongSource` (Behavior 9). |
| `song-store.ts` | `SONG_SOURCE` token with its default factory, and `@Injectable({ providedIn: 'root' }) class SongStore` (Behaviors 3 to 8). |
| `demo-song-source.spec.ts`, `song-store.spec.ts` | The tests. Do not edit them. |

```ts
// song-source.ts (in place)
export type SongSourceId = 'demo' | 'private';
export interface StoredSong { song: Song; lang: SongFolder; source: SongSourceId; }
export interface SongSource {
  readonly id: SongSourceId;
  list(): Promise<StoredSong[]>;
  get(key: string): Promise<StoredSong | undefined>;
  save(song: Song): Promise<void>;
  create(song: Song, lang: SongFolder): Promise<void>;
  delete(key: string): Promise<void>;
}
export class NotSupportedError extends Error { /* name = 'NotSupportedError' */ }

// song-store.ts
export const SONG_SOURCE = new InjectionToken<SongSource>('SONG_SOURCE', {
  providedIn: 'root',
  factory: () => new DemoSongSource(),
});
@Injectable({ providedIn: 'root' })
export class SongStore {
  list(lang: Lang): Promise<StoredSong[]>;
  listAll(): Promise<StoredSong[]>;
  get(key: string): Promise<StoredSong | undefined>;
  save(song: Song): Promise<void>;
  create(song: Song, lang: SongFolder): Promise<void>;
  delete(key: string): Promise<void>;
}
```

`SongFolder` comes from `../demo/demo-songs`, `Lang` from `../../i18n/lang` and `Song` from `../types`.

### Key decisions

- **One source behind one token, not a list of sources.** Milestone 1 has one source, and the old app has no merge rules to port. Milestone 2 can wrap the demo source in a local-edits source, and milestone 3 can add a combining source with the "private wins" rule. Both slot in behind `SONG_SOURCE`, and `SongStore`'s public API stays the same.
- **The language rule lives in the store, not the source.** A source only says where each song is filed. "This language's songs plus the shared ones" is the same for every source, so it's written once.
- **The token sits in `song-store.ts`, not `song-source.ts`.** Its factory imports `DemoSongSource`, which imports `NotSupportedError` from `song-source.ts`. Putting the token in `song-source.ts` would make an import cycle.
- **Promises, not signals.** A promise is the narrowest shape that a database call fits. Screens can turn it into a signal with `resource()`, and the store stays free of framework state.
- **`StoredSong` wraps `Song` rather than adding fields to it.** The song document must stay unchanged (plan: "the published JSON does not change"), and `lang` and `source` are facts about where it's filed.
- **Deep copies in the demo source only.** The store itself passes references through (Behavior 7). Copying is the source's job, because only the source knows whether its data is shared, and a database source returns fresh objects anyway.

## Test plan

- `src/app/music/store/demo-song-source.spec.ts`:
  - `id`, plus `list()` order, folders and `source`
  - songs equal to the shipped ones
  - `get` across folders, and `undefined` for unknown and empty keys
  - deep copies, after changes made through both `get` and `list`
  - `save`/`create`/`delete` return promises that reject with `NotSupportedError` and the exact message prefix, and leave the songs unchanged
  - `NotSupportedError`'s `name` and `message`
- `src/app/music/store/song-store.spec.ts`:
  - **Default (demo) source.** The ported `musicIndex.test.ts` cases:
    - `list('hu')` and `list('en')` are that folder's songs plus `shared`
    - `listAll()` is every folder
    - a key from the other language opens with `get`, and an unknown key gives `undefined`
    - the default `SONG_SOURCE` is a `DemoSongSource`
    - the demo source's write errors reach the caller.

    The old "finds songs missing from index.js" case doesn't apply: there is no `index.js`, and `DEMO_SONGS` is the index.
  - **Fake source** (a class that implements `SongSource`, provided with `{ provide: SONG_SOURCE, useValue: fake }`):
    - the language-then-shared rule and source order
    - shared songs only, and an empty source
    - `listAll` order
    - references passed through
    - `get` with a key that has spaces
    - write delegation, with arguments
    - rejections passed on as they are
    - no caching

Before implementation, 25 tests in these two files fail and the other 83 pass. A trial implementation, built from this spec and then removed, passed all 108 and linted clean.

## Acceptance criteria

- [ ] `npm test` passes: 108 tests, with no spec file edited.
- [ ] `npm run lint` passes. `HEAD` lints clean ("All files pass linting."), so any error or warning is new.
- [ ] `npm run build` passes.
- [ ] `npm run test:scaffold` passes (21 tests). Nothing was added to `src/app/music/demo/`.
- [ ] `npx prettier --check src tests` passes. It passes at `HEAD`; `docs/` is not formatted at `HEAD`, so leave it out.
- [ ] `git status` shows only:
  - the five files in `src/app/music/store/`
  - this spec
  - the status line in `README.md`
- [ ] Nothing is copied from the old repo. The store is written fresh from this spec.
