// Milestone 2, feature 14 "Create and delete songs": songs created in this browser.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import { SongFolder } from '../demo/demo-songs';
import { uniqueKey } from '../new-song';
import { Song } from '../types';
import { KeyValueStorage, LocalStorageError, readSongItem } from './local-edits-song-source';
import { SongSource, SongSourceId, StoredSong } from './song-source';

/** Storage key of a created song's document is this prefix followed by the song key, as is. */
export const LOCAL_SONG_PREFIX = 'song-library:local:';

/** Storage key of the list of created songs: a JSON array of `{ key, lang }`, oldest first. */
export const LOCAL_SONG_INDEX = 'song-library:local-songs';

/** One entry of the created-songs list. */
export interface LocalSongRef {
  key: string;
  lang: SongFolder;
}

const LANGS: readonly unknown[] = ['hu', 'en', 'shared'] satisfies SongFolder[];

function isRef(value: unknown): value is LocalSongRef {
  const ref = value as Partial<LocalSongRef> | null;
  return typeof ref?.key === 'string' && ref.key !== '' && LANGS.includes(ref.lang);
}

/** Wraps a source and adds the songs created in this browser to it. */
export class LocalSongsSongSource implements SongSource {
  constructor(
    private readonly inner: SongSource,
    private readonly storage: KeyValueStorage | undefined,
  ) {}

  get id(): SongSourceId {
    return this.inner.id;
  }

  async list(): Promise<StoredSong[]> {
    const inner = await this.inner.list();
    const local = this.readIndex().flatMap((ref) => this.readStored(ref) ?? []);
    const keys = new Set(local.map((stored) => stored.song.key));
    return [...inner.filter((stored) => !keys.has(stored.song.key)), ...local];
  }

  async get(key: string): Promise<StoredSong | undefined> {
    const ref = this.find(key);
    return (ref && this.readStored(ref)) ?? this.inner.get(key);
  }

  async save(song: Song): Promise<void> {
    // Taken before the first await, so later changes to `song` never reach storage.
    const { key } = song;
    const json = JSON.stringify(song);
    if (!this.find(key)) return this.inner.save(song);
    this.write(LOCAL_SONG_PREFIX + key, json, `Could not save "${key}" in this browser`);
  }

  async create(song: Song, lang: SongFolder): Promise<StoredSong> {
    // Taken before the first await, so later changes to `song` never reach storage.
    const snapshot = JSON.parse(JSON.stringify(song)) as Song;
    const message = `Could not create "${snapshot.title}" in this browser`;
    if (!this.storage) throw new LocalStorageError(message);

    const inner = await this.inner.list();
    // No await from here on, so two creates started together get different keys.
    const index = this.readIndex();
    const taken = [...inner.map((stored) => stored.song.key), ...index.map((ref) => ref.key)];
    const key = uniqueKey(snapshot.key, taken);
    const json = JSON.stringify({ ...snapshot, key });

    this.write(LOCAL_SONG_PREFIX + key, json, message);
    try {
      this.writeIndex([...index, { key, lang }], message);
    } catch (error) {
      this.remove(LOCAL_SONG_PREFIX + key);
      throw error;
    }
    return { song: JSON.parse(json) as Song, lang, source: 'local' };
  }

  async delete(key: string): Promise<void> {
    const index = this.readIndex();
    if (!index.some((ref) => ref.key === key)) return this.inner.delete(key);
    this.writeIndex(
      index.filter((ref) => ref.key !== key),
      `Could not delete "${key}" in this browser`,
    );
    this.remove(LOCAL_SONG_PREFIX + key);
  }

  async reset(key: string): Promise<void> {
    // A created song has no shipped version to go back to.
    if (!this.find(key)) return this.inner.reset(key);
  }

  /** The created songs' list; empty when there is none or it can't be read. */
  private readIndex(): LocalSongRef[] {
    try {
      const entries: unknown = JSON.parse(this.storage?.getItem(LOCAL_SONG_INDEX) ?? '[]');
      if (!Array.isArray(entries)) return [];
      const refs = new Map<string, LocalSongRef>();
      for (const entry of entries.filter(isRef)) {
        if (!refs.has(entry.key)) refs.set(entry.key, { key: entry.key, lang: entry.lang });
      }
      return [...refs.values()];
    } catch {
      return [];
    }
  }

  private find(key: string): LocalSongRef | undefined {
    return this.readIndex().find((ref) => ref.key === key);
  }

  /** The created song of `ref`, or undefined when its document can't be read. */
  private readStored({ key, lang }: LocalSongRef): StoredSong | undefined {
    const song = readSongItem(this.storage, LOCAL_SONG_PREFIX + key, key);
    return song && { song, lang, source: 'local' };
  }

  private writeIndex(index: LocalSongRef[], message: string): void {
    this.write(LOCAL_SONG_INDEX, JSON.stringify(index), message);
  }

  private write(storageKey: string, value: string, message: string): void {
    if (!this.storage) throw new LocalStorageError(message);
    try {
      this.storage.setItem(storageKey, value);
    } catch (cause) {
      throw new LocalStorageError(message, { cause });
    }
  }

  /** Best effort: a left-over document is not listed, and the next song with its key replaces it. */
  private remove(storageKey: string): void {
    try {
      this.storage?.removeItem(storageKey);
    } catch {
      // Ignored on purpose.
    }
  }
}
