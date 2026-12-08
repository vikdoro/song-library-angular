// Milestone 1, feature 8 "Score page": the read-only score at /:lang/song/:key.
// Spec: docs/milestones/01-song-list-and-score-viewer/08-score-page.md
// Milestone 2, feature 3 "Edit mode and entry selection": Edit and Done, entry selection, keys.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
// Milestone 2, feature 5 "Save and reset": the save controls, the saved and the restored song.
// Spec: docs/milestones/02-editor/05-save-and-reset.md
// Milestone 2, feature 6 "Unsaved changes guard": asks before unsaved changes are dropped.
// Spec: docs/milestones/02-editor/06-unsaved-changes-guard.md
// Milestone 2, feature 7 "Insert and delete entries": the "+" and "×" controls.
// Spec: docs/milestones/02-editor/07-insert-and-delete-entries.md
// Milestone 2, feature 8 "Bars, repeats, row breaks and sections": the list of forced row starts.
// Spec: docs/milestones/02-editor/08-bars-repeats-row-breaks-and-sections.md
// Milestone 2, feature 9 "Song details": the title field and the Details toggle.
// Spec: docs/milestones/02-editor/09-song-details.md
// Milestone 2, feature 10 "Inline lyrics": the syllable field and Enter to focus it.
// Spec: docs/milestones/02-editor/10-inline-lyrics.md
// Milestone 2, feature 11 "Apply, clear and shift lyrics": the Lyrics toggle, Shift+arrows and
// scrolling the syllable field clear of the sticky header.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
// Milestone 2, feature 12 "Phrase editor": the phrase-start marks.
// Spec: docs/milestones/02-editor/12-phrase-editor.md
// Milestone 2, feature 14 "Create and delete songs": opens a new song in the editor, and leaves
// the page after a created song is deleted.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  resource,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { EditRequest } from '../../editor/edit-request';
import { EditorPanel } from '../../editor/editor-panel/editor-panel';
import { forcedRowStarts } from '../../editor/entry-edits';
import { InlineLyrics } from '../../editor/inline-lyrics/inline-lyrics';
import { LyricsInput } from '../../editor/lyrics-input/lyrics-input';
import { revealOffset } from '../../editor/reveal';
import { SaveControls } from '../../editor/save-controls/save-controls';
import { SongDetails } from '../../editor/song-details/song-details';
import { SongDraft } from '../../editor/song-draft';
import { setTitle } from '../../editor/song-edits';
import { shiftLyricsBackward, shiftLyricsForward } from '../../editor/song-lyrics';
import { phraseStarts } from '../../editor/song-phrases';
import type { LeaveGuarded } from '../../editor/unsaved-changes.guard';
import { I18n } from '../../i18n/i18n';
import { lyricsLangFor } from '../../lyrics/syllabify';
import { SongStore } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { KalimbaEntry } from '../kalimba-entry/kalimba-entry';
import { printSizeFromQuery, scoreRows, timeSignature, verseGroups } from '../score-view';

