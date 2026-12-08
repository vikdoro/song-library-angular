// Milestone 2, feature 14 "Create and delete songs": songs created in this browser, layered over
// the demo songs with their local edits, in an in-memory storage with failure switches.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import { Song } from '../types';
import { newSong } from '../new-song';
import { DemoSongSource } from './demo-song-source';
import {
  KeyValueStorage,
  LOCAL_EDIT_PREFIX,
  LocalEditsSongSource,
  LocalStorageError,
} from './local-edits-song-source';
import {
  LOCAL_SONG_INDEX,
  LOCAL_SONG_PREFIX,
  LocalSongsSongSource,
} from './local-songs-song-source';
import { NotSupportedError, SongSource, StoredSong } from './song-source';

/** An in-memory stand-in for localStorage, with switches to make each call fail. */
class MemoryStorage implements KeyValueStorage {
  readonly items = new Map<string, string>();
  failReads = false;
  failWrites = false;
  /** Only writes to this storage key fail (when set). */
  failWritesTo: string | null = null;
  failRemoves = false;
  readonly calls: string[] = [];

  getItem(key: string): string | null {
    if (this.failReads) throw new DOMException('denied', 'SecurityError');
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.calls.push(`set ${key}`);
    if (this.failWrites || this.failWritesTo === key) {
      throw new DOMException('full', 'QuotaExceededError');
    }
    this.items.set(key, String(value));
  }
  removeItem(key: string): void {
    this.calls.push(`remove ${key}`);
    if (this.failRemoves) throw new DOMException('denied', 'SecurityError');
    this.items.delete(key);
  }
}

const songKey = (key: string) => LOCAL_SONG_PREFIX + key;
const keys = (songs: StoredSong[]) => songs.map((s) => s.song.key);
const index = (storage: MemoryStorage) => JSON.parse(storage.items.get(LOCAL_SONG_INDEX) ?? 'null');
const stored = (storage: MemoryStorage, key: string) =>
  JSON.parse(storage.items.get(songKey(key)) ?? 'null');

/** A song document as `newSong` makes it, with a chosen key. */
const draft = (title: string, key?: string): Song => {
  const song = newSong(title);
  return key === undefined ? song : { ...song, key };
};

/** `draft('Canon')` written out, for test tables (built before any test runs). */
const CANON: Song = {
  title: 'Canon',
  key: 'canon',
  time: '4/4',
  isChristmas: false,
  published: false,
  entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
};

