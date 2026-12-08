# Inline lyrics

Status: done

Milestone 2, feature 10. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [03-edit-mode-and-entry-selection.md](03-edit-mode-and-entry-selection.md) (`SongDraft`, selection, the document `keydown` handler), [05-save-and-reset.md](05-save-and-reset.md) (`dirty`, Save), [06-unsaved-changes-guard.md](06-unsaved-changes-guard.md) (Done, the route guard, `beforeunload`) and [07-insert-and-delete-entries.md](07-insert-and-delete-entries.md). Behaviour reference, read-only: `~/dev/song-library` `src/pages/KalimbaPrintSong.vue` (`.inline-lyrics-input` in the template, `onLyricsInputKeydown`, `navigateEntry`, `focusInlineLyrics`, `getEditLyrics`, `setEditLyrics`, `commitEditLyrics`, `onInlineLyricsBlur`, the Enter branch of `onKeydown`, the `.inline-lyrics-input` style), `src/lyrics/finalizeSyllable.ts`, `docs/lyrics-trailing-space-hyphen.md`, `tests/finalizeSyllable.test.ts`.

## Goal

In edit mode, a small text field sits under the selected entry and edits its syllable, as in the old editor. A syllable typed with a trailing space (`far `) means "the word goes on", and is stored as `far -`, which the score draws with a continuation hyphen. Two quick spaces type ` -` directly. Enter in the score jumps into the field, Enter in the field leaves it, Escape closes the panel, and Shift+←/→ in the field moves to the previous or next entry and keeps typing there.

## Decisions