/** The page at `/:lang/song/:key`: the score (read-only or in the editor), or "not found". */
@Component({
  selector: 'app-score-page',
  imports: [
    EditorPanel,
    InlineLyrics,
    KalimbaEntry,
    LyricsInput,
    RouterLink,
    SaveControls,
    SongDetails,
  ],
  templateUrl: './score-page.html',
  styleUrls: ['./score-page.scss', './score-page.editing.scss'],
  host: {
    '[class.size-a4]': "size() === 'a4'",
    '[class.size-a5]': "size() === 'a5'",
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class ScorePage implements LeaveGuarded {
  protected readonly i18n = inject(I18n);
  private readonly store = inject(SongStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly editRequest = inject(EditRequest);

  private readonly key = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('key') ?? '')),
    { requireSync: true },
  );
  protected readonly size = toSignal(
    this.route.queryParamMap.pipe(map((params) => printSizeFromQuery(params.get('size')))),
    { requireSync: true },
  );

  private readonly stored = resource({
    params: () => this.key(),
    loader: ({ params }) => this.store.get(params),
  });

  // hasValue() because value() throws when the store has failed.
  protected readonly song = computed(() =>
    this.stored.hasValue() ? this.stored.value().song : undefined,
  );
  protected readonly notFound = computed(
    () =>
      this.stored.status() === 'error' ||
      (this.stored.status() === 'resolved' && !this.stored.hasValue()),
  );

  /** The stored song has a local edit. */
  protected readonly edited = computed(
    () => this.stored.hasValue() && this.stored.value().edited === true,
  );
  /** The song was created in this browser, so it can be deleted. */
  protected readonly deletable = computed(
    () => this.stored.hasValue() && this.stored.value().source === 'local',
  );

  // Another song (the key changed) ends edit mode; a size change or a save does not.
  protected readonly draft = linkedSignal<string, SongDraft | null>({
    source: this.key,
    computation: () => null,
  });
  protected readonly editing = computed(() => this.draft() !== null);
  /** The Details block of the editor header is open. */
  protected readonly detailsOpen = signal(false);
  /** The Lyrics block of the editor header is open; never together with the Details block. */
  protected readonly lyricsOpen = signal(false);
  /** The raw text of the Lyrics block, kept while it is closed. */
  protected readonly lyricsText = signal('');
  /** How Apply splits: by the song's locale, else its list language, else the page language. */
  protected readonly lyricsLang = computed(() => {
    const listLang = this.stored.hasValue() ? this.stored.value().lang : undefined;
    return lyricsLangFor(
      this.draft()?.song().locale,
      listLang === 'hu' || listLang === 'en' ? listLang : this.i18n.lang(),
    );
  });
  protected readonly shown = computed(() => this.draft()?.song() ?? this.song());

  protected readonly rows = computed(() => {
    const song = this.shown();
    return song ? scoreRows(song, this.size(), { editing: this.editing() }) : [];
  });
  protected readonly time = computed(() => timeSignature(this.shown()?.time ?? ''));
  protected readonly verseGroups = computed(() => verseGroups(this.shown()?.verses ?? []));
  /** Listed in edit mode, which does not show forced row starts in its rows. */
  protected readonly rowStarts = computed(() => {
    const draft = this.draft();
    return draft ? forcedRowStarts(draft.song()) : null;
  });
  /** The entries marked as phrase starts; none outside edit mode. */
  protected readonly phraseStarts = computed(() => phraseStarts(this.draft()?.song().phrases));

  constructor() {
    // Only while dirty: a permanent listener can disable the back/forward cache.
    effect((onCleanup) => {
      if (!this.draft()?.dirty()) return;
      const warn = (event: BeforeUnloadEvent) => {
        event.preventDefault();
        event.returnValue = true; // older browsers
      };
      window.addEventListener('beforeunload', warn);
      onCleanup(() => window.removeEventListener('beforeunload', warn));
    });

    // Opens in the editor when the song list asked for it (a new song).
    effect(() => {
      if (!this.song()) return;
      untracked(() => {
        if (this.draft() === null && this.editRequest.take(this.key())) this.startEditing();
      });
    });
  }

  /** Staying on the same song (another language) keeps the draft, so there is nothing to ask. */
  canLeave(nextKey: string | null): boolean {
    return nextKey === this.key() || this.confirmDiscard();
  }

  protected startEditing(): void {
    const song = this.song();
    if (!song) return;
    this.detailsOpen.set(false);
    this.lyricsOpen.set(false);
    this.lyricsText.set('');
    this.draft.set(new SongDraft(song));
  }

  protected toggleDetails(): void {
    this.detailsOpen.update((open) => !open);
    this.lyricsOpen.set(false);
  }

  protected toggleLyrics(): void {
    this.lyricsOpen.update((open) => !open);
    this.detailsOpen.set(false);
  }

  protected setTitle(event: Event): void {
    const title = (event.target as HTMLInputElement).value;
    this.draft()?.update((song) => setTitle(song, title));
  }

  protected done(): void {
    if (this.confirmDiscard()) this.draft.set(null);
  }

  /** The saved song becomes the loaded one, without reading the store again. */
  protected onSaved(song: Song): void {
    if (!this.stored.hasValue()) return;
    const stored = this.stored.value();
    // A created song has no original: it never counts as edited.
    this.stored.set(
      stored.source === 'local' ? { ...stored, song } : { ...stored, song, edited: true },
    );
  }

  /** The local edit is gone: leaves edit mode and reads the shipped song. */
  protected onRestored(): void {
    this.draft.set(null);
    this.stored.reload();
  }

  protected onDeleted(): void {
    this.draft.set(null); // nothing left to lose: the leave guard must not ask
    this.backToList();
  }

  /** The 1-based numbers of the entries, as the panel counts them. */
  protected entryNumbers(indices: number[]): string {
    return indices.map((i) => i + 1).join(', ');
  }

  protected selectEntry(index: number): void {
    this.draft()?.select(index);
  }

  protected insertEntry(index: number): void {
    this.draft()?.insertEntry(index);
  }

  protected deleteEntry(index: number, event: Event): void {
    event.stopPropagation(); // the entry wrapper's click would select the entry
    this.draft()?.deleteEntry(index);
  }

  /**
   * Escape closes the panel or leaves the page; Enter goes to the lyrics field; the arrows step
   * through the entries, and with Shift they shift the lyrics from the selected entry.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const draft = this.draft();
    const index = draft?.selectedIndex() ?? null;

    if (event.key === 'Escape') {
      if (draft && index !== null) draft.clearSelection();
      else this.backToList();
      return;
    }

    if (!draft || index === null) return;
    if (!['Enter', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Enter' && event.shiftKey) return;
    const tag = (event.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    event.preventDefault();
    if (event.key === 'Enter') {
      this.focusLyrics();
    } else if (event.shiftKey) {
      const shift = event.key === 'ArrowLeft' ? shiftLyricsBackward : shiftLyricsForward;
      draft.update((song) => shift(song, index));
    } else if (event.key === 'ArrowLeft') {
      draft.selectPrevious();
    } else {
      draft.selectNext();
    }
  }

  /**
   * Focuses the selected entry's lyrics field, once it is rendered, and scrolls it between the
   * sticky header and the panel, whatever their heights.
   */
  protected focusLyrics(): void {
    afterNextRender(
      () => {
        const find = (selector: string) =>
          this.host.nativeElement.querySelector<HTMLElement>(selector);
        const field = find('.inline-lyrics-input');
        const header = find('.title-container');
        if (!field || !header) return;
        field.focus({ preventScroll: true });
        const offset = revealOffset(
          field.getBoundingClientRect(),
          header.getBoundingClientRect().bottom,
          find('.editor-panel')?.getBoundingClientRect().top ?? window.innerHeight,
        );
        if (offset) window.scrollBy(0, offset);
      },
      { injector: this.injector },
    );
  }

  /** True when there is nothing to lose or the user agrees to lose it. */
  private confirmDiscard(): boolean {
    return !this.draft()?.dirty() || window.confirm(this.i18n.t('editor.discard-confirm'));
  }

  private backToList(): void {
    this.router.navigate(['/', this.i18n.lang()]);
  }
}
