# Row layout

Status: done

Milestone 1, feature 6. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Previous feature: [05-song-list.md](05-song-list.md).

## Goal

Port the old app's `computeRows` (`~/dev/song-library/src/print/layout.ts`), the framework-free function that turns a song's entries into rows: it finds bar ends from the time signature, packs entries or whole bars into rows of a given length, honours forced row starts, and decides which side a solo middle C is drawn on. The score page (feature 8) and the entry renderer (feature 7) build on it, and print (milestone 5) reuses it unchanged.

Both print sizes are supported, `a4` and `a5`. A4 is the reference layout; the viewer will default to it (feature 8 decides that, not this function).

The old `tests/printLayout.test.ts` carries over unchanged in meaning (plan: "Carry the tests").

## Non-goals

- Pagination, page geometry, first-page row counts and the content box (`PAGE_SIZES`, `FIRST_PAGE_ROWS`, `contentBoxPx`, `src/print/pagination.ts`). They belong to milestone 5. Only `DEFAULT_ROW_LENGTH` and the `PrintSize` type are ported now.
- Any component, rendering, or choosing a default size. Features 7 and 8.
- Changing the behaviour, even where it looks odd (for example an entry is timed by its first note only, and editing mode ignores `rowLength` and forced row starts). This is a port.
- Any change to `src/app/music/` (types, demo songs, store).

## Behavior

`computeRows(song, { size, editing = false })` returns `{ rows: Row[]; barEndIndices: Set<number> }`. `Row` is `Bar[]` and `Bar` is `Entry[]` from `src/app/music/types.ts`; every group (`Bar`) in the result holds exactly one entry.

1. **Durations** in beats of a quarter: `full` 4, `half` 2, `dottedHalf` 3, `fourth` 1, `dottedFourth` 1.5, `eighth` 0.5, `dottedEighth` 0.75, `sixteenth` 0.25, `halfRest` 2, `dottedHalfRest` 3, `fourthRest` 1, `dottedFourthRest` 1.5, `eighthRest` 0.5. Anything else counts as 1.
2. **Bar ends.** `song.time` is `"<count>/<unit>"`. Walk the entries, adding the duration of each entry's **first** note divided by `4 / unit`. When the running total reaches `count` or more, or the entry has `endsBar`, its index is a bar end and the total resets to 0. An unfinished last bar has no bar end. `barEndIndices` is returned in both modes.
3. **Middle C side.** An entry is a solo middle C when its non-rest notes are exactly one note, `c`. A run of consecutive solo middle C entries (entries with no played notes, such as rests, are skipped and do not break the run) gets one side, from the first played note after the run that is not a solo middle C: `right` if that note is left of middle C in `TINE_NOTES` (index below 8), otherwise `left`. If no played note follows, the side is `right`. Chords containing `c` are not solo. The side is set as `middleCSide` on the **copy** of the entry in the result; other entries keep whatever `middleCSide` they had.
4. **Copies.** Every entry in `rows` is a shallow copy (`{ ...entry }`) of the input entry. The input song and its entries are never changed.
5. **Editing mode** (`editing: true`): one row per bar, split at the bar ends of rule 2. `rowLength`, `breakAfterBar` and `forcedRowStart` are ignored.
6. **Print mode** (`editing` false):
   - **Row length** is `song.rowLength`, or else `DEFAULT_ROW_LENGTH[size]` (`a4`: 5, `a5`: 4).
   - **Weight.** An entry whose notes are all `rest` weighs 0.5; any other entry weighs 1. A row's weight is the sum.
   - **Sections.** An entry whose `forcedRowStart` includes `size` starts a new section, unless it is the first entry (no empty section). Steps below run per section, so rows never span or merge across a forced start.
   - **Packing**, when `breakAfterBar` is not `false` (the default): group the section's entries into bars by the bar ends (a trailing partial bar is its own bar). Add whole bars to the current row; when the row is non-empty and the row's weight plus the bar's weight would exceed the row length, start a new row first.
   - **Packing**, when `breakAfterBar === false`: add entries one at a time; before adding, if the current row's weight is already at least the row length, start a new row.
   - **Split oversized rows.** A packed row heavier than the row length is split into `ceil(weight / rowLength)` rows of near-equal entry count; the first `count % n` rows get one extra entry.
   - **Merge short rows.** Going in order, a row is appended to the previous row when their combined weight is at most the row length.
