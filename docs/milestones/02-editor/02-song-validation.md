# Song validation

Status: done

Milestone 2, feature 2. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Behaviour reference: the old app's `scripts/lib/validate-song.mjs` and `tests/validateSong.test.ts` in `~/dev/song-library`.

## Goal

Port the old validator to a plain TypeScript function, `validateSong(song: unknown)`, that returns lists of errors and warnings, plus its helper `findDuplicateKeys`. It has no Angular or browser dependency, so the editor (feature 5) and the milestone 6 command-line scripts can both call it.

How feature 5 uses it (agreed with the user, recorded here so the shape fits): **errors block saving; warnings are shown but do not block.**

## Non-goals

- Calling the validator anywhere. Feature 5 runs it before `store.save` and shows the result; the store keeps saving any `Song` it is given.
- Translating messages. They stay English and technical, exactly as in the old app (see Key decisions).
- New rules. Only the old rules are ported, unchanged in meaning. No checks on bar lengths, repeat pairing, kalimba range, lyrics content, or key uniqueness against the store.
- `NOTE_DURATIONS` from the old module. It is not used by the validator; `src/app/print/layout.ts` already has its own `DURATIONS`. Milestone 6 can export one if a script needs it.
- The old file-scanning CLI (`scripts/validate-songs.mjs` and the "real song library" test over song files). The demo songs are checked through `DEMO_SONGS` instead; private songs are checked in milestone 6.
- Any change to `types.ts` or `src/app/music/demo/`.

## Behavior

`validateSong(song: unknown): SongValidation`, where `SongValidation = { errors: string[]; warnings: string[] }`.

1. **Message format.** Every message is `'<path>: <text>'`. Paths are `song`, a song field name (`title`), or `entries[i]`, `entries[i].<field>`, `entries[i].notes[j]`, `entries[i].notes[j].<field>`.
2. **Not a song.** If `song` is not a plain object (`null`, `undefined`, an array such as a legacy bare-array export, a string, a number), the result is exactly `{ errors: ['song: expected a song object'], warnings: [] }`, and nothing else is checked.
3. **Field rules** (`<field>: expected <description>` on failure):

   | Rule | Passes when | Description |
   |---|---|---|
   | nonEmptyString | string with non-whitespace content | `non-empty string` |
   | string | string | `string` |
   | boolean | boolean | `boolean` |
   | time | string matching `/^\d+\/\d+$/` | `'N/N'` |
   | positiveNumber | number > 0 | `number > 0` |
   | positiveInteger | integer > 0 | `positive integer` |
   | number | number | `number` |
   | stringArray | array, every item a string | `array of strings` |
   | integerArray | array, every item an integer | `array of integers` |
   | side | `'left'` or `'right'` | `'left' or 'right'` |
   | rowStarts | array, every item `'a4'` or `'a5'` | `array of 'a4'/'a5'` |

4. **Song fields.**
   - Required (checked even when missing or `undefined`): `title` nonEmptyString, `key` nonEmptyString, `time` time, `isChristmas` boolean, `published` boolean.
   - Optional (checked only when not `undefined`): `parked`, `bookletExclude`, `breakAfterBar`, `debugPrint` boolean; `subtitle`, `artist`, `origin`, `locale` string; `bpm` positiveNumber; `rowLength` positiveInteger; `tags`, `verses` stringArray; `phrases` integerArray.
   - `entries` must be a non-empty array, else the error `entries: expected a non-empty array`. Otherwise each entry is checked (point 5).
5. **Entries.** An entry that is not a plain object gives `entries[i]: expected an object` and nothing more for it. Otherwise:
   - `notes` must be a non-empty array, else `entries[i].notes: expected a non-empty array`; otherwise each note is checked (point 6).
   - Optional fields: `hidden`, `endsBar`, `startsRepeat`, `endsRepeat`, `sectionStart` boolean; `sectionLabel` string; `extraBottomMargin` number; `middleCSide` side; `forcedRowStart` rowStarts.
6. **Notes.** A note that is not a plain object gives `<path>: expected an object`. Otherwise:
   - `note` not one of `NOTE_NAMES`: error `<path>.note: unknown note <JSON of the value>` (e.g. `unknown note "f2"`; a missing value prints `undefined`).
   - `time` not one of `NOTE_TIMES`: error `<path>.time: unknown time <JSON of the value>`.
   - Both known, but a rest with a non-rest time or a note with a time ending in `Rest`: **warning** `<path>.time: <time> does not match note <note>`.
   - `lyrics` present and not a string: error `<path>.lyrics: expected string`.
