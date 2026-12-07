# Song types and demo songs

Status: done

Milestone 1, feature 3. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Previous feature: [02-language-routes-and-interface-text.md](02-language-routes-and-interface-text.md).

## Goal

Port the old app's song types (`~/dev/song-library/src/music/types.ts`) unchanged, and add six public-domain demo songs as TypeScript files, grouped by language folder like the old `src/music/{hu,en,shared}`. The song store (feature 4) reads them from one exported constant. This is the only song content the public repo will ever hold.

## Decisions already made by the user

- Four to six demo songs. The user agreed to traditional tunes and to reusing their own arrangements from the old repo, but nothing that came from Beth's Notes.
- No Parked group in milestone 1. Christmas songs show normally.
- A4 is the reference score layout, and A5 is ported too (`forcedRowStart` values `'a4'`/`'a5'` stay in the data).
- The note and duration SVG artwork may be published (feature 7, not this one).

## Song choice

The repo is public, so every demo song has to be public domain in tune, lyrics and arrangement. The Hungarian songs are the user's own hand-written arrangements, copied from the old repo.

**English songs are written fresh for this repo** from the public-domain melodies and lyrics, note by note as given in this spec. The executor must not open the old repo's English files.

| Key | Folder | Source | Tune | Lyrics | Covers |
|---|---|---|---|---|---|
| `tavaszi-szel-vizet-araszt` | `hu` | Copy of old `hu/tavaszi_szel_vizet_araszt.js` | Hungarian folk song | Hungarian folk text | Hungarian, lyrics, `forcedRowStart` |
| `tavaszi-szel-vizet-araszt-ketszolamu` | `hu` | Copy of old `hu/tavaszi_szel_vizet_araszt_ketszolamu.js` | Same, two-part arrangement | Same | Chords, 19 sections, A4/A5 row starts |
| `mennybol-az-angyal` | `hu` | Copy of old `hu/mennybol_az_angyal.js` | Traditional Hungarian Christmas song (18th century) | Traditional | Christmas, `breakAfterBar` |
| `en-elmentem-a-vasarba-felpenzzel` | `hu` | Copy of old `hu/en_elmentem_a_vasarba_felpenzzel.js` | Hungarian folk children's song | None in the file | No lyrics, draft (`published: false`) |
| `twinkle-twinkle-little-star` | `en` | Written for this repo (below) | French "Ah ! vous dirai-je, maman" (1761) | Jane Taylor, "The Star" (1806) | English, lyrics, extra verse |
| `ode-to-joy` | `en` | Written for this repo (below) | Beethoven, Symphony No. 9 (1824) | None | No lyrics, **repeats and sections** |

**Repeats.** No song in the old repo uses `startsRepeat` or `endsRepeat`, so no faithful copy can cover repeats. Ode to Joy carries them instead, and honestly: in the symphony, the theme's second half (B A') is repeated.

## Non-goals

- The song store, `getSongsForLang`, `findSong` and the old `musicIndex` tests (feature 4).
- Rendering, row layout, print sizes and the SVG artwork (features 6 to 8).
- Validation as app code. The old validator becomes app code in milestone 2; here its rules only appear in the tests.
- `tags.js`, `origins.js` and `locales.js` from the old `src/music/`. The admin table needs them in milestone 4.
- Any other old song, playlist or data file.

## Behavior

1. **Types.** `src/app/music/types.ts` exports `NoteName`, `NoteTime`, `ThumbNote`, `Entry`, `Bar`, `Row` and `Song` with exactly the old members, field names, optionality and types. Only the formatting changes (2-space indent, Prettier). This file is already in place (it was the stub the tests needed). Do not change it.
2. **Demo songs.** `DEMO_SONGS` in `src/app/music/demo/demo-songs.ts` lists the six songs:
   - `hu`: `en-elmentem-a-vasarba-felpenzzel`, `mennybol-az-angyal`, `tavaszi-szel-vizet-araszt`, `tavaszi-szel-vizet-araszt-ketszolamu`, in that order (sorted by key).
   - `en`: `ode-to-joy`, `twinkle-twinkle-little-star`.
   - `shared`: empty.