describe('LocalSongsSongSource', () => {
  let storage: MemoryStorage;
  let edits: LocalEditsSongSource;
  let source: LocalSongsSongSource;
  let shipped: StoredSong[];

  /** A new source over the same storage, as after a reload. */
  const reload = () =>
    new LocalSongsSongSource(new LocalEditsSongSource(new DemoSongSource(), storage), storage);

  beforeEach(async () => {
    storage = new MemoryStorage();
    edits = new LocalEditsSongSource(new DemoSongSource(), storage);
    source = new LocalSongsSongSource(edits, storage);
    shipped = await new DemoSongSource().list();
  });

  it("takes the wrapped source's id", () => {
    expect(source.id).toBe('demo');
  });

  it('with nothing created, lists and gets exactly what the wrapped source has', async () => {
    expect(await source.list()).toEqual(shipped);
    expect(await source.get('ode-to-joy')).toEqual(
      shipped.find((s) => s.song.key === 'ode-to-joy'),
    );
    expect(await source.get('missing')).toBeUndefined();
    expect(storage.calls).toEqual([]);
  });

  describe('create', () => {
    it('stores the document and the index entry, and resolves with the stored song', async () => {
      const song = draft('Amazing Grace');
      const created = await source.create(song, 'en');

      expect(created).toEqual({ song, lang: 'en', source: 'local' });
      expect(storage.items.get(songKey('amazing-grace'))).toBe(JSON.stringify(song));
      expect(index(storage)).toEqual([{ key: 'amazing-grace', lang: 'en' }]);
      expect(created.song).not.toBe(song);
    });

    it('writes the document first, then the index', async () => {
      await source.create(draft('Amazing Grace'), 'en');
      expect(storage.calls).toEqual([`set ${songKey('amazing-grace')}`, `set ${LOCAL_SONG_INDEX}`]);
    });

    it('lists created songs after the wrapped songs, oldest first, and a new instance sees them', async () => {
      await source.create(draft('Amazing Grace'), 'en');
      await source.create(draft('Tavaszi dal'), 'hu');
      await source.create(draft('Canon'), 'shared');

      for (const s of [source, reload()]) {
        const listed = await s.list();
        expect(keys(listed)).toEqual([...keys(shipped), 'amazing-grace', 'tavaszi-dal', 'canon']);
        expect(listed.slice(shipped.length)).toEqual([
          { song: draft('Amazing Grace'), lang: 'en', source: 'local' },
          { song: draft('Tavaszi dal'), lang: 'hu', source: 'local' },
          { song: draft('Canon'), lang: 'shared', source: 'local' },
        ]);
        expect(await s.get('tavaszi-dal')).toEqual({
          song: draft('Tavaszi dal'),
          lang: 'hu',
          source: 'local',
        });
      }
    });

    it('never marks a created song as edited', async () => {
      await source.create(draft('Canon'), 'en');
      const got = await source.get('canon');
      expect(got).not.toHaveProperty('edited');
      expect((await source.list()).at(-1)).not.toHaveProperty('edited');
    });

    it('adds -2, -3, … when the key is taken by a demo song', async () => {
      const first = await source.create(draft('Ode to Joy'), 'en');
      const second = await source.create(draft('Ode to Joy!'), 'hu');
      expect(first.song.key).toBe('ode-to-joy-2');
      expect(second.song.key).toBe('ode-to-joy-3');
      expect(first.song.title).toBe('Ode to Joy');
      expect(stored(storage, 'ode-to-joy-2')).toMatchObject({ key: 'ode-to-joy-2' });
      expect(index(storage)).toEqual([
        { key: 'ode-to-joy-2', lang: 'en' },
        { key: 'ode-to-joy-3', lang: 'hu' },
      ]);
      // The demo song is still there, unchanged.
      expect((await source.get('ode-to-joy'))?.source).toBe('demo');
    });

    it('adds a suffix when the key is taken by another created song', async () => {
      await source.create(draft('Canon'), 'en');
      expect((await source.create(draft('canon!'), 'en')).song.key).toBe('canon-2');
      expect((await reload().create(draft('Canon'), 'hu')).song.key).toBe('canon-3');
    });

    it('counts keys in the index as taken even when their document is unreadable', async () => {
      storage.items.set(LOCAL_SONG_INDEX, JSON.stringify([{ key: 'canon', lang: 'en' }]));
      storage.items.set(songKey('canon'), '{oops');
      expect((await source.create(draft('Canon'), 'en')).song.key).toBe('canon-2');
    });

    it('uses "song" when the wanted key is empty', async () => {
      expect((await source.create(draft('!!!', ''), 'en')).song.key).toBe('song');
      expect((await source.create(draft('???', ''), 'en')).song.key).toBe('song-2');
    });

    it('takes a snapshot when called: later changes to the song do not reach storage', async () => {
      const song = draft('Canon');
      const pending = source.create(song, 'en');
      song.title = 'Changed';
      song.entries.push({ notes: [{ note: 'd1', time: 'fourth' }] });
      const created = await pending;
      expect(created.song.title).toBe('Canon');
      expect(stored(storage, 'canon').title).toBe('Canon');
      expect(stored(storage, 'canon').entries).toHaveLength(1);
    });

    it('hands out fresh copies on every read', async () => {
      await source.create(draft('Canon'), 'en');
      const a = (await source.get('canon'))!;
      a.song.title = 'Changed';
      expect((await source.get('canon'))!.song.title).toBe('Canon');
      expect((await source.list()).at(-1)!.song.title).toBe('Canon');
    });

    it('never calls create on the wrapped source', async () => {
      edits.create = () => Promise.reject(new Error('must not be called'));
      await expect(source.create(draft('Canon'), 'en')).resolves.toMatchObject({
        source: 'local',
      });
    });

    it('gives two creates started together different keys', async () => {
      const [a, b] = await Promise.all([
        source.create(draft('Canon'), 'en'),
        source.create(draft('Canon'), 'en'),
      ]);
      expect([a.song.key, b.song.key].sort()).toEqual(['canon', 'canon-2']);
      expect(index(storage)).toHaveLength(2);
    });
  });

  describe('save', () => {
    it('replaces the document of a created song, keeping its language and place', async () => {
      await source.create(draft('Canon'), 'hu');
      await source.create(draft('Amazing Grace'), 'en');
      const changed = { ...draft('Canon'), title: 'Canon in D', published: true };
      await source.save(changed);

      expect(stored(storage, 'canon')).toEqual(changed);
      expect(index(storage)).toEqual([
        { key: 'canon', lang: 'hu' },
        { key: 'amazing-grace', lang: 'en' },
      ]);
      const listed = await reload().list();
      expect(listed.slice(shipped.length)).toEqual([
        { song: changed, lang: 'hu', source: 'local' },
        { song: draft('Amazing Grace'), lang: 'en', source: 'local' },
      ]);
      // A created song has no shipped version: no local edit is written for it.
      expect(storage.items.has(LOCAL_EDIT_PREFIX + 'canon')).toBe(false);
      expect(await source.get('canon')).not.toHaveProperty('edited');
    });

    it('passes a demo song to the wrapped source, which keeps it as a local edit', async () => {
      const ode = (await source.get('ode-to-joy'))!.song;
      ode.title = 'Ode (mine)';
      await source.save(ode);
      expect(JSON.parse(storage.items.get(LOCAL_EDIT_PREFIX + 'ode-to-joy')!)).toEqual(ode);
      expect(await source.get('ode-to-joy')).toEqual({
        song: ode,
        lang: 'en',
        source: 'demo',
        edited: true,
      });
    });

    it('passes an unknown key to the wrapped source, which rejects it', async () => {
      await expect(source.save(draft('Nope'))).rejects.toThrow('Song not found: nope');
      expect(storage.items.size).toBe(0);
    });

    it('takes a snapshot when called', async () => {
      await source.create(draft('Canon'), 'en');
      const song = { ...draft('Canon'), title: 'Saved' };
      const pending = source.save(song);
      song.title = 'Changed later';
      await pending;
      expect(stored(storage, 'canon').title).toBe('Saved');
    });

    it('overwrites an unreadable document of an indexed song', async () => {
      storage.items.set(LOCAL_SONG_INDEX, JSON.stringify([{ key: 'canon', lang: 'en' }]));
      storage.items.set(songKey('canon'), '{oops');
      await source.save(draft('Canon'));
      expect(await source.get('canon')).toEqual({
        song: draft('Canon'),
        lang: 'en',
        source: 'local',
      });
    });
  });

  describe('delete', () => {
    it('removes the song from the index and its document, and a new instance agrees', async () => {
      await source.create(draft('Canon'), 'en');
      await source.create(draft('Amazing Grace'), 'en');
      await source.delete('canon');

      expect(index(storage)).toEqual([{ key: 'amazing-grace', lang: 'en' }]);
      expect(storage.items.has(songKey('canon'))).toBe(false);
      for (const s of [source, reload()]) {
        expect(await s.get('canon')).toBeUndefined();
        expect(keys(await s.list())).toEqual([...keys(shipped), 'amazing-grace']);
      }
    });

    it('writes the index before removing the document', async () => {
      await source.create(draft('Canon'), 'en');
      storage.calls.length = 0;
      await source.delete('canon');
      expect(storage.calls).toEqual([`set ${LOCAL_SONG_INDEX}`, `remove ${songKey('canon')}`]);
    });

    it('frees the key for the next new song', async () => {
      await source.create(draft('Canon'), 'en');
      await source.delete('canon');
      expect((await source.create(draft('Canon'), 'en')).song.key).toBe('canon');
    });

    it('passes a demo song to the wrapped source, which refuses it', async () => {
      await expect(source.delete('ode-to-joy')).rejects.toBeInstanceOf(NotSupportedError);
      expect(await source.get('ode-to-joy')).toBeDefined();
    });

    it('passes an unknown key to the wrapped source', async () => {
      await expect(source.delete('nope')).rejects.toBeInstanceOf(NotSupportedError);
      expect(storage.calls).toEqual([]);
    });
  });

  describe('reset', () => {
    it('leaves a created song alone: it has no original to go back to', async () => {
      await source.create(draft('Canon'), 'en');
      storage.calls.length = 0;
      await expect(source.reset('canon')).resolves.toBeUndefined();
      expect(storage.calls).toEqual([]);
      expect(await source.get('canon')).toEqual({
        song: draft('Canon'),
        lang: 'en',
        source: 'local',
      });
    });

    it('passes a demo song to the wrapped source, which removes its local edit', async () => {
      const ode = (await source.get('ode-to-joy'))!.song;
      ode.title = 'Ode (mine)';
      await source.save(ode);
      await source.reset('ode-to-joy');
      expect(await source.get('ode-to-joy')).toEqual(
        shipped.find((s) => s.song.key === 'ode-to-joy'),
      );
    });
  });

  describe('a created song with the key of a demo song', () => {
    // Can only happen when a later app version ships a demo song with that key.
    beforeEach(() => {
      storage.items.set(LOCAL_SONG_INDEX, JSON.stringify([{ key: 'ode-to-joy', lang: 'hu' }]));
      storage.items.set(songKey('ode-to-joy'), JSON.stringify(draft('My Ode', 'ode-to-joy')));
    });

    it('wins: it replaces the demo song in get and list, at the end of the list', async () => {
      expect(await source.get('ode-to-joy')).toEqual({
        song: draft('My Ode', 'ode-to-joy'),
        lang: 'hu',
        source: 'local',
      });
      const listed = await source.list();
      expect(keys(listed).filter((k) => k === 'ode-to-joy')).toHaveLength(1);
      expect(listed.at(-1)?.source).toBe('local');
    });

    it('is the one saved and deleted, and the demo song comes back after the delete', async () => {
      await source.save({ ...draft('My Ode', 'ode-to-joy'), title: 'My Ode 2' });
      expect(stored(storage, 'ode-to-joy').title).toBe('My Ode 2');
      expect(storage.items.has(LOCAL_EDIT_PREFIX + 'ode-to-joy')).toBe(false);

      await source.delete('ode-to-joy');
      expect(await source.get('ode-to-joy')).toEqual(
        shipped.find((s) => s.song.key === 'ode-to-joy'),
      );
    });
  });

  describe('unreadable items are ignored, never removed or rewritten by reads', () => {
    it.each([
      ['not JSON', '{oops'],
      ['null', 'null'],
      ['an object', '{"key":"canon","lang":"en"}'],
      ['a string', '"canon"'],
    ])('an index that is %s means no created songs', async (_label, value) => {
      storage.items.set(LOCAL_SONG_INDEX, value);
      storage.items.set(songKey('canon'), JSON.stringify(draft('Canon')));
      expect(await source.list()).toEqual(shipped);
      expect(await source.get('canon')).toBeUndefined();
      expect(storage.items.get(LOCAL_SONG_INDEX)).toBe(value);
    });

    it('skips index entries that are not { key, lang } with a known language, and repeats', async () => {
      storage.items.set(
        LOCAL_SONG_INDEX,
        JSON.stringify([
          { key: 'a', lang: 'en' },
          null,
          'b',
          { key: '', lang: 'en' },
          { key: 'c', lang: 'de' },
          { key: 7, lang: 'en' },
          { lang: 'hu' },
          { key: 'a', lang: 'hu' },
          { key: 'd', lang: 'shared' },
        ]),
      );
      for (const key of ['a', 'b', 'c', 'd']) {
        storage.items.set(songKey(key), JSON.stringify(draft(key.toUpperCase(), key)));
      }
      const listed = await source.list();
      expect(listed.slice(shipped.length)).toEqual([
        { song: draft('A', 'a'), lang: 'en', source: 'local' },
        { song: draft('D', 'd'), lang: 'shared', source: 'local' },
      ]);
      expect(await source.get('c')).toBeUndefined();
    });

    it.each([
      ['missing', undefined],
      ['not JSON', '{oops'],
      ['null', 'null'],
      ['an array', '[]'],
      ['stored under another key', JSON.stringify({ ...CANON, key: 'other' })],
      ['without a string title', JSON.stringify({ ...CANON, title: 3 })],
      ['without an entries array', JSON.stringify({ ...CANON, entries: {} })],
    ])('skips a song whose document is %s, and keeps the others', async (_label, value) => {
      storage.items.set(
        LOCAL_SONG_INDEX,
        JSON.stringify([
          { key: 'canon', lang: 'en' },
          { key: 'amazing-grace', lang: 'en' },
        ]),
      );
      if (value !== undefined) storage.items.set(songKey('canon'), value);
      storage.items.set(songKey('amazing-grace'), JSON.stringify(draft('Amazing Grace')));

      expect(keys(await source.list())).toEqual([...keys(shipped), 'amazing-grace']);
      expect(await source.get('canon')).toBeUndefined();
      expect(storage.items.get(songKey('canon'))).toBe(value);
      expect(storage.calls).toEqual([]);
    });

    it('a create over an unreadable index starts a new one', async () => {
      storage.items.set(LOCAL_SONG_INDEX, '{oops');
      await source.create(draft('Canon'), 'en');
      expect(index(storage)).toEqual([{ key: 'canon', lang: 'en' }]);
    });
  });

  describe('browser storage failures', () => {
    it('with no storage: demo songs work, nothing is created, create rejects', async () => {
      const none = new LocalSongsSongSource(
        new LocalEditsSongSource(new DemoSongSource(), undefined),
        undefined,
      );
      expect(await none.list()).toEqual(shipped);
      const error = await none.create(draft('Canon'), 'en').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(LocalStorageError);
      expect((error as Error).message).toBe('Could not create "Canon" in this browser');
      expect((error as Error).cause).toBeUndefined();
      await expect(none.delete('canon')).rejects.toBeInstanceOf(NotSupportedError);
    });

    it('when reading throws, there are no created songs and the demo songs still work', async () => {
      await source.create(draft('Canon'), 'en');
      storage.failReads = true;
      expect(await source.list()).toEqual(shipped);
      expect(await source.get('canon')).toBeUndefined();
    });

    it('when writing the document throws, create rejects and nothing changes', async () => {
      await source.create(draft('Canon'), 'en');
      const before = new Map(storage.items);
      storage.failWritesTo = songKey('amazing-grace');
      const error = await source.create(draft('Amazing Grace'), 'en').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(LocalStorageError);
      expect((error as Error).message).toBe('Could not create "Amazing Grace" in this browser');
      expect((error as Error).cause).toBeInstanceOf(DOMException);
      expect(storage.items).toEqual(before);
    });

    it('when writing the index throws, create rejects and removes the document it wrote', async () => {
      const before = new Map(storage.items);
      storage.failWritesTo = LOCAL_SONG_INDEX;
      const error = await source.create(draft('Canon'), 'en').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(LocalStorageError);
      expect((error as Error).message).toBe('Could not create "Canon" in this browser');
      expect((error as Error).cause).toBeInstanceOf(DOMException);
      expect(storage.items).toEqual(before);
      expect(await source.get('canon')).toBeUndefined();
    });

    it('when writing the index and removing the document both throw, create still rejects', async () => {
      storage.failWritesTo = LOCAL_SONG_INDEX;
      storage.failRemoves = true;
      await expect(source.create(draft('Canon'), 'en')).rejects.toBeInstanceOf(LocalStorageError);
      // The orphaned document is not listed.
      expect(await source.get('canon')).toBeUndefined();
    });

    it('when saving a created song throws, save rejects and the earlier version stays', async () => {
      await source.create(draft('Canon'), 'en');
      storage.failWrites = true;
      const error = await source
        .save({ ...draft('Canon'), title: 'Changed' })
        .catch((e: unknown) => e);
      expect(error).toBeInstanceOf(LocalStorageError);
      expect((error as Error).message).toBe('Could not save "canon" in this browser');
      expect((error as Error).cause).toBeInstanceOf(DOMException);
      expect((await source.get('canon'))?.song.title).toBe('Canon');
    });

    it('when writing the index throws, delete rejects and the song stays', async () => {
      await source.create(draft('Canon'), 'en');
      storage.failWrites = true;
      const error = await source.delete('canon').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(LocalStorageError);
      expect((error as Error).message).toBe('Could not delete "canon" in this browser');
      expect((error as Error).cause).toBeInstanceOf(DOMException);
      expect(await source.get('canon')).toBeDefined();
    });

    it('when only removing the document throws, delete still resolves and the song is gone', async () => {
      await source.create(draft('Canon'), 'en');
      storage.failRemoves = true;
      await expect(source.delete('canon')).resolves.toBeUndefined();
      expect(await source.get('canon')).toBeUndefined();
      expect(keys(await source.list())).toEqual(keys(shipped));
      // The left-over document is overwritten by the next song with that key.
      storage.failRemoves = false;
      await source.create({ ...draft('Canon'), time: '3/4' }, 'hu');
      expect(await source.get('canon')).toMatchObject({ song: { time: '3/4' }, lang: 'hu' });
    });

    it('never throws synchronously: failures are rejections', async () => {
      await source.create(draft('Canon'), 'en');
      storage.failWrites = true;
      const calls = [
        source.create(draft('Amazing Grace'), 'en'),
        source.save(draft('Canon')),
        source.delete('canon'),
      ];
      for (const call of calls) expect(call).toBeInstanceOf(Promise);
      await Promise.all(calls.map((c) => c.catch(() => undefined)));
    });
  });

  describe('errors from the wrapped source', () => {
    it('are passed on unchanged by list, get and create', async () => {
      const failure = new Error('source down');
      const inner: SongSource = new DemoSongSource();
      inner.list = () => Promise.reject(failure);
      inner.get = () => Promise.reject(failure);
      const failing = new LocalSongsSongSource(inner, storage);
      await expect(failing.list()).rejects.toBe(failure);
      await expect(failing.get('ode-to-joy')).rejects.toBe(failure);
      await expect(failing.create(draft('Canon'), 'en')).rejects.toBe(failure);
      expect(storage.calls).toEqual([]);
    });
  });
});