- **The draft always holds the finalized syllable; the field keeps what was typed.** The old app stored the raw text (`far `) while typing and finalized it on blur and in `navigateEntry`. Here every keystroke writes `finalizeSyllable(text)` to the draft, while the field goes on showing the text as typed (`far `) until it is left. Reason: Save, Done, the route guard (browser back, links), `beforeunload` and `dirty` all read the draft, and none of them is sure to come after a blur (a programmatic click, browser back with the field focused, the field being removed while focused, which fires no reliable `blur`). With this rule they always see `far -`, never `far `. So "far " typed over a saved "far -" is not a change, and nothing asks. What you see is the same as in the old app: the score's lyric sits under the field, and the field shows `far -` once it is left.
- **No write when nothing changes.** If `finalizeSyllable(text)` (with `undefined` as `''`) equals the entry's current syllable, the draft is not updated. Typing `far - ` over `far -` changes nothing.
- **A stored syllable is only finalized when the user types into it.** Focusing and leaving the field, or moving the selection, never rewrites a lyric. Shipped data such as `Bingo, ` stays as it is unless edited (the old `commitEditLyrics` would rewrite it on blur; a small departure that keeps `dirty` honest).
- **The syllable of an entry** is the old `getEditLyrics`: the `lyrics` of the first note that has a non-empty one, or `''`. Writing sets the same syllable on every note of the entry (old `setEditLyrics`). An empty result removes the `lyrics` key from every note instead of setting `undefined` (feature 8's "an unset flag is left out"). Rests get the field and can carry a syllable, as in the old app (the score does not draw lyrics on rests; the data keeps it).
- **`finalizeSyllable` is ported as is** to `src/app/lyrics/finalize-syllable.ts` (the plan's `src/lyrics/` area becomes `src/app/lyrics/`; feature 11 adds the syllabifier there). The old tests move over unchanged in meaning, plus one idempotence case, which the write-on-every-keystroke rule relies on.
- **The double-space shortcut is ported as is**: a space keydown less than 400 ms after the previous space keydown in the field is prevented, and the field becomes `value.slice(0, -1) + ' -'` when it ends in a space, otherwise `value + ' -'`; that text is written like typed text. Any other key, and a shortcut, start over. The timer uses `Date.now()` (the tests mock it). The caret ends up at the end, as in the old app.
- **Keys in the field** (the field's own `keydown` handler, which runs before the document one):
  - Enter: blurs the field. The selection stays. The document handler ignores it (target is an `INPUT`), so the field is not refocused.
  - Escape: nothing extra. The document handler already closes the panel (feature 3), which removes the field. The old app blurred first; here nothing is pending, so a blur is not needed.
  - Shift+ArrowLeft / Shift+ArrowRight, without Alt, Ctrl or Meta: `preventDefault()`, then select the previous or next entry, stopping at the ends (old `navigateEntry`), and focus the new entry's field. At an end nothing moves and the focus stays. With Alt, Ctrl or Meta held as well, the key is left to the browser (word selection on macOS), like feature 3's modifier rule.
  - Plain arrows: left to the browser (caret). The document handler already ignores `INPUT` targets.
- **Enter in the score focuses the field.** Added to the document handler (old `onKeydown`): in edit mode with an entry selected, Enter without Shift, Alt, Ctrl or Meta, whose target is not an `INPUT`, `TEXTAREA` or `SELECT`, calls `preventDefault()` and focuses the selected entry's field. As in the old app this includes a focused button: after clicking a tine (Chrome focuses it), Enter goes to the lyrics instead of clicking the tine again. Space still presses a focused button. Without a selection or in read-only mode, Enter is left alone.
- **Shift+arrows outside the field are not part of this feature.** They shift lyrics (feature 11); feature 3's handler keeps ignoring them until then. No test pins that, so feature 11 can change it.
- **The field is its own component**, `InlineLyrics` (`app-inline-lyrics`), placed inside the selected entry's `.entry-wrapper` after `app-kalimba-entry`. It has its own stylesheet, because `score-page.scss` and `score-page.editing.scss` are close to the 4 kB budget. The host is absolutely positioned over the bottom of the wrapper, which is `position: relative` (`score-page.scss`), with the old `.inline-lyrics-input` values: `bottom: 0; left: -2px; right: -2px; z-index: 5`, field `padding 1px 2px; font-size 11px; border 1px solid #007bff; border-radius 3px; text-align center; background #fff`. Because it spans its own entry plus 2 px, it cannot widen the page: checked in Chrome at 375 px on `mennybol-az-angyal`, where `scrollWidth` stayed 375 for the widest entry of the first row, the first, a middle and the last entry.
- **Focusing keeps the field clear of the panel and the sticky header** with `scroll-margin-bottom: calc(50vh + 16px)` (the panel is capped at 50vh) and `scroll-margin-top: 120px` (the sticky editor header is about 100–140 px at 375 px). Checked in Chrome at 375×700: without the bottom margin, Enter on entry 20 put the field at 341–359 px, behind the panel's top at 350. With it, every case stayed between the header and the panel (Enter from the top of the page, Enter while scrolled to the bottom, and repeated real Shift+→ presses across rows).
- **Focusing waits for the render.** After Enter or a Shift+arrow move, `ScorePage.focusLyrics()` runs `afterNextRender` (with the page's `Injector`) and focuses the `.inline-lyrics-input` in the page's host element. The component emits `moved` after a Shift+arrow move, and the page calls `focusLyrics()`.
- **Interface text**: the field's `aria-label` is a new key, `editor.syllable`: en `Syllable`, hu `Szótag`. The old field had no label and no placeholder, so none is added.
- **The field is hidden in print**, like the other editor controls.

## Non-goals

- The lyrics textarea, applying, clearing and shifting lyrics, Shift+arrows outside the field, the syllabifier (feature 11); phrases (12).
- Showing lyrics on rests in the score.
- Undo, autosave, a placeholder or hint text.
- Any change to `SongDraft`, `SaveControls`, the guard, `src/app/music/`, `src/app/score/kalimba-entry/`, or the read-only DOM.

## Behavior

### `finalizeSyllable(text: string): string | undefined` (`src/app/lyrics/finalize-syllable.ts`)

1. No trailing whitespace: returns `text`, or `undefined` for `''`. Otherwise `t = text.trimEnd()`: `undefined` when `t === ''`, `t` when `t` ends in `-`, else `` `${t} -` ``. Examples: `'far '`, `'far   '`, `'far\t'` → `'far -'`; `'far'`, `'Bingo,'`, `'far -'`, `' far'`, `'a b'` unchanged; `'far - '` → `'far -'`; `'far-  '` → `'far-'`; `'a b '` → `'a b -'`; `'hó '` → `'hó -'`; `''`, `' '`, `'   '` → `undefined`. Idempotent: `finalizeSyllable(finalizeSyllable(x) ?? '') === finalizeSyllable(x)`.

### Entry syllable (`src/app/editor/entry-lyrics.ts`)

2. `entrySyllable(entry)`: the `lyrics` of the first note with a non-empty `lyrics`, or `''` (no notes, none set, a rest). Whitespace is returned as stored.
3. `setEntrySyllable(entry, syllable)`: a new entry, other fields kept, with `lyrics: syllable` on every note. For `undefined` or `''` the `lyrics` key is removed from every note. The text is stored as given; the given entry is never changed.

### The field

4. In edit mode with entry `i` selected, `.entry-wrapper` number `i` holds, after its `app-kalimba-entry`, one `app-inline-lyrics` whose only child is `input.inline-lyrics-input` (`type="text"`, `aria-label` `editor.syllable`, and `autocomplete="off"`, `autocapitalize="off"`, `spellcheck="false"`). No other wrapper has one, and there is none in read-only mode or without a selection. It follows the selection (click, arrows, prev/next, insert, delete) and goes with Close, Escape and Done.
5. The field starts with `entrySyllable` of its entry.
6. On every `input` event with text `v`: the field keeps `v`. If `finalizeSyllable(v) ?? ''` differs from the entry's syllable, the draft becomes `replaceEntry(song, i, e => setEntrySyllable(e, finalizeSyllable(v)))`. So the score shows `far -` while the field shows `far `, the "Unsaved changes" pill follows the finalized value, and Save writes the finalized value even when the field was never left.
7. While the user is typing, the field is not overwritten by its own writes: it shows the typed text as long as that text finalizes to the entry's syllable. When the entry's syllable changes in any other way (feature 11 will apply or shift lyrics; another entry takes the index after a delete), the field shows the new syllable.
8. On blur, the field shows the entry's syllable (`far ` becomes `far -`; `   ` becomes empty). Nothing is written.
9. Double space (see Decisions): the second space within 400 ms is prevented and the field becomes `far -` (from `far ` or from `far`), written as in 6. 400 ms or more apart: not prevented, nothing changes. Any other key in between starts over, and so does a completed shortcut.
10. Enter in the field: the field loses focus and shows the finalized syllable (8); the selection and the panel stay.
11. Escape in the field: the panel closes (feature 3), the field is gone, and the draft keeps the finalized syllable. The page is not left.
12. Shift+ArrowLeft / Shift+ArrowRight in the field, no Alt/Ctrl/Meta: prevented; the selection moves by one, the previous entry keeps its finalized syllable, and after the render the new entry's field has focus and shows its syllable. At the first or last entry: prevented, nothing moves, the field keeps its focus and its text. With Alt, Ctrl or Meta also held: not prevented, nothing moves.
13. Plain ArrowLeft / ArrowRight in the field: not prevented, the selection does not move (feature 3, unchanged).

### Enter in the score

14. Edit mode, entry selected, `Enter` with no Shift/Alt/Ctrl/Meta, target not `INPUT`/`TEXTAREA`/`SELECT` (any other element, a button included): prevented, and after the render the selected entry's field has focus. Otherwise (read-only, no selection, a modifier, a text field or select as the target) the event is left alone.

### Leaving with a syllable in the field

15. Done, router navigation (links, browser back and forward, another song) and `beforeunload` use `draft.dirty()` as before (feature 6), which now compares the finalized syllable. Examples, with `far -` saved on entry 0 and `far ` typed and still focused: Done does not ask and leaves edit mode; browser back goes to the list without asking; `beforeunload` is not prevented. With `far ` typed over the unsaved original `la0`: Done and back ask once; cancelling keeps the page, the URL, the field text `far ` and the score's `far -`.

## Design

### Files

| File | State | Content |
| --- | --- | --- |
| `src/app/lyrics/finalize-syllable.ts` | stub now | `finalizeSyllable` (Behavior 1). Replace the stub, its `eslint-disable` line and "Not implemented". |
| `src/app/editor/entry-lyrics.ts` | stub now | `entrySyllable`, `setEntrySyllable` (Behavior 2–3). Same. Remove a copied `lyrics` key with `delete` on a shallow copy of the note (no `undefined` values). |
| `src/app/editor/inline-lyrics/inline-lyrics.{ts,html,scss}` | new | `InlineLyrics`, below. |
| `src/app/score/score-page/score-page.ts` | change | Import `InlineLyrics`; Enter in `onKeydown`; `focusLyrics()`. |
| `src/app/score/score-page/score-page.html` | change | The field inside `.entry-wrapper`, below. |
| `src/app/i18n/translations.ts` | change | `editor.syllable` in both languages, after `editor.details`. |
| `score-page.scss`, `score-page.editing.scss`, `SongDraft`, `EditorPanel`, the guard, `src/app/music/**` | unchanged | |

### `InlineLyrics`

```ts
@Component({ selector: 'app-inline-lyrics', templateUrl, styleUrl })
export class InlineLyrics {
  readonly draft = input.required<SongDraft>();
  readonly index = input.required<number>();   // the entry it edits (keyed by index, like commitEditLyrics)
  readonly moved = output<void>();             // Shift+arrow moved the selection
}
```

- `stored = computed(() => entry ? entrySyllable(entry) : '')` for `draft().song().entries[index()]`.
- `text = linkedSignal<string, string>({ source: stored, computation: (stored, prev) => prev && (finalizeSyllable(prev.value) ?? '') === stored ? prev.value : stored })`: Behavior 5 and 7 in one rule.
- Template: `<input type="text" class="inline-lyrics-input" … [value]="text()" (input)="onInput($event)" (blur)="onBlur()" (keydown)="onKeydown($event)" />`. Keep `text` equal to what the field holds (set it on every input), so the `[value]` binding only writes to the DOM when the text really changes (on blur, or an outside change); otherwise the caret would jump.
- `write(text)`: `text.set(text)`; `syllable = finalizeSyllable(text) ?? ''`; return if `syllable === stored()`; otherwise `draft().update(song => replaceEntry(song, index, e => setEntrySyllable(e, syllable)))` (`replaceEntry` from `../entry-edits`).
- `onBlur()`: `text.set(stored())`.
- `onKeydown`: the space timer (`DOUBLE_SPACE_MS = 400`, exported), Enter → `field.blur()`, Shift+arrows → `draft.selectPrevious()` / `selectNext()` and `moved.emit()` only when the selection changed (at an end the focused field stays, so there is nothing to refocus).
- Styles (`inline-lyrics.scss`): `:host { position: absolute; bottom: 0; left: -2px; right: -2px; z-index: 5; }`; `.inline-lyrics-input { display: block; width: 100%; box-sizing: border-box; padding: 1px 2px; font-size: 11px; border: 1px solid #007bff; border-radius: 3px; text-align: center; background: #fff; scroll-margin-top: 120px; scroll-margin-bottom: calc(50vh + 16px); }`; `@media print { :host { display: none; } }`.

### `ScorePage`

- Template, inside `.entry-wrapper` after `<app-kalimba-entry … />`:
  ```html
  @if (draft(); as d) {
    @if (d.selectedIndex() === view.index) {
      <app-inline-lyrics [draft]="d" [index]="view.index" (moved)="focusLyrics()" />
    }
  }
  ```
  A click on the field bubbles to the wrapper and selects the same entry again, which changes nothing.
- `onKeydown`: after the Escape branch, handle `Enter` with the arrows' guards (selection, no Shift/Alt/Ctrl/Meta, target not `INPUT`/`TEXTAREA`/`SELECT`, `preventDefault()`), then call `focusLyrics()` instead of stepping.
- `protected focusLyrics(): void { afterNextRender(() => this.host.nativeElement.querySelector<HTMLInputElement>('.inline-lyrics-input')?.focus(), { injector: this.injector }); }`, with `host = inject<ElementRef<HTMLElement>>(ElementRef)` and `injector = inject(Injector)`.
- Add a header comment line for feature 10 in both changed files and the new ones, as the existing files do.

## Test plan

| File | Covers |
| --- | --- |
| `src/app/lyrics/finalize-syllable.spec.ts` (new) | Behavior 1: every case of the old `tests/finalizeSyllable.test.ts`, plus idempotence. |
| `src/app/editor/entry-lyrics.spec.ts` (new) | Behavior 2–3: first non-empty lyric of a chord, `''` cases, whitespace kept; set on every note with other fields kept, key removed for `undefined` and `''`, rests, no mutation (frozen input), text stored as given. |
| `src/app/score/score-page/score-page.lyrics.spec.ts` (new) | Behavior 4–15 through the router harness with the app's router config, in-memory history and a recording source: where the field is and when, label in both languages, start value, following the selection, rests; typing writes every note, trailing space kept in the field and finalized in the draft, Save without a blur writes `far -`, empty and whitespace-only remove the key, no write when the text finalizes to the stored value, a stored `Bingo, ` left alone, blur shows the finalized text, clicking another entry; double space (both forms, the 400 ms limit, starting over); Enter, Escape, plain arrows, Shift+arrows (both ways, ends, focus, modifiers) in the field; Enter in the score (from the document and from a focused tine button; no selection, read-only, the title field and modifiers left alone); Done, browser back and `beforeunload` with a syllable still in the field. |
| `src/app/i18n/translations.spec.ts` (added row) | `editor.syllable`. |

Before implementation: 50 of 960 tests fail (`Not implemented` from the stubs, the missing field, the missing translation); 910 pass. A trial implementation written from this spec, then removed, passed all 960 tests, linted clean and built with no budget warning, and was the build used for the browser checks in Decisions.

## Acceptance criteria

- [ ] `npm test` passes: 960 tests, with no spec file edited.
- [ ] `npm run lint` passes. `HEAD` lints clean ("All files pass linting."), so any error or warning is new.
- [ ] `npm run build` passes with no style budget warning (`anyComponentStyle` 4 kB) and no new warning compared to `HEAD`; `score-page.scss` and `score-page.editing.scss` are unchanged.
- [ ] `npm run test:scaffold` passes. `npx prettier --check src` passes.
- [ ] `git status` shows only: `finalize-syllable.ts`, `entry-lyrics.ts`, the three `inline-lyrics` files, `score-page.ts`, `score-page.html`, `translations.ts`, the test files listed in the test plan (already written), this spec, and the status line in `README.md`.
- [ ] Manual, `npm start`, `http://localhost:4200/hu/song/mennybol-az-angyal`, desktop width: Edit, click the second entry (lyric `ből`); a blue field shows `ből` under it, over the lyric line. Type to replace it with `far` and a space: the field shows `far `. Press Shift+→: the next entry is selected and its field has focus, and the previous entry shows `far -`. Type `a`, then two quick spaces: the field shows `a -`. Press Enter: the field shows `a -` and loses focus, and the panel stays. Press Enter again: the field is focused. Press Escape: the panel closes and the lyrics stay. Save, reload, Edit: the two lyrics are still there. Reset to original and confirm, to clean up.
- [ ] Manual, the same song at 375 px (device toolbar, 375×700): Edit, select an entry in a low row (for example the 20th), press Enter: the field is fully visible, above the panel and below the sticky header, with no horizontal page scroll. Hold Shift and press → several times across rows: each field stays visible. Click a tine, then press Enter: the lyrics field gets the focus (the tine is not toggled again).
- [ ] Manual, `http://localhost:4200/en/song/ode-to-joy`, Edit, select the first entry, type `far ` and, without leaving the field, press the browser's back button: "Discard unsaved changes?" appears; cancel keeps the page and the field `far `.
