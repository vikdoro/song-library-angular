// Milestone 1, feature 4 "Song store".
// Spec: docs/milestones/01-song-list-and-score-viewer/04-song-store.md
// Milestone 2, feature 1 added `reset` and local edits by default:
// docs/milestones/02-editor/01-local-edits-in-the-song-store.md
// Milestone 2, feature 14 added the songs created in this browser to the default source:
// docs/milestones/02-editor/14-create-and-delete-songs.md
import { inject, Injectable, InjectionToken } from '@angular/core';
import { Lang } from '../../i18n/lang';
import { SongFolder } from '../demo/demo-songs';
import { Song } from '../types';
import { DemoSongSource } from './demo-song-source';
import { browserStorage, LocalEditsSongSource } from './local-edits-song-source';
import { LocalSongsSongSource } from './local-songs-song-source';
import { SongSource, StoredSong } from './song-source';

/**
 * The source the store reads and writes. Unless one is provided: demo songs with local edits, plus
 * the songs created in this browser.
 */
export const SONG_SOURCE = new InjectionToken<SongSource>('SONG_SOURCE', {
  providedIn: 'root',
  factory: () => {
    const storage = browserStorage();
    return new LocalSongsSongSource(
      new LocalEditsSongSource(new DemoSongSource(), storage),
      storage,
    );
  },
});

/** How every screen reads and writes songs. Holds no state: each call goes to the source. */
@Injectable({ providedIn: 'root' })
export class SongStore {
  private readonly source = inject(SONG_SOURCE);

  /** The songs filed under `lang`, then the shared ones, each in source order. */
  async list(lang: Lang): Promise<StoredSong[]> {
    const songs = await this.source.list();
    return [lang, 'shared'].flatMap((folder) => songs.filter((stored) => stored.lang === folder));
  }

  listAll(): Promise<StoredSong[]> {
    return this.source.list();
  }

  get(key: string): Promise<StoredSong | undefined> {
    return this.source.get(key);
  }

  save(song: Song): Promise<void> {
    return this.source.save(song);
  }

  create(song: Song, lang: SongFolder): Promise<StoredSong> {
    return this.source.create(song, lang);
  }

  delete(key: string): Promise<void> {
    return this.source.delete(key);
  }

  reset(key: string): Promise<void> {
    return this.source.reset(key);
  }
}
