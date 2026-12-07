// Milestone 1, feature 4 "Song store".
// Covers the cases of the old app's tests/musicIndex.test.ts against the demo source,
// and the store's language rule and delegation against a fake source.
// Spec: docs/milestones/01-song-list-and-score-viewer/04-song-store.md
import { TestBed } from '@angular/core/testing';
import { SongFolder, DEMO_SONGS } from '../demo/demo-songs';
import { Song } from '../types';
import { DemoSongSource } from './demo-song-source';
import { NotSupportedError, SongSource, StoredSong } from './song-source';
import { SONG_SOURCE, SongStore } from './song-store';

const keys = (songs: StoredSong[]) => songs.map((s) => s.song.key);

const song = (key: string, title = key): Song => ({
  title,
  key,
  time: '4/4',
  isChristmas: false,
  published: true,
  entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
});
const stored = (key: string, lang: SongFolder, title?: string): StoredSong => ({
  song: song(key, title),
  lang,
  source: 'private',
});

/** A source the store has never heard of: it only knows the SongSource interface. */
class FakeSource implements SongSource {
  readonly id = 'private' as const;
  readonly calls: unknown[][] = [];
  constructor(public songs: StoredSong[]) {}

  async list() {
    this.calls.push(['list']);
    return this.songs;
  }
  async get(key: string) {
    this.calls.push(['get', key]);
    return this.songs.find((s) => s.song.key === key);
  }
  async save(s: Song) {
    this.calls.push(['save', s]);
  }
  async create(s: Song, lang: SongFolder) {
    this.calls.push(['create', s, lang]);
  }
  async delete(key: string) {
    this.calls.push(['delete', key]);
  }
}

describe('SongStore with the default (demo) source', () => {
  let store: SongStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(SongStore);
  });

  it('uses a DemoSongSource when nothing else is provided', () => {
    expect(TestBed.inject(SONG_SOURCE)).toBeInstanceOf(DemoSongSource);
  });

  // Old musicIndex.test.ts: "includes every song file in <lang>/ and shared/"
  it.each(['hu', 'en'] as const)('lists every %s song plus the shared ones', async (lang) => {
    const listed = await store.list(lang);
    expect(keys(listed)).toEqual([...DEMO_SONGS[lang], ...DEMO_SONGS.shared].map((s) => s.key));
    for (const s of listed) {
      expect(['shared', lang]).toContain(s.lang);
      expect(s.source).toBe('demo');
    }
  });

  // Old musicIndex.test.ts: "getAllSongs includes every song file in every folder"
  it('lists every song from every folder with listAll', async () => {
    expect(keys(await store.listAll())).toEqual(
      [...DEMO_SONGS.hu, ...DEMO_SONGS.en, ...DEMO_SONGS.shared].map((s) => s.key),
    );
  });

  // Old musicIndex.test.ts: "finds a song from another language folder"
  it('opens a song by key whatever the language, and gives undefined for an unknown key', async () => {
    expect((await store.get('mennybol-az-angyal'))?.song.title).toBe('Mennyből az angyal');
    expect((await store.get('ode-to-joy'))?.lang).toBe('en');
    expect(await store.get('no-such-song')).toBeUndefined();
  });

  it('passes on the demo source\'s "not supported yet" errors unchanged', async () => {
    await expect(store.save(song('ode-to-joy'))).rejects.toBeInstanceOf(NotSupportedError);
    await expect(store.create(song('brand-new'), 'en')).rejects.toThrow(/not supported yet/);
    await expect(store.delete('ode-to-joy')).rejects.toBeInstanceOf(NotSupportedError);
  });
});

describe('SongStore with a fake source swapped in', () => {
  let store: SongStore;
  let fake: FakeSource;

  beforeEach(() => {
    fake = new FakeSource([
      stored('hu-1', 'hu'),
      stored('shared-1', 'shared'),
      stored('en-1', 'en'),
      stored('hu-2', 'hu'),
      stored('shared-2', 'shared'),
      stored('en-2', 'en'),
    ]);
    TestBed.configureTestingModule({ providers: [{ provide: SONG_SOURCE, useValue: fake }] });
    store = TestBed.inject(SongStore);
  });

  it("lists the language's songs first, then the shared ones, each in source order", async () => {
    expect(keys(await store.list('hu'))).toEqual(['hu-1', 'hu-2', 'shared-1', 'shared-2']);
    expect(keys(await store.list('en'))).toEqual(['en-1', 'en-2', 'shared-1', 'shared-2']);
  });

  it('lists only shared songs for a language with none of its own', async () => {
    fake.songs = [stored('shared-1', 'shared'), stored('en-1', 'en')];
    expect(keys(await store.list('hu'))).toEqual(['shared-1']);
  });

  it('lists nothing when the source is empty', async () => {
    fake.songs = [];
    expect(await store.list('en')).toEqual([]);
    expect(await store.listAll()).toEqual([]);
  });

  it('lists everything in source order with listAll', async () => {
    expect(keys(await store.listAll())).toEqual([
      'hu-1',
      'shared-1',
      'en-1',
      'hu-2',
      'shared-2',
      'en-2',
    ]);
  });

  it("hands out the source's StoredSong objects as they are", async () => {
    const [first] = await store.listAll();
    expect(first).toBe(fake.songs[0]);
    expect(await store.get('en-2')).toBe(fake.songs[5]);
  });

  it('gets a song by key through the source, including keys with spaces', async () => {
    fake.songs = [...fake.songs, stored('the water is wide', 'en', 'The Water Is Wide')];
    expect((await store.get('the water is wide'))?.song.title).toBe('The Water Is Wide');
    expect(fake.calls).toContainEqual(['get', 'the water is wide']);
    expect(await store.get('missing')).toBeUndefined();
  });

  it('passes save, create and delete to the source', async () => {
    const changed = song('hu-1', 'Changed');
    const created = song('new-song');
    await store.save(changed);
    await store.create(created, 'shared');
    await store.delete('en-2');
    expect(fake.calls).toEqual([
      ['save', changed],
      ['create', created, 'shared'],
      ['delete', 'en-2'],
    ]);
  });

  it("passes on the source's errors unchanged", async () => {
    const failure = new Error('database unreachable');
    fake.list = () => Promise.reject(failure);
    fake.get = () => Promise.reject(failure);
    fake.save = () => Promise.reject(failure);
    await expect(store.list('en')).rejects.toBe(failure);
    await expect(store.listAll()).rejects.toBe(failure);
    await expect(store.get('en-1')).rejects.toBe(failure);
    await expect(store.save(song('en-1'))).rejects.toBe(failure);
  });

  it('reads the source afresh on every call (no cache)', async () => {
    expect(keys(await store.list('en'))).toEqual(['en-1', 'en-2', 'shared-1', 'shared-2']);
    fake.songs = [stored('en-3', 'en')];
    expect(keys(await store.list('en'))).toEqual(['en-3']);
    expect(keys(await store.listAll())).toEqual(['en-3']);
  });
});
