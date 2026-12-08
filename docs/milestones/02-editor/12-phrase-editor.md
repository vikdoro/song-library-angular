# Phrase editor

Status: done

Milestone 2, feature 12. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [07-insert-and-delete-entries.md](07-insert-and-delete-entries.md) (`phrases` already follows inserts and deletes), [09-song-details.md](09-song-details.md) (the header blocks and their caps), [10-inline-lyrics.md](10-inline-lyrics.md) and [11-apply-clear-and-shift-lyrics.md](11-apply-clear-and-shift-lyrics.md) (`LyricsInput`, `applyLyrics`, `EntryFlags`, the Lyrics block). Behaviour reference, read-only, in `~/dev/song-library`: `src/pages/KalimbaPrintSong.vue` (`detectPhrases` and its call in `applyLyrics`, `phraseStartSet`, `isPhraseStart`, `togglePhraseBreak`, the "Phrase break before" checkbox, the `.phrase-start` class and rule, `isSyllableContinuation`, `syllableDisplayText`, `buildPhraseText`, `phraseEditorLines`, the `watchEffect` that skips the focused textarea, `onPhraseEditorKeydown`, `applyPhraseLines`, `syncGutterScroll`, the `.phrase-editor-*` styles).

## Goal

`song.phrases` holds the index of each phrase's last entry. In edit mode the Lyrics block gets the old phrase box first: one line per phrase, built from the syllables, with a gutter of line numbers and character counts. Enter splits a line at a word gap and Backspace joins a line to the one before; each moves the phrase ends in the draft. Nothing else changes the text. The panel gets "Phrase break before", which adds or removes the break before the selected entry. In edit mode, every phrase start except the first gets the old orange mark on the score. Apply lyrics also detects phrases when the song has none, as in the old app.

## Decisions

- **Pure functions in `src/app/editor/song-phrases.ts`** (stub now): the text, the starts, the toggle, the line edits and detection. The component only wires events to them. The text edits (`splitPhraseLine`, `joinPhraseLine`) are pure too, so the Enter and Backspace rules are tested without a DOM.
- **The phrase box goes first inside `app-lyrics-input`**, above the raw-lyrics textarea, as in the old `.edit-lyrics-row`. No new header button and no new block. The box shares the Lyrics block's existing cap (30vh, or 20vh with the panel open), so the header can never be taller than it already could be with Details open.
- **Height budget, measured in Chrome with a trial implementation (since removed), on `twinkle-twinkle-little-star`:**
  - **375 × 667.** The header with no block ends at 158 px, as before. With Lyrics open, the block reaches its 200 px cap (226 px of content: box 132, raw textarea and buttons 86, gap 8) and scrolls 26 px inside itself. The header ends at 366 px. With the panel open too, the block is capped at 133 px and shows the whole phrase box (132 px). The raw textarea is reached by scrolling the block. The header ends at 299 px and the panel starts at 334 px, so **35 px of score show**, the same as Details with the panel (feature 9/11). Feature 11's Lyrics block left 82 px only because it was 86 px tall, below its cap.
  - **This is accepted, as for Details.** Both blocks are opened on purpose. Escape or Close hides the panel, and the toggle hides the block. A smaller phrase box (or a lower cap) would leave 3–4 lines visible, too few to edit phrases. `scrollWidth` stays 375 with the block and the panel open.
  - **1280 × 800.** The block is 187 px with no inner scroll (box 132, then the raw textarea and both buttons on one line). The header ends at 315 px, or 288 px with the panel; the panel starts at 506 px, leaving 218 px of score.
- **Box height 132 px** outside the border (`box-sizing: border-box`, so 130 px inside: six 20 px lines plus 5 px padding at the top and bottom, where the old box had 6 px; the old box was 180 px). With 6 px the text needs 132 px and scrolls 2 px. Twinkle's six phrases fit exactly. It also fits the 133 px cap that applies with the panel open on a 667 px phone.
- **No wrapping in the box** (`wrap="off"`). A wrapped line would knock the gutter's numbers out of line. At 375 px the box is 217 px wide, about 25 monospace characters, so long phrases scroll sideways. The gutter gets 26 px of bottom padding, so it can scroll as far as the textarea when a horizontal scrollbar takes height.
- **Typing never changes the text.** keydown alone does not catch paste, cut, drop, undo, autocorrect or phone keyboards (which often send `Unidentified` / `Process` and then input events). Four layers:
  1. `keydown`: Enter splits and Backspace joins, both prevented. These keys pass: ArrowLeft/Right/Up/Down, Home, End, PageUp, PageDown, Tab, and any key with Ctrl or Meta (copy, select all). Everything else is prevented, as in the old app. Unlike the old app, Ctrl/Meta keys are let through, so copy works; the layers below stop paste, cut and undo.
  2. `beforeinput`: always prevented. `insertLineBreak` and `insertParagraph` split, `deleteContentBackward` joins; this is how phone keyboards send Enter and Backspace.
  3. `paste`, `cut`, `drop`: prevented.
  4. `input`: a safety net for changes that cannot be cancelled (composition on Android). If the value differs from the expected text, the expected text is put back and the cursor goes to `min(selectionStart, length)`.
