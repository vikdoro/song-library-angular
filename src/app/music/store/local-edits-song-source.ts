// Milestone 2, feature 1 "Local edits in the song store".
// Spec: docs/milestones/02-editor/01-local-edits-in-the-song-store.md
import { SongFolder } from '../demo/demo-songs';
import { Song } from '../types';
import { SongSource, SongSourceId, StoredSong } from './song-source';

/** The part of the Web Storage API the local edits need. `localStorage` fits it. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Storage key of a song's local edit is this prefix followed by the song key, as is. */
export const LOCAL_EDIT_PREFIX = 'song-library:edit:';

/** A local edit could not be written to or removed from browser storage. */
export class LocalStorageError extends Error {
  override readonly name = 'LocalStorageError';
}

/** The browser's localStorage, or undefined when it can't be reached. */
export function browserStorage(
  get: () => KeyValueStorage = () => localStorage,
): KeyValueStorage | undefined {
  // Some browsers throw just for reading `localStorage` when site data is blocked.
  try {
    return get();
  } catch {
    return undefined;
  }
}

/** The song document of `key` stored under `storageKey`, or undefined when it can't be read. */
export function readSongItem(
  storage: KeyValueStorage | undefined,
  storageKey: string,
  key: string,
): Song | undefined {
  try {
    const json = storage?.getItem(storageKey);
    if (!json) return undefined;
    // A sanity check, not validation. The key test also rules out null, strings and arrays.
    const song = JSON.parse(json) as Partial<Song> | null;
    const readable =
      song?.key === key && typeof song.title === 'string' && Array.isArray(song.entries);
    return readable ? (song as Song) : undefined;
  } catch {
    return undefined;
  }
}

/** Wraps a source and lays this browser's local edits over its songs. */
export class LocalEditsSongSource implements SongSource {
  constructor(
    private readonly inner: SongSource,
    private readonly storage: KeyValueStorage | undefined,
  ) {}

  get id(): SongSourceId {
    return this.inner.id;
  }

  async list(): Promise<StoredSong[]> {
    return (await this.inner.list()).map((stored) => this.overlay(stored));
  }

  async get(key: string): Promise<StoredSong | undefined> {
    const stored = await this.inner.get(key);
    return stored && this.overlay(stored);
  }

  async save(song: Song): Promise<void> {
    // Taken before the first await, so later changes to `song` never reach storage.
    const { key } = song;
    const json = JSON.stringify(song);
    if (!(await this.inner.get(key))) throw new Error(`Song not found: ${key}`);

    const message = `Could not save "${key}" in this browser`;
    if (!this.storage) throw new LocalStorageError(message);
    try {
      this.storage.setItem(LOCAL_EDIT_PREFIX + key, json);
    } catch (cause) {
      throw new LocalStorageError(message, { cause });
    }
  }

  create(song: Song, lang: SongFolder): Promise<StoredSong> {
    return this.inner.create(song, lang);
  }

  delete(key: string): Promise<void> {
    return this.inner.delete(key);
  }

  async reset(key: string): Promise<void> {
    try {
      this.storage?.removeItem(LOCAL_EDIT_PREFIX + key);
    } catch (cause) {
      throw new LocalStorageError(`Could not reset "${key}" in this browser`, { cause });
    }
  }

  private overlay(stored: StoredSong): StoredSong {
    const song = this.readEdit(stored.song.key);
    return song ? { song, lang: stored.lang, source: stored.source, edited: true } : stored;
  }

  /** The local edit of `key`, or undefined when there is none or it can't be read. */
  private readEdit(key: string): Song | undefined {
    return readSongItem(this.storage, LOCAL_EDIT_PREFIX + key, key);
  }
}
