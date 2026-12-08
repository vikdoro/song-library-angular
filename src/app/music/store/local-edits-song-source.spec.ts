// Milestone 2, feature 1 "Local edits in the song store".
// Spec: docs/milestones/02-editor/01-local-edits-in-the-song-store.md
import { SongFolder } from '../demo/demo-songs';
import { Song } from '../types';
import { DemoSongSource } from './demo-song-source';
import {
  browserStorage,
  KeyValueStorage,
  LOCAL_EDIT_PREFIX,
  LocalEditsSongSource,
  LocalStorageError,
} from './local-edits-song-source';
import { NotSupportedError, SongSource, StoredSong } from './song-source';

/** An in-memory stand-in for localStorage, with switches to make each call fail. */
class MemoryStorage implements KeyValueStorage {
  readonly items = new Map<string, string>();
  failReads = false;
  failWrites = false;
  failRemoves = false;

  getItem(key: string): string | null {
    if (this.failReads) throw new DOMException('denied', 'SecurityError');
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (this.failWrites) throw new DOMException('full', 'QuotaExceededError');
    this.items.set(key, String(value));
  }
  removeItem(key: string): void {
    if (this.failRemoves) throw new DOMException('denied', 'SecurityError');
    this.items.delete(key);
  }
}

const storageKey = (key: string) => LOCAL_EDIT_PREFIX + key;

/** The shipped ode-to-joy with a new title and one note changed. */
async function editedOde(): Promise<Song> {
  const song = (await new DemoSongSource().get('ode-to-joy'))!.song;
  song.title = 'Ode to Joy (my version)';
  song.entries[0].notes[0].note = 'c2';
  return song;
}

const keys = (songs: StoredSong[]) => songs.map((s) => s.song.key);

