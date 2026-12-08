// Milestone 1, feature 8 "Score page": the read-only score at /:lang/song/:key.
// Spec: docs/milestones/01-song-list-and-score-viewer/08-score-page.md
// Milestone 2, feature 3 "Edit mode and entry selection": Edit and Done, entry selection, keys.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
import { Component, computed, inject, linkedSignal, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { EditorPanel } from '../../editor/editor-panel/editor-panel';
import { SongDraft } from '../../editor/song-draft';
import { I18n } from '../../i18n/i18n';
import { SongStore } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { KalimbaEntry } from '../kalimba-entry/kalimba-entry';
import { printSizeFromQuery, scoreRows, timeSignature, verseGroups } from '../score-view';

/** The page at `/:lang/song/:key`: the score (read-only or in the editor), or "not found". */
@Component({
  selector: 'app-score-page',
  imports: [EditorPanel, KalimbaEntry, RouterLink],
  templateUrl: './score-page.html',
  styleUrl: './score-page.scss',
  host: {
    '[class.size-a4]': "size() === 'a4'",
    '[class.size-a5]': "size() === 'a5'",
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class ScorePage {
  protected readonly i18n = inject(I18n);
  private readonly store = inject(SongStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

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

  // A newly loaded song (the key changed) ends edit mode; a size change does not.
  protected readonly draft = linkedSignal<Song | undefined, SongDraft | null>({
    source: this.song,
    computation: () => null,
  });
  protected readonly editing = computed(() => this.draft() !== null);
  protected readonly shown = computed(() => this.draft()?.song() ?? this.song());

  protected readonly rows = computed(() => {
    const song = this.shown();
    return song ? scoreRows(song, this.size(), { editing: this.editing() }) : [];
  });
  protected readonly time = computed(() => timeSignature(this.shown()?.time ?? ''));
  protected readonly verseGroups = computed(() => verseGroups(this.shown()?.verses ?? []));

  protected startEditing(): void {
    const song = this.song();
    if (song) this.draft.set(new SongDraft(song));
  }

  protected done(): void {
    this.draft.set(null);
  }

  protected selectEntry(index: number): void {
    this.draft()?.select(index);
  }

  /** Escape closes the panel or leaves the page; the arrows step through the entries. */
  protected onKeydown(event: KeyboardEvent): void {
    const draft = this.draft();
    const hasSelection = !!draft && draft.selectedIndex() !== null;

    if (event.key === 'Escape') {
      if (hasSelection) draft.clearSelection();
      else this.backToList();
      return;
    }

    if (!hasSelection || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = (event.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    event.preventDefault();
    if (event.key === 'ArrowLeft') draft.selectPrevious();
    else draft.selectNext();
  }

  private backToList(): void {
    this.router.navigate(['/', this.i18n.lang()]);
  }
}