- **The box's text follows the draft, except while it has focus** (old `watchEffect`). While the box has focus it keeps its own text (set on focus and after each edit), and the gutter counts those lines. On blur the box shows the draft's text again. This keeps the cursor from jumping. The box is not bound with `[value]`: an effect writes `value` only while it has no focus.
- **Rules kept from the old app, with small fixes, each recorded in Behavior:**
  - Enter looks for a space after the cursor **only on the cursor's line**. The old app could split a later line.
  - A phrase end on a chord breaks the text **after the chord's last note**, not after each note.
  - The phrase-end lists never repeat an entry. Two lines ending in one chord used to give `[1, 1]`, which the validator warns about.
  - "Phrase break before" **does nothing and is disabled** where the old one silently did nothing: entry 0, a song without phrases, an entry after the last phrase end, and the entry right after the last end (the old app inserted a duplicate end there).
  - Everything else is as in the old app, quirks included: a phrase end on a rest does not break the text, Backspace anywhere on a line joins it to the previous one, Enter right after or right before a line break does nothing (at the very start or end of the whole text it splits off the first or last word, Behavior 9), and Clear lyrics keeps the phrases (so the box shows empty lines).
- **Detection on Apply**: new `applyLyricsAndPhrases` (in `song-phrases.ts`) is `applyLyrics`, plus `detectPhrases` when the song has no phrases (missing or `[]`). `applyLyrics` itself is unchanged, so feature 11's tests stand. `LyricsInput.apply()` calls the new function. When nothing is detected, there is no `phrases` key, never `[]`.
- **"Phrase break before" goes in the flags row**, as the seventh `label.editor-flag` after Hidden (`data-flag="phraseBreak"`), where the old app had it. It is a song edit, so it is not one of `FLAG_BOXES`. It is its own label in `entry-flags.html`, using `EntryFlags.shift`'s pattern (`draft.update(song => togglePhraseBreak(song, index))`).
- **The marks**: `.entry-wrapper.phrase-start` (old rule: `border-left: 3px solid #e67e00; margin-left: 2px`) goes in `score-page.editing.scss`, which grows from 2.9 to about 3.1 kB. `score-page.scss` is not touched. The marks only show in edit mode, because the set is empty without a draft.
- **Interface text** (new keys, added after `editor.shift-lyrics-forward`):

| Key                   | en                    | hu                    | Use                              |
| --------------------- | --------------------- | --------------------- | -------------------------------- |
| `editor.phrases`      | `Phrases`             | `Frázisok`            | the box's `aria-label`           |
| `editor.no-lyrics`    | `No lyrics yet`       | `Még nincs dalszöveg` | the box's placeholder (old text) |
| `editor.phrase-break` | `Phrase break before` | `Frázishatár előtte`  | the checkbox label (old text)    |

- **TypeScript lib is ES2022**: no `toSpliced`, `toSorted`, `with` or `findLast`. Copy, then `splice`.

## Non-goals

- Any use of phrases outside the editor (print, the player).
- Typing or correcting lyrics in the phrase box. Syllables are edited in the syllable field (feature 10) or by Apply.
- Undo, re-detecting phrases on demand, and a confirm on Clear.
- Changing `applyLyrics`, `SongDraft`, `entry-list.ts`, `score-page.scss`, `src/app/music/**` or the read-only DOM.

## Behavior

### Pure functions (`src/app/editor/song-phrases.ts`)

None of them mutates its input (the tests deep-freeze it). An edit returns a new song with every other field kept, or the input itself when nothing changes. Empty phrases are a missing key, never `[]`. "Non-rest notes" means every note whose `note` is not `'rest'`, entries in order and notes in order within an entry, each with its entry index.

