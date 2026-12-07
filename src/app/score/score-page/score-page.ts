// Milestone 1, feature 8 "Score page": the read-only score at /:lang/song/:key.
// Spec: docs/milestones/01-song-list-and-score-viewer/08-score-page.md
import { Component, computed, inject, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { I18n } from '../../i18n/i18n';
import { SongStore } from '../../music/store/song-store';
import { KalimbaEntry } from '../kalimba-entry/kalimba-entry';
import { printSizeFromQuery, scoreRows, timeSignature, verseGroups } from '../score-view';

/** The page at `/:lang/song/:key`: the read-only score, or "not found". */
@Component({
  selector: 'app-score-page',
  imports: [KalimbaEntry, RouterLink],
  templateUrl: './score-page.html',
  styleUrl: './score-page.scss',
  host: {
    '[class.size-a4]': "size() === 'a4'",
    '[class.size-a5]': "size() === 'a5'",
    '(document:keydown.escape)': 'backToList()',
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

  protected readonly rows = computed(() => {
    const song = this.song();
    return song ? scoreRows(song, this.size()) : [];
  });
  protected readonly time = computed(() => timeSignature(this.song()?.time ?? ''));
  protected readonly verseGroups = computed(() => verseGroups(this.song()?.verses ?? []));

  protected backToList(): void {
    this.router.navigate(['/', this.i18n.lang()]);
  }
}
