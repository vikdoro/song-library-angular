# Milestone 1: Song list and score viewer

Features in build order. The plan is in [../../plan.md](../../plan.md). "Old app" means `~/dev/song-library`.

## 1. Scaffold and deploy

Status: done

An empty Angular app with lint, Vitest and a build that is live on Cloudflare Pages.

**Done when**

- `build`, `lint` and `test` all pass from a clean checkout.
- The deployed URL serves the app, and reloading a deep link does not give a 404.

**Depends on:** nothing

## 2. Language routes and interface text

Status: done

Routes live under `/:lang(hu|en)`, and interface text comes from a Hungarian and English dictionary.

**Done when**

- `/` and unknown paths redirect to `/en`.
- A placeholder page shows Hungarian text under `/hu` and English text under `/en`.

**Depends on:** 1

## 3. Song types and demo songs

Status: done

The old `Song` types are ported unchanged, and four to six public-domain demo songs are added as TypeScript files.

**Done when**

- The demo songs type-check against `Song` and have unique keys.
- A test confirms the set covers Hungarian and English, songs with and without lyrics, and at least one with repeats and sections.

**Depends on:** 1

## 4. Song store

Status: done

One store lists and reads songs by language from a demo source, behind an interface that also covers save, create and delete.

**Done when**

- Listing `hu` or `en` returns that language's songs plus the shared ones, and a key from the other language still opens (the cases in the old `musicIndex.test.ts`).
- A test swaps in a fake source and the store works without other changes.
- The demo source's save, create and delete fail with a clear "not supported yet" error.

**Depends on:** 3

## 5. Song list

Status: done

The page at `/:lang` lists published songs, then drafts under their own heading, laid out like the old app's former `Songs.vue` (commit `da96e70^`).

**Done when**

- Published and draft songs from a mocked store appear in the right groups, and the drafts heading is hidden when there are none.
- Each row links to `/:lang/song/<key>`, including keys with spaces.

**Depends on:** 2, 4

## 6. Row layout

Status: done

The old `computeRows` logic is ported: bar ends, row packing, forced row starts and middle C sides.

**Done when**

- The old `printLayout.test.ts` cases pass, unchanged in meaning.

**Depends on:** 3

## 7. Entry rendering

Status: done

A component draws one entry: the tine layout, thumb columns with note names and numbers, duration signs, lyrics, rests, glissando and hidden entries.

**Done when**

- Component tests cover a left note, a right note, a chord, a glissando, a rest, a hidden entry and an entry with lyrics.
- Those fixtures look the same as the old app's `KalimbaEntry` side by side.

**Depends on:** 3, 6

## 8. Score page

Status: done

The route `/:lang/song/:key` shows a read-only score: title and subtitle, time signature, rows, bar lines, repeat signs and extra verses.

**Done when**

- A fixture song renders the expected rows, bar lines, final double bar, repeat signs and verses.
- Clicking a song in the list opens its score, and an unknown key shows a "not found" message with a link back.

**Depends on:** 4, 5, 6, 7

## 9. Parity check and release

Status: done

The demo songs are compared with the old app at phone and desktop width, differences are fixed, and the result is deployed.

**Done when**

- Every demo song matches the old app's read-only rendering at both widths.
- The live site shows the list and every score in both languages.

**Depends on:** 8