3. **Keys** are unique across all folders and non-empty.
4. **Coverage.** Hungarian and English songs, songs with and without lyrics, at least one song with both repeat signs and sections, published songs in both languages, and at least one draft.
5. **No parked songs.** No demo song sets `parked`.
6. **Validity** (the old validator's rules):
   - Every entry has at least one note.
   - Note names and times come from the type unions.
   - `note: 'rest'` goes with a time ending in `Rest`, and only then.
   - `phrases` are ascending, in-range entry indices.
   - Repeat signs sit on bar boundaries. Bar length comes from the time signature, and each entry's length from its first note's time, as in the old `findBarEnds`.
7. **Hungarian copies are exact.** Each song object is the old file's object, value for value. Property order may differ. The tests pin each one with a fingerprint (canonical JSON, FNV-1a).
8. **English songs** match the data below exactly.

### Twinkle, Twinkle, Little Star (`en/twinkle-twinkle-little-star.ts`)

```
title: 'Twinkle, Twinkle, Little Star'   key: 'twinkle-twinkle-little-star'
time: '4/4'   bpm: 90   isChristmas: false   published: true
tags: ['Children', 'Easy']   origin: 'English'   locale: 'en'
phrases: [6, 13, 20, 27, 34, 41]
verses: ['When the blazing sun is gone,\nWhen he nothing shines upon,\nThen you show your little light,\nTwinkle, twinkle, all the night.']
```

There are 42 entries, one note each. Melody lines use `<note>:<time>`, where `q` = `fourth`, `h` = `half`, `e` = `eighth` and `q.` = `dottedFourth`. Each note carries the matching lyric as `lyrics`:

| Line | Notes | Lyrics |
|---|---|---|
| L1 | `c1:q c1:q g1:q g1:q a1:q a1:q g1:h` | `Twin -` `kle` `twin -` `kle` `lit -` `tle` `star,` |
| L2 | `f1:q f1:q e1:q e1:q d1:q d1:q c1:h` | `How` `I` `won -` `der` `what` `you` `are!` |
| L3 | `g1:q g1:q f1:q f1:q e1:q e1:q d1:h` | `Up` `a -` `bove` `the` `world` `so` `high,` |
| L3 | (same notes) | `Like` `a` `dia -` `mond` `in` `the` `sky.` |
| L1 | (same notes) | as L1 |
| L2 | (same notes) | as L2 |

`'Twin -'` with a space and hyphen marks a syllable that continues, as in the old files. Entries have only `notes`.

### Ode to Joy (`en/ode-to-joy.ts`)

```
title: 'Ode to Joy'   key: 'ode-to-joy'
time: '4/4'   bpm: 100   isChristmas: false   published: true
tags: ['Classical', 'Easy']   origin: 'German'   artist: 'Ludwig van Beethoven'
```

There's no `locale`, `phrases` or `verses`, and no lyrics. It has 62 entries, one note each, in the same notation:

| Part | Entries | Notes |
|---|---|---|
| A | 0–14 | `e1:q e1:q f1:q g1:q g1:q f1:q e1:q d1:q c1:q c1:q d1:q e1:q e1:q. d1:e d1:h` |
| A' | 15–29 | `e1:q e1:q f1:q g1:q g1:q f1:q e1:q d1:q c1:q c1:q d1:q e1:q d1:q. c1:e c1:h` |
| B | 30–46 | `d1:q d1:q e1:q c1:q d1:q e1:e f1:e e1:q c1:q d1:q e1:e f1:e e1:q d1:q c1:q d1:q g:h` |
| A' | 47–61 | same notes as entries 15–29 |

Entry flags, with no other flags anywhere:

- `0`: `sectionStart: true, sectionLabel: 'A'`
- `15`: `sectionStart: true, sectionLabel: "A'"`
- `30`: `startsRepeat: true, sectionStart: true, sectionLabel: 'B'`
- `47`: `sectionStart: true, sectionLabel: "A'"`
- `61`: `endsRepeat: true`

## Design

### Files

| File | Content |
|---|---|
| `src/app/music/types.ts` | Done (Behavior 1). Do not edit. |
| `src/app/music/demo/demo-songs.ts` | Stub in place; keep its exports and types. `export type SongFolder = Lang \| 'shared';` and `export const DEMO_SONGS: Readonly<Record<SongFolder, readonly Song[]>>`. Import the six songs as default imports and list them as in Behavior 2. |
| `src/app/music/demo/hu/<key>.ts` | Four copied songs (below). |
| `src/app/music/demo/en/<key>.ts` | Two songs from this spec. |

Every song file has the same shape:

```ts
import { Song } from '../../types';

const song: Song = {
  // fields
};

export default song;
```

The file name is the song key plus `.ts`.

Why:

- Default exports and the `const song` shape match the old files, so milestone 3's import script and later copies stay mechanical.
- Annotating with `: Song`, rather than `satisfies`, gives the store a plain `Song` and makes type errors point at the field.
- Kebab-case file names follow the Angular style and make the file match its key.

### Copying the Hungarian songs

Open only these four files in the old repo, `~/dev/song-library/src/music/hu/`:

- `tavaszi_szel_vizet_araszt.js`
- `tavaszi_szel_vizet_araszt_ketszolamu.js`
- `mennybol_az_angyal.js`
- `en_elmentem_a_vasarba_felpenzzel.js`

For each one:

1. Copy the whole object literal unchanged. Keep every field, value, lyric and flag, including `published: false` on `en-elmentem-…`.
2. Add the `import`, change `const song = {` to `const song: Song = {`, and keep `export default song;`.
3. Run Prettier.

Do not fix, tidy or "improve" the data. The fingerprint tests fail on any change.

Do not open any other file in the old repo, especially not `src/music/en/*`, `midi/`, `src/data/` or `scripts/`.

### Key decisions

- **`shared` stays empty but exists.** The store's language rule (the language's songs plus the shared ones) is feature 4's job, and its tests use fakes.
- **Two Tavaszi szél songs with the same title.** This is as in the old app. The plain one is the friendly demo, and the two-part one is the only faithful source of chords and sections.
- **Ode to Joy is the only `en` song without lyrics.** It's simplified: bar 12 ends `c1 d1 g:h` without Beethoven's early entry.
- **A public-repo guard.** `tests/scaffold/demo-songs-public.test.mjs` fails if:
  - the demo folder holds files other than the six songs, the index and its spec, or
  - any file under `src/` or `public/` mentions Beth's Notes or is a MIDI file.