7. **`TINE_NOTES`** is exported: the 17 tines left to right, `d2 b1 g1 e1 c1 a f d c e g b d1 f1 a1 c2 e2`, middle C at index 8. Feature 7 uses it.

## Design

### Files

New folder `src/app/print/`. Stubs are in place so the specs compile; keep their exports and signatures and replace the bodies.

| File | Content |
|---|---|
| `page-sizes.ts` | `export type PrintSize = 'a4' \| 'a5'` and `export const DEFAULT_ROW_LENGTH: Record<PrintSize, number> = { a4: 5, a5: 4 }`. Nothing else from the old `pageSizes.js`. |
| `layout.ts` | `TINE_NOTES`, `computeRows`, and a re-export of `PrintSize` (the old module exported it from `layout`, and milestone 5 code expects that). Private helpers as in the old file. |
| `page-sizes.spec.ts`, `layout.spec.ts` | The tests. Do not edit them. |

```ts
// layout.ts
export type { PrintSize } from './page-sizes';
export const TINE_NOTES: string[];
export function computeRows(
  song: Song,
  opts: { size: PrintSize; editing?: boolean },
): { rows: Row[]; barEndIndices: Set<number> };
```

### Key decisions

- **Port the old code nearly line for line.** It is short, tested and framework-free. Keep its helper split (`findBarEnds`, `assignMiddleCSides`, `editingRows`, `splitSections`, `groupBars`, `packByBar`, `packByEntry`, `splitOversized`, `mergeShort`, `packSection`) so milestone 5 can diff against the old file. A trial port of the old code passed all 155 tests.
- **Adapt only to this repo's tooling**:
  - TypeScript module instead of `pageSizes.js` (the old file was JS only so a Node script could import it; that script returns in milestone 6, and plain TS is fine for it then).
  - kebab-case file name `page-sizes.ts`, as Angular names files.
  - The old `interface MakeEntry { (idx: number): Entry }` fails lint here (`@typescript-eslint/prefer-function-type`); write `type MakeEntry = (idx: number) => Entry`.
  - Prettier style (2 spaces, single quotes, width 100): run `npx prettier --write src/app/print`.
- **`src/app/print/`, not `src/app/music/`.** It mirrors the old `src/print/`, and milestone 5 adds pagination and page sizes next to it. The music folder holds song data and storage.
- **`PrintSize` lives in `page-sizes.ts`** and `layout.ts` re-exports it, so `page-sizes.ts` does not import `layout.ts` (no cycle).

## Test plan

- `src/app/print/layout.spec.ts`:
  - The first four `describe` blocks are the 12 cases of the old `tests/printLayout.test.ts`, same inputs and expectations (only the formatting and the `Row` type in `rowSizes` changed): bar ends, `endsBar`, editing rows, size default row length, song `rowLength`, whole-bar packing, even split, rest weight, size-specific forced start, middle C run sides, trailing middle C, no mutation.
  - `computeRows: port details` (14 cases) pins what the old cases leave open: `TINE_NOTES`, 3/4, 6/8 and half-note bar ends, no bar end for an unfinished bar, timing by first note, bar packing vs entry packing, uneven split, merging after a split, no merge across a forced start, forced start on entry 0, editing ignores forced starts and `rowLength`, one entry per group as copies, chords with C are not solo, rests don't break a middle C run, a C with a rest in the same entry is solo.
- `src/app/print/page-sizes.spec.ts`: the `DEFAULT_ROW_LENGTH` case of the old `tests/pageSizes.test.ts`.

Before implementation, the 27 tests in these two files fail (the stubs throw or hold placeholder values) and the other 128 pass.

## Acceptance criteria

Baseline at `HEAD` (checked): `npm test` 128 passed; `npm run lint` "All files pass linting."; `npm run build` passes; `npm run test:scaffold` 24 passed; `npx prettier --check src tests` clean.

- [ ] `npm test` passes: 155 tests, with no spec file edited.
- [ ] `npm run lint` passes with "All files pass linting." (clean at `HEAD`, so any error or warning is new).
- [ ] `npm run build` passes.
- [ ] `npm run test:scaffold` passes (24 tests).
- [ ] `npx prettier --check src tests` passes. `docs/` is not formatted at `HEAD`; leave it out.
- [ ] `git status` shows only: the four files in `src/app/print/`, this spec, and the status line in `README.md`.
- [ ] Nothing besides `computeRows`, its helpers, `TINE_NOTES`, `PrintSize` and `DEFAULT_ROW_LENGTH` is brought over from the old repo (no pagination, page geometry or Vue code).