1. `isSyllableContinuation(s)`: true when `s.trimEnd()` ends with `' -'`, or ends with `'-'` and is longer than 1 character. Examples: `'Dash -'`, `'to - '`, `'one-'` true; `'-'`, `'star,'`, `''`, `'_'` false.
2. `phraseText(song)`: `''` when there are no non-rest notes. Otherwise walk the non-rest notes. A syllable that is missing, `''` or `'_'` adds nothing. A continuation adds its text to the current word (the trimmed syllable less a final `' -'`; a hyphen without a space before it stays). Any other syllable ends the word, and the word goes onto the line. After the **last non-rest note of an entry** whose index is in `phrases`, the pending word goes onto the line and the line is closed, even when empty. At the end, a pending word or a non-empty line is added. Lines are joined with `'\n'`. Ends on rests are never reached. Examples are in the tests, among them TWINKLE (`[6, 11]`) → `'Twinkle twinkle little star,\nHow I wonder'`, and `[null, null]` with `[0, 1]` → `'\n'`.
3. `phraseStarts(phrases)`: a `Set` of `end + 1` for every end but the last; empty for missing, empty or one-end phrases.
4. `canTogglePhraseBreak(song, index)`: true when `index` is in `phraseStarts(song.phrases)`. Otherwise it is true only when `index` is an integer with `0 < index < entries.length`, some end is `>= index - 1`, and `index - 1` is not an end.
5. `togglePhraseBreak(song, index)`: the input when `!canTogglePhraseBreak`. On a phrase start, it removes the end `index - 1`. Otherwise it inserts `index - 1` before the first end `>= index - 1`.
6. `setPhraseLines(song, lines)` (old `applyPhraseLines`): the input when there are no non-rest notes. The target word count of each line is `line.trim().split(/\s+/).length`, or 0 for a blank line. Walk the non-rest notes and skip missing, `''` and `'_'` syllables. Each non-continuation adds a word. When the current line is not the last and its count is reached, the note's entry index is recorded as an end, and the walk moves to the next line with a count of 0. Finally the entry of the last non-rest note (with or without a syllable) is recorded. An end equal to the previous one is not recorded again.
7. `detectPhrases(song, lineSyllables)` (old `detectPhrases`, `MIN_CHARS = 20`): walk the lines with a running non-rest note index and skip lines with no syllables. Stop at the first line whose last syllable would fall past the last note. Within a line, add each syllable's length (with a final `' -'` removed) to a count. After the line's last syllable, or after one ending in `.?!,;` once the count is ≥ 20, record that note's entry and reset the count. Repeats are not recorded.
8. `applyLyricsAndPhrases(song, text, lang)`: the input for blank text. Otherwise it applies `applyLyrics(song, text, lang)`. When `song.phrases` is missing or empty, it adds `detectPhrases(applied, lines)`, with `lines` the non-blank lines of `text.split(/\n/)`, each run through `lyricsLineToSyllables(line, lang)`. Nothing detected means the key is removed.
9. `splitPhraseLine(text, pos)` (Enter): `null` when the text before `pos` ends with `'\n'` or the text from `pos` starts with `'\n'`. The split point is the last space before `pos` on its line (at or after the line's start). Failing that, it is the first space at or after `pos` before the line's end (the next `'\n'` or the end of the text). Failing both, the result is `null`. Otherwise that space becomes `'\n'`, and `cursor` is the split point + 1.
10. `joinPhraseLine(text, pos)` (Backspace): `null` when the text before `pos` has no `'\n'`. Otherwise its last `'\n'` becomes a space, and `cursor` is that index.

### The phrase box (`app-phrase-editor`)

11. It is the first child of `app-lyrics-input`, before `textarea.lyrics-textarea`. Its children: `div.phrase-editor-container` holding `div.phrase-editor-gutter` (`aria-hidden="true"`) and `textarea.phrase-editor-textarea`. The textarea has `wrap="off"`, `spellcheck="false"`, `autocapitalize="off"`, `autocomplete="off"`, placeholder `editor.no-lyrics` and `aria-label` `editor.phrases`.
12. The textarea's value is `phraseText(draft.song())`. The gutter has one `div.phrase-gutter-line` per line of that value (`''` gives one line). Each holds the 1-based line number, a space, and `span.phrase-char-count` with the line's `length`, e.g. `1 28`.
13. Enter (keydown) and `beforeinput` `insertLineBreak` / `insertParagraph` are prevented and call `splitPhraseLine(value, selectionStart)`. Backspace and `beforeinput` `deleteContentBackward` are prevented and call `joinPhraseLine`. On a result: set the value, set the cursor to `cursor` (both selection ends), keep the result as the box's own text while it has focus, and `draft.update(song => setPhraseLines(song, result.text.split('\n')))`. On `null` nothing changes. The score marks, the pill (`dirty`) and Save follow the draft. Enter then Backspace at the same place gives back a clean draft.
14. Other keydowns are prevented, except the navigation keys and Ctrl/Meta combinations in Decisions. Every other `beforeinput` is prevented. `paste`, `cut` and `drop` are prevented. An `input` that leaves a value other than the expected text (the box's own text while focused, otherwise the draft's text) puts the expected text back. None of these touch the draft.
15. The textarea's `scroll` sets the gutter's `scrollTop` to the textarea's.
16. While the box has focus, a draft change from elsewhere does not change its value or its gutter. On blur both show the draft's text.
17. The document key handler already ignores a `TEXTAREA` target, so Enter and the arrows in the box never move the selection or focus the syllable field.
18. Styles (`phrase-editor.scss`, about 1.1 kB): `:host { display: block; width: 100% }`. The old `.phrase-editor-container` with `height: 132px; box-sizing: border-box`, and no fixed width (the Lyrics block is already `max-width: 600px`). The old gutter, with `padding: 5px 0 26px`. The old `.phrase-gutter-line`, with `height: 20px` (the 11 px `inline-block` count otherwise makes each row 20.5 px, so the numbers drift below their lines), and the old `.phrase-char-count`. The old textarea, with `padding: 5px 8px; min-width: 0; overflow: auto`. The textarea's `scrollHeight` equals its `clientHeight` (130) on twinkle, and each gutter row sits level with its text line.

### "Phrase break before"

19. With an entry selected, `.editor-flags` ends with a seventh `label.editor-flag` holding `input[type=checkbox][data-flag="phraseBreak"]` and the text `editor.phrase-break`. It is checked when `phraseStarts(song.phrases)` has the selected index, and disabled when `!canTogglePhraseBreak(song, index)`. A change applies `togglePhraseBreak` through `draft.update`. The selection and the panel stay.

### Marks on the score

20. In edit mode, every `.entry-wrapper` whose index is in `phraseStarts(draft.song().phrases)` has the class `phrase-start`. The read-only score has none.

### Apply

21. `LyricsInput.apply()` uses `applyLyricsAndPhrases` instead of `applyLyrics`; blank text still does nothing.

## Design

### Files

| File                                                        | State    | Content                                                                                                                  |
| ----------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| `src/app/editor/song-phrases.ts`                            | stub now | Behavior 1–10. Replace every body, the `eslint-disable` line and the "Stub" comment line; keep the signatures.           |
| `src/app/editor/phrase-editor/phrase-editor.{ts,html,scss}` | new      | `PhraseEditor`, below.                                                                                                   |
| `src/app/editor/lyrics-input/lyrics-input.{ts,html}`        | change   | Import `PhraseEditor`; `<app-phrase-editor [draft]="draft()" />` first; `apply()` uses `applyLyricsAndPhrases`.          |
| `src/app/editor/entry-flags/entry-flags.{ts,html}`          | change   | The checkbox; `phraseBreak` and `canTogglePhraseBreak` computeds; `togglePhraseBreak()` via `shift`.                     |
| `src/app/score/score-page/score-page.{ts,html}`             | change   | `phraseStarts = computed(() => phraseStarts(this.draft()?.song().phrases))`; `[class.phrase-start]` on `.entry-wrapper`. |
| `src/app/score/score-page/score-page.editing.scss`          | change   | `.entry-wrapper.phrase-start` (old values).                                                                              |
| `src/app/i18n/translations.ts`                              | change   | The 3 keys in both languages.                                                                                            |

### `PhraseEditor`

```ts
export class PhraseEditor {
  readonly draft = input.required<SongDraft>();
  private readonly area = viewChild.required<ElementRef<HTMLTextAreaElement>>('area');
  private readonly gutter = viewChild.required<ElementRef<HTMLElement>>('gutter');
  private readonly text = computed(() => phraseText(this.draft().song()));
  /** The box's own text while it has focus; null otherwise. */
  private readonly shownText = signal<string | null>(null);
  protected readonly lines = computed(() => (this.shownText() ?? this.text()).split('\n'));
  // constructor: effect(() => { const t = this.text(); if (this.shownText() === null) area.value = t; })
  // (focus) → shownText.set(area.value); (blur) → shownText.set(null)
  // (keydown), (beforeinput), (input), (paste)/(cut)/(drop) → preventDefault, (scroll) → gutter sync
  // edit(change): result = change(el.value, el.selectionStart); if null return; el.value = …;
  //   el.setSelectionRange(c, c); if focused shownText.set(result.text); draft().update(setPhraseLines…)
}
```

The trial implementation was built this way: about 120 lines of TypeScript, no forms module, `lint` clean, and `build` with no warning (`main` 400.8 kB raw).

Add a header comment line for feature 12 to every changed or new file, as the existing files do.

## Test plan

| File                                                                    | Covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/editor/song-phrases.spec.ts` (new)                             | Behavior 1–10: continuation cases; text with and without phrases, markers, `_`, ends without syllables, mid-word, on rests, after chords, empty; starts; toggle add, remove, order, round trip, every no-op with `canToggle`; line edits incl. round trip, last note, extra lines, chords, no syllables; detection incl. punctuation split, overflow, empty lines, chords; Apply with and without phrases; Enter and Backspace cases. No mutation.                                                                                                                                                                                |
| `src/app/score/score-page/score-page.phrases.spec.ts` (new)             | Behavior 11–21 through the router harness: the box's place, structure, attributes and texts in both languages; the text and gutter, following the draft; gutter scroll; Enter and Backspace (value, cursor, gutter, marks, pill, saved phrases, no-ops, round trip); blocked keys and the keys let through; every kind of blocked `beforeinput`, the phone's Enter and Backspace, paste/cut/drop, the input safety net; focus and blur; the score's keys left alone; the checkbox (checked, add, remove, disabled cases, saving); the marks in edit mode only and after an insert; detection on Apply, and existing phrases kept. |
| `score-page.flags.spec.ts`, `score-page.apply-lyrics.spec.ts` (changed) | The flags row has 7 checkboxes (the last is `phraseBreak` with its label); the Lyrics block starts with `app-phrase-editor`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `src/app/i18n/translations.spec.ts` (added rows)                        | The 3 keys.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

`score-page.phrases.spec.ts` stubs `window.scrollBy`, because jsdom has no layout.

Before implementation, 146 of 1240 tests fail ("Not implemented" from the stub, and the missing box, checkbox, marks and translations); 1094 pass. A trial implementation written from this spec, then removed, passed all 1240, linted clean, built with no warning, and was the build measured in Decisions.

## Acceptance criteria

- [ ] `npm test` passes: 1240 tests, with no spec file edited.
- [ ] `npm run lint` passes. `HEAD` lints clean ("All files pass linting."), so any error or warning is new.
- [ ] `npm run build` passes with no warning (no style budget warning: `score-page.editing.scss` about 3.1 kB, `phrase-editor.scss` about 1.1 kB). `score-page.scss` is unchanged.
- [ ] `npm run test:scaffold` passes. `npx prettier --check src` passes.
- [ ] `git status` shows only: `song-phrases.ts`, the three `phrase-editor` files, `lyrics-input.{ts,html}`, `entry-flags.{ts,html}`, `score-page.{ts,html}`, `score-page.editing.scss`, `translations.ts`, the test files listed in the test plan (already written), this spec, and the status line in `README.md`.
- [ ] Manual, `npm start`, `http://localhost:4200/en/song/twinkle-twinkle-little-star`, desktop width: Edit, then **Lyrics ▾**. The phrase box shows six lines, `Twinkle twinkle little star,` … with gutter `1 28`, `2 26`, `3 27`, `4 26`, `5 28`, `6 26`. Entries 8, 15, 22, 29 and 36 (1-based) have an orange left border. Click inside `little` and press Enter: the line breaks before `little`, a mark appears on entry 5, and the pill shows. Press Backspace: the line is joined again and the pill goes. Typing letters, pasting (Cmd+V), cutting and dragging text into the box change nothing. Cmd+C copies. Select entry 8: **Phrase break before** is ticked. Untick it: lines 1 and 2 join and the mark goes. Select entry 1: the checkbox is disabled. Done, discard.
- [ ] Manual, `http://localhost:4200/hu/song/en-elmentem-a-vasarba-felpenzzel` (a demo song without `phrases`): Edit, Dalszöveg, paste two lines of lyrics, Szöveg ráhelyezése: the box shows them as two lines (or more, split after punctuation on a long line), and the marks appear.
- [ ] Manual, 375 × 667 (device toolbar), twinkle: Edit, Lyrics: no horizontal page scroll, and the box shows six lines. Select an entry: the box is still fully visible, and about 35 px of score show between the header and the panel. On a real phone or an emulator, try typing, autocorrect, paste and the keyboard's Enter and Backspace in the box: only Enter and Backspace change it.