7. **Unknown fields** are warnings, `<path-prefix><field>: unknown field`, for song fields outside the lists in point 4 (plus `entries`), entry fields outside point 5 (plus `notes`), and note fields other than `note`, `time`, `lyrics`.
8. **Phrases.** Only when `phrases` is an array of integers and `entries` is an array: if any index is `< 0` or `>= entries.length`, one warning `phrases: index out of range (0..<entries.length - 1>)`; otherwise, if the list is not strictly ascending, one warning `phrases: not strictly ascending`. Never both.
9. **Order and completeness.** All problems are reported, not just the first. Errors come in this order: required song fields, optional song fields, `entries`, then each entry in index order (its notes first, then its own fields). Warnings: unknown song fields, then per entry (note warnings, then unknown entry fields), then phrases.
10. **Purity.** The input is never changed. Each call returns new arrays.

`NOTE_NAMES: readonly NoteName[]` lists the 17 tines plus `rest`; `NOTE_TIMES: readonly NoteTime[]` lists the 13 times. They match `types.ts` exactly.

`findDuplicateKeys(items: readonly { key: string }[]): string[]` returns each key that occurs more than once, once each, sorted. Extra properties on the items are ignored.

The demo songs all validate with no errors and no warnings (checked with the old validator before writing this spec).

## Design

### Files

| File | Change |
|---|---|
| `src/app/music/validate-song.ts` | New. A stub with the final exports and signatures is in place; replace the bodies, fill the two arrays, and remove the file-wide `eslint-disable` and the "Stubs only" comment. |
| `src/app/music/validate-song.spec.ts` | New tests. Do not edit. |

```ts
// validate-song.ts
export interface SongValidation { errors: string[]; warnings: string[]; }
export const NOTE_NAMES: readonly NoteName[];
export const NOTE_TIMES: readonly NoteTime[];
export function validateSong(song: unknown): SongValidation;
export function findDuplicateKeys(items: readonly { key: string }[]): string[];
```

Port the old module's structure: a `RULES` table of `[test, description]` pairs, field tables for required song, optional song and optional entry fields, the known-field sets built from them, and `checkFields`, `warnUnknown`, `checkNote`, `checkEntry`, `checkPhrases` helpers. Keep the helpers module-private. Read fields through bracket access on `Record<string, unknown>` (the repo has `noPropertyAccessFromIndexSignature`). Type `NOTE_NAMES`/`NOTE_TIMES` as `readonly NoteName[]`/`readonly NoteTime[]` so a typo fails to compile. Add a short comment on each that it must stay in sync with `types.ts`.

### Key decisions

- **Location `src/app/music/`, next to `types.ts`.** It is song-model logic with no framework dependency, like `types.ts`. Milestone 6 scripts import it directly.
- **`song: unknown`, not `Song`.** The validator exists to check data whose shape is not trusted (local edits, imports, editor drafts). `Song` values are accepted as they are.
- **Messages stay as in the old app, in English.** Feature 5 shows them as a list under a translated heading ("This song can't be saved" / its Hungarian). The paths are precise and the editor is meant to produce valid songs, so these messages should rarely appear; translating them would mean a message-code layer the old app never needed. The exact texts are pinned by tests so feature 5 and milestone 6 can rely on them.
- **Unknown fields are warnings.** As in the old app; with the agreed rule this means a stray field never blocks saving.
- **`findDuplicateKeys` is ported too.** It is part of the old module and its tests; feature 14 (unique keys) and milestone 6 can use it.
- **Demo songs are checked for warnings too.** They validate clean today, so any warning in a demo song is a regression worth catching.

## Test plan

`src/app/music/validate-song.spec.ts` (57 tests):

- **Ported from `validateSong.test.ts`**, same cases and meaning: `NOTE_NAMES`/`NOTE_TIMES` contents; the minimal and the full valid song; the error table (each case reports its path); the legacy bare array; the message format; the four warning cases; `findDuplicateKeys`.
- **Added:**
  - `null`, `undefined`, zero `bpm` and a non-object note in the error table;
  - every problem reported, in order (Behavior 9);
  - the exact old message texts for each rule and for the warnings;
  - phrases not checked when `entries` is not an array;
  - a typed `Song` validates clean and is not changed; each call returns fresh arrays;
  - `findDuplicateKeys([])`;
  - each demo song (through `DEMO_SONGS`) gives no errors and no warnings, and the demo keys are unique. This replaces the old "real song library" tests.

Before implementation, 56 of 57 tests in the new file fail with `Not implemented` or on the empty stub arrays (the one passing test only checks that demo songs exist). The full suite: 56 failed, 343 passed (399). A trial port of the old module, then removed, passed all 399 and linted clean.

## Acceptance criteria

- [ ] `npm test` passes: 399 tests, with no spec file edited.
- [ ] `npm run lint` passes. `HEAD` lints clean ("All files pass linting."), so any error or warning is new.
- [ ] `npm run build` passes.
- [ ] `npm run test:scaffold` passes (31 tests).
- [ ] `npx prettier --check src tests` passes.
- [ ] `validate-song.ts` imports nothing but `./types` (no Angular, no browser globals).
- [ ] `git status` shows only `src/app/music/validate-song.ts`, `src/app/music/validate-song.spec.ts`, this spec, and the status line in `README.md`.
