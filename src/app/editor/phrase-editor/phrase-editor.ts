// Milestone 2, feature 12 "Phrase editor": one line per phrase, numbered, where Enter and
// Backspace move the phrase breaks and nothing else changes the text.
// Spec: docs/milestones/02-editor/12-phrase-editor.md
import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { I18n } from '../../i18n/i18n';
import { SongDraft } from '../song-draft';
import {
  joinPhraseLine,
  PhraseTextEdit,
  phraseText,
  setPhraseLines,
  splitPhraseLine,
} from '../song-phrases';

/** The keys the browser keeps, for moving around and leaving the box. */
const NAVIGATION_KEYS = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Tab',
]);

/** The phrase box of the Lyrics block, with a gutter of line numbers and character counts. */
@Component({
  selector: 'app-phrase-editor',
  templateUrl: './phrase-editor.html',
  styleUrl: './phrase-editor.scss',
})
export class PhraseEditor {
  readonly draft = input.required<SongDraft>();

  protected readonly i18n = inject(I18n);
  private readonly area = viewChild.required<ElementRef<HTMLTextAreaElement>>('area');
  private readonly gutter = viewChild.required<ElementRef<HTMLElement>>('gutter');
  private readonly text = computed(() => phraseText(this.draft().song()));
  /** The box's own text while it has focus; null otherwise. */
  private readonly shownText = signal<string | null>(null);
  protected readonly lines = computed(() => (this.shownText() ?? this.text()).split('\n'));

  constructor() {
    // Not a [value] binding: writing while the box has focus would move the cursor.
    effect(() => {
      const text = this.text();
      if (this.shownText() === null) this.area().nativeElement.value = text;
    });
  }

  protected onFocus(): void {
    this.shownText.set(this.area().nativeElement.value);
  }

  protected onBlur(): void {
    this.shownText.set(null);
  }

  protected onKeydown(event: KeyboardEvent): void {
    // Copy and select all; the other handlers stop paste, cut and undo.
    if (event.ctrlKey || event.metaKey || NAVIGATION_KEYS.has(event.key)) return;
    event.preventDefault();
    if (event.key === 'Enter') this.edit(splitPhraseLine);
    else if (event.key === 'Backspace') this.edit(joinPhraseLine);
  }

  /** Phone keyboards send Enter and Backspace here, not as keys. */
  protected onBeforeInput(event: InputEvent): void {
    event.preventDefault();
    if (event.inputType === 'insertLineBreak' || event.inputType === 'insertParagraph') {
      this.edit(splitPhraseLine);
    } else if (event.inputType === 'deleteContentBackward') {
      this.edit(joinPhraseLine);
    }
  }

  /** Puts the text back after a change that could not be cancelled (composition on Android). */
  protected onInput(): void {
    const area = this.area().nativeElement;
    const expected = this.shownText() ?? this.text();
    if (area.value === expected) return;
    const cursor = Math.min(area.selectionStart, expected.length);
    area.value = expected;
    area.setSelectionRange(cursor, cursor);
  }

  protected syncScroll(): void {
    this.gutter().nativeElement.scrollTop = this.area().nativeElement.scrollTop;
  }

  private edit(change: (text: string, pos: number) => PhraseTextEdit | null): void {
    const area = this.area().nativeElement;
    const result = change(area.value, area.selectionStart);
    if (!result) return;
    area.value = result.text;
    area.setSelectionRange(result.cursor, result.cursor);
    if (this.shownText() !== null) this.shownText.set(result.text);
    this.draft().update((song) => setPhraseLines(song, result.text.split('\n')));
  }
}
