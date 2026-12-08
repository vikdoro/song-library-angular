// Milestone 1, feature 4 "Song store".
// Spec: docs/milestones/01-song-list-and-score-viewer/04-song-store.md
// Milestone 2, feature 1 added `edited` and `reset`: docs/milestones/02-editor/01-local-edits-in-the-song-store.md
// Milestone 2, feature 14 added the `local` source and made `create` resolve with the new song:
// docs/milestones/02-editor/14-create-and-delete-songs.md
import { SongFolder } from '../demo/demo-songs';
import { Song } from '../types';

/**
 * Where a song lives. Shown as a label in lists from milestone 3.
 * `local`: created in this browser by the visitor (milestone 2, feature 14).
 */
export type SongSourceId = 'demo' | 'private' | 'local';

/** A song as the store hands it out: the document plus where it is filed. */
export interface StoredSong {
  song: Song;
  lang: SongFolder;
  source: SongSourceId;
  /** True when a local edit in this browser replaces the shipped song. Left out otherwise. */
  edited?: boolean;
}

/** One place songs live. The store talks to it; screens never do. */
export interface SongSource {
  readonly id: SongSourceId;
  list(): Promise<StoredSong[]>;
  get(key: string): Promise<StoredSong | undefined>;
  save(song: Song): Promise<void>;
  /**
   * Adds a new song filed under `lang`. `song.key` is the wanted key: the source may add a
   * suffix to keep keys unique, and resolves with the song as it was stored.
   */
  create(song: Song, lang: SongFolder): Promise<StoredSong>;
  delete(key: string): Promise<void>;
  /** Drops the local edit of `key`, if any, so the shipped song comes back. */
  reset(key: string): Promise<void>;
}

/** Thrown (as a rejection) by a source for an operation it does not have yet. */
export class NotSupportedError extends Error {
  override readonly name = 'NotSupportedError';
}