## Test plan

- `src/app/music/types.spec.ts`: mostly compile-time, because `ng test` type-checks spec files. It sets every old field to its old type, checks the note-name and note-time unions are complete, and uses `@ts-expect-error` for values the types must reject. It passes already, since the types are in place.
- `src/app/music/demo/demo-songs.spec.ts`:
  - the exact folders and keys,
  - unique keys and a count of 4 to 6,
  - coverage (Behavior 4),
  - no `parked`,
  - the validator rules,
  - repeats on bar boundaries,
  - fingerprints and entry counts for the four Hungarian copies,
  - `toEqual` against the full expected objects for the two English songs.
- `tests/scaffold/demo-songs-public.test.mjs` (node:test): the demo folder's exact file list and the Beth's Notes / MIDI guard.

Before implementation, 11 tests in `demo-songs.spec.ts` and the folder test in the node file fail. A trial implementation, built from this spec and then removed, passed all of them.

## Acceptance criteria

- [ ] `npm test` passes, including `types.spec.ts` and `demo-songs.spec.ts`, with no spec file edited.
- [ ] `node --test tests/scaffold/demo-songs-public.test.mjs` passes.
- [ ] `npm run lint` passes with no new problems. `HEAD` lints clean, so any error or warning is new.
- [ ] `npm run build` passes.
- [ ] `npx prettier --check src/app/music tests/scaffold` passes.
- [ ] `git status` shows only:
  - the six song files,
  - `demo-songs.ts`,
  - the files this spec added: `types.ts`, the two specs, the node test, this spec and the README status line,
  - a Prettier-only reformat of `tests/scaffold/repo.test.mjs` and `tests/scaffold/spa-fallback.test.mjs`. Both were already unformatted at `HEAD`, so the Prettier check above could not pass without it.
- [ ] Nothing else was copied from the old repo (`git diff --stat` and `git status` show no other new files).