describe('LocalEditsSongSource', () => {
  let storage: MemoryStorage;
  let source: LocalEditsSongSource;
  let shipped: StoredSong[];

  beforeEach(async () => {
    storage = new MemoryStorage();
    source = new LocalEditsSongSource(new DemoSongSource(), storage);
    shipped = await new DemoSongSource().list();
  });

  it("takes the wrapped source's id", () => {
    expect(source.id).toBe('demo');
  });

  it('with no edits, lists and gets exactly what the wrapped source has, unmarked', async () => {
    expect(await source.list()).toEqual(shipped);
    expect(await source.get('ode-to-joy')).toEqual(
      shipped.find((s) => s.song.key === 'ode-to-joy'),
    );
    expect(await source.get('no-such-song')).toBeUndefined();
    for (const s of await source.list()) expect(s).not.toHaveProperty('edited');
  });

  describe('save', () => {
    it('keeps the whole song under the prefixed key, as JSON', async () => {
      const song = await editedOde();
      await source.save(song);
      expect(JSON.parse(storage.items.get(storageKey('ode-to-joy'))!)).toEqual(song);
      expect([...storage.items.keys()]).toEqual([storageKey('ode-to-joy')]);
    });

    it('is seen by a new instance over the same storage, from get and list, marked as edited', async () => {
      const song = await editedOde();
      await source.save(song);

      const later = new LocalEditsSongSource(new DemoSongSource(), storage);
      expect(await later.get('ode-to-joy')).toEqual({
        song,
        lang: 'en',
        source: 'demo',
        edited: true,
      });

      const listed = await later.list();
      expect(keys(listed)).toEqual(keys(shipped));
      const ode = listed.find((s) => s.song.key === 'ode-to-joy')!;
      expect(ode).toEqual({ song, lang: 'en', source: 'demo', edited: true });
      for (const other of listed.filter((s) => s.song.key !== 'ode-to-joy')) {
        expect(other).not.toHaveProperty('edited');
        expect(other).toEqual(shipped.find((s) => s.song.key === other.song.key));
      }
    });

    it('keeps the song as it was at save time, and hands out fresh copies', async () => {
      const song = await editedOde();
      await source.save(song);
      const saved = structuredClone(song);

      song.title = 'Changed after saving';
      song.entries.pop();
      expect((await source.get('ode-to-joy'))!.song).toEqual(saved);

      const read = (await source.get('ode-to-joy'))!;
      read.song.title = 'Changed after reading';
      expect((await source.get('ode-to-joy'))!.song).toEqual(saved);
      expect((await source.list()).find((s) => s.song.key === 'ode-to-joy')!.song).toEqual(saved);
    });

    it('takes the snapshot when save is called, not when it resolves', async () => {
      const song = await editedOde();
      const saved = structuredClone(song);
      const pending = source.save(song);

      song.title = 'Changed while saving';
      song.entries.pop();
      await pending;
      expect(JSON.parse(storage.items.get(storageKey('ode-to-joy'))!)).toEqual(saved);
    });

    it('replaces an earlier edit', async () => {
      const first = await editedOde();
      await source.save(first);
      const second = { ...structuredClone(first), title: 'Second edit' };
      await source.save(second);
      expect((await source.get('ode-to-joy'))!.song.title).toBe('Second edit');
    });

    it('marks a song as edited even when it is saved unchanged', async () => {
      const unchanged = (await source.get('ode-to-joy'))!.song;
      await source.save(unchanged);
      expect(await source.get('ode-to-joy')).toEqual({
        song: unchanged,
        lang: 'en',
        source: 'demo',
        edited: true,
      });
    });

    it('works for keys with spaces', async () => {
      const water: Song = {
        title: 'The Water Is Wide',
        key: 'the water is wide',
        time: '3/4',
        isChristmas: false,
        published: true,
        entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
      };
      const inner: SongSource = {
        id: 'demo',
        list: async () => [{ song: structuredClone(water), lang: 'shared', source: 'demo' }],
        get: async (key) =>
          key === water.key
            ? { song: structuredClone(water), lang: 'shared', source: 'demo' }
            : undefined,
        save: () => Promise.reject(new Error('inner save must not be called')),
        create: () => Promise.reject(new Error('inner create must not be called')),
        delete: () => Promise.reject(new Error('inner delete must not be called')),
        reset: () => Promise.reject(new Error('inner reset must not be called')),
      };
      const spaced = new LocalEditsSongSource(inner, storage);
      await spaced.save({ ...water, title: 'Wide Water' });

      expect(storage.items.has('song-library:edit:the water is wide')).toBe(true);
      expect(await spaced.get('the water is wide')).toEqual({
        song: { ...water, title: 'Wide Water' },
        lang: 'shared' as SongFolder,
        source: 'demo',
        edited: true,
      });
    });

    it('rejects a song the wrapped source does not have, and stores nothing', async () => {
      const unknown = { ...(await editedOde()), key: 'brand-new' };
      await expect(source.save(unknown)).rejects.toThrow('Song not found: brand-new');
      expect(storage.items.size).toBe(0);
      expect(keys(await source.list())).toEqual(keys(shipped));
    });
  });

  describe('reset', () => {
    it('removes the local edit, and the shipped song comes back unmarked', async () => {
      await source.save(await editedOde());
      await source.reset('ode-to-joy');

      expect(storage.items.has(storageKey('ode-to-joy'))).toBe(false);
      expect(await source.get('ode-to-joy')).toEqual(
        shipped.find((s) => s.song.key === 'ode-to-joy'),
      );
      expect(await source.list()).toEqual(shipped);
      expect(await new LocalEditsSongSource(new DemoSongSource(), storage).list()).toEqual(shipped);
    });

    it('leaves other edits alone', async () => {
      await source.save(await editedOde());
      const twinkle = (await source.get('twinkle-twinkle-little-star'))!.song;
      await source.save({ ...twinkle, title: 'Twinkle (edited)' });
      await source.reset('ode-to-joy');
      expect(await source.get('twinkle-twinkle-little-star')).toMatchObject({
        song: { title: 'Twinkle (edited)' },
        edited: true,
      });
    });

    it('resolves and changes nothing for a song with no edit, or an unknown key', async () => {
      storage.items.set('unrelated', 'x');
      await expect(source.reset('ode-to-joy')).resolves.toBeUndefined();
      await expect(source.reset('no-such-song')).resolves.toBeUndefined();
      expect([...storage.items.entries()]).toEqual([['unrelated', 'x']]);
    });
  });

  describe('unreadable local edits are ignored', () => {
    const ode = () => shipped.find((s) => s.song.key === 'ode-to-joy')!;

    it.each([
      ['not JSON', '{oops'],
      ['JSON null', 'null'],
      ['a JSON string', '"hello"'],
      ['an array', '[]'],
      ['no entries', JSON.stringify({ key: 'ode-to-joy', title: 'X', time: '4/4' })],
      ['entries not an array', JSON.stringify({ key: 'ode-to-joy', title: 'X', entries: {} })],
      ['title not a string', JSON.stringify({ key: 'ode-to-joy', title: 1, entries: [] })],
      [
        'another key',
        JSON.stringify({ key: 'twinkle-twinkle-little-star', title: 'X', entries: [] }),
      ],
    ])(
      '%s: the shipped song is shown, unmarked, and the item is left alone',
      async (_name, raw) => {
        storage.items.set(storageKey('ode-to-joy'), raw);
        expect(await source.get('ode-to-joy')).toEqual(ode());
        expect(await source.list()).toEqual(shipped);
        expect(storage.items.get(storageKey('ode-to-joy'))).toBe(raw);
      },
    );

    it('still applies the readable edits next to an unreadable one', async () => {
      const twinkle = (await source.get('twinkle-twinkle-little-star'))!.song;
      await source.save({ ...twinkle, title: 'Twinkle (edited)' });
      storage.items.set(storageKey('ode-to-joy'), '{oops');
      const listed = await source.list();
      expect(listed.find((s) => s.song.key === 'twinkle-twinkle-little-star')).toMatchObject({
        song: { title: 'Twinkle (edited)' },
        edited: true,
      });
      expect(listed.find((s) => s.song.key === 'ode-to-joy')).toEqual(ode());
    });

    it('ignores stored edits for keys the wrapped source does not have', async () => {
      storage.items.set(
        storageKey('ghost'),
        JSON.stringify({ ...(await editedOde()), key: 'ghost' }),
      );
      expect(await source.list()).toEqual(shipped);
      expect(await source.get('ghost')).toBeUndefined();
    });
  });

  describe('when browser storage fails', () => {
    it('with no storage at all, the shipped songs still work and save rejects', async () => {
      const none = new LocalEditsSongSource(new DemoSongSource(), undefined);
      expect(await none.list()).toEqual(shipped);
      expect(await none.get('ode-to-joy')).toEqual(
        shipped.find((s) => s.song.key === 'ode-to-joy'),
      );
      await expect(none.save(await editedOde())).rejects.toBeInstanceOf(LocalStorageError);
      await expect(none.reset('ode-to-joy')).resolves.toBeUndefined();
    });

    it('when reading throws, the shipped songs are shown, unmarked', async () => {
      await source.save(await editedOde());
      storage.failReads = true;
      expect(await source.list()).toEqual(shipped);
      expect(await source.get('ode-to-joy')).toEqual(
        shipped.find((s) => s.song.key === 'ode-to-joy'),
      );
    });

    it('when writing throws, save rejects with a LocalStorageError and the earlier edit stays', async () => {
      const first = await editedOde();
      await source.save(first);
      storage.failWrites = true;

      const result = source.save({ ...first, title: 'Too big' });
      await expect(result).rejects.toBeInstanceOf(LocalStorageError);
      const error = await source.save({ ...first, title: 'Too big' }).catch((e: unknown) => e);
      expect((error as Error).message).toBe('Could not save "ode-to-joy" in this browser');
      expect((error as Error).cause).toBeInstanceOf(DOMException);
      expect((await source.get('ode-to-joy'))!.song).toEqual(first);
    });

    it('when removing throws, reset rejects with a LocalStorageError and the edit stays', async () => {
      const song = await editedOde();
      await source.save(song);
      storage.failRemoves = true;

      const error = await source.reset('ode-to-joy').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(LocalStorageError);
      expect((error as Error).message).toBe('Could not reset "ode-to-joy" in this browser');
      expect((error as Error).cause).toBeInstanceOf(DOMException);
      expect(await source.get('ode-to-joy')).toMatchObject({ song, edited: true });
    });

    it('never throws synchronously: failures are rejections', async () => {
      storage.failWrites = true;
      storage.failRemoves = true;
      const save = source.save(await editedOde());
      const reset = source.reset('ode-to-joy');
      expect(save).toBeInstanceOf(Promise);
      expect(reset).toBeInstanceOf(Promise);
      await save.catch(() => undefined);
      await reset.catch(() => undefined);
    });
  });

  describe('passing other calls to the wrapped source', () => {
    it('passes create and delete on, with their rejections unchanged', async () => {
      await expect(source.create(await editedOde(), 'en')).rejects.toBeInstanceOf(
        NotSupportedError,
      );
      await expect(source.delete('ode-to-joy')).rejects.toThrow(
        'Deleting songs is not supported yet (demo source)',
      );
    });

    it("passes on the wrapped source's read errors unchanged", async () => {
      const failure = new Error('source down');
      const inner = new DemoSongSource();
      inner.list = () => Promise.reject(failure);
      inner.get = () => Promise.reject(failure);
      const failing = new LocalEditsSongSource(inner, storage);
      await expect(failing.list()).rejects.toBe(failure);
      await expect(failing.get('ode-to-joy')).rejects.toBe(failure);
    });
  });
});

describe('LocalStorageError', () => {
  it("is an Error named 'LocalStorageError' that keeps its cause", () => {
    const cause = new Error('quota');
    const error = new LocalStorageError('Could not save "x" in this browser', { cause });
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('LocalStorageError');
    expect(error.message).toBe('Could not save "x" in this browser');
    expect(error.cause).toBe(cause);
  });
});

describe('browserStorage', () => {
  it("returns the browser's localStorage by default", () => {
    expect(browserStorage()).toBe(localStorage);
  });

  it('returns what the getter gives', () => {
    const memory = new MemoryStorage();
    expect(browserStorage(() => memory)).toBe(memory);
  });

  it('returns undefined when reaching the storage throws', () => {
    expect(
      browserStorage(() => {
        throw new DOMException('denied', 'SecurityError');
      }),
    ).toBeUndefined();
  });
});
