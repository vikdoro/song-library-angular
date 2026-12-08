// Milestone 1, feature 5 "Song list".
// Spec: docs/milestones/01-song-list-and-score-viewer/05-song-list.md
// Milestone 2, feature 14 "Create and delete songs": the new song form and the "Yours" mark.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../i18n/i18n';
import { SongStore } from '../music/store/song-store';
import { preloadNotation } from '../score/kalimba-entry/entry-view';
import { NewSong } from './new-song/new-song';

/** The page at `/:lang`: published songs, then drafts under their own heading. */
@Component({
  selector: 'app-song-list',
  imports: [NewSong, RouterLink],
  templateUrl: './song-list.html',
  styleUrl: './song-list.scss',
})
export class SongList {
  protected readonly i18n = inject(I18n);
  private readonly store = inject(SongStore);

  protected readonly songs = resource({
    params: () => this.i18n.lang(),
    loader: ({ params }) => this.store.list(params),
  });

  // hasValue() because value() throws when the store has failed.
  private readonly all = computed(() => (this.songs.hasValue() ? this.songs.value() : []));
  protected readonly published = computed(() => this.all().filter((s) => s.song.published));
  protected readonly drafts = computed(() => this.all().filter((s) => !s.song.published));

  constructor() {
    preloadNotation();
  }
}
