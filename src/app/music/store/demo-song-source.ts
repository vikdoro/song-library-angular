// Milestone 1, feature 4 "Song store".
// Spec: docs/milestones/01-song-list-and-score-viewer/04-song-store.md
// Milestone 2, feature 1 added `reset`: docs/milestones/02-editor/01-local-edits-in-the-song-store.md
import { DEMO_SONGS, SongFolder } from '../demo/demo-songs';
import { Song } from '../types';
import { NotSupportedError, SongSource, StoredSong } from './song-source';

const FOLDERS: readonly SongFolder[] = ['hu', 'en', 'shared'];

const notSupported = (action: string): Promise<never> =>
  Promise.reject(new NotSupportedError(`${action} songs is not supported yet (demo source)`));

/** The songs shipped with the app. Read-only, and every read hands out fresh copies. */
export class DemoSongSource implements SongSource {
  readonly id = 'demo' as const;

  async list(): Promise<StoredSong[]> {
    return FOLDERS.flatMap((lang) =>
      DEMO_SONGS[lang].map((song) => ({ song: structuredClone(song), lang, source: this.id })),
    );
  }

  async get(key: string): Promise<StoredSong | undefined> {
    return (await this.list()).find((stored) => stored.song.key === key);
  }

  // The parameters go unused until writing is supported, but callers already pass them.
  /* eslint-disable @typescript-eslint/no-unused-vars */
  save(song: Song): Promise<void> {
    return notSupported('Saving');
  }

  create(song: Song, lang: SongFolder): Promise<StoredSong> {
    return notSupported('Creating');
  }

  delete(key: string): Promise<void> {
    return notSupported('Deleting');
  }

  reset(key: string): Promise<void> {
    return notSupported('Resetting');
  }
  /* eslint-enable @typescript-eslint/no-unused-vars */
}
