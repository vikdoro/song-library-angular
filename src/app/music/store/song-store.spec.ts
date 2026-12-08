// Milestone 1, feature 4 "Song store".
// Covers the cases of the old app's tests/musicIndex.test.ts against the demo source,
// and the store's language rule and delegation against a fake source.
// Spec: docs/milestones/01-song-list-and-score-viewer/04-song-store.md
// Milestone 2, feature 1 (local edits by default, reset):
// docs/milestones/02-editor/01-local-edits-in-the-song-store.md
// Milestone 2, feature 14 (songs created in the browser by default, create resolves with the song):
// docs/milestones/02-editor/14-create-and-delete-songs.md
import { TestBed } from '@angular/core/testing';
import { SongFolder, DEMO_SONGS } from '../demo/demo-songs';
import { Song } from '../types';
import { DemoSongSource } from './demo-song-source';
import { LOCAL_EDIT_PREFIX } from './local-edits-song-source';
import {
  LOCAL_SONG_INDEX,
  LOCAL_SONG_PREFIX,
  LocalSongsSongSource,
} from './local-songs-song-source';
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
  async create(s: Song, lang: SongFolder): Promise<StoredSong> {
    this.calls.push(['create', s, lang]);
    return { song: { ...s, key: `${s.key}-2` }, lang, source: 'private' };
  }
  async delete(key: string) {
    this.calls.push(['delete', key]);
  }
  async reset(key: string) {
    this.calls.push(['reset', key]);
  }
}

describe('SongStore with the default (demo) source', () => {
  let store: SongStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(SongStore);
  });

  afterEach(() => localStorage.clear());

  it('uses created songs and local edits over the demo songs when nothing else is provided', () => {
    expect(TestBed.inject(SONG_SOURCE)).toBeInstanceOf(LocalSongsSongSource);
    expect(TestBed.inject(SONG_SOURCE).id).toBe('demo');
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

  it('refuses to delete a demo song', async () => {
    await expect(store.delete('ode-to-joy')).rejects.toBeInstanceOf(NotSupportedError);
    expect(await store.get('ode-to-joy')).toBeDefined();
  });

  it("creates a song in the browser's localStorage, kept across store instances", async () => {
    const created = await store.create(
      { ...song('ode-to-joy', 'Ode to Joy'), published: false },
      'hu',
    );
    expect(created).toEqual({
      song: { ...song('ode-to-joy-2', 'Ode to Joy'), published: false },
      lang: 'hu',
      source: 'local',
    });
    expect(JSON.parse(localStorage.getItem(LOCAL_SONG_PREFIX + 'ode-to-joy-2')!)).toEqual(
      created.song,
    );
    expect(JSON.parse(localStorage.getItem(LOCAL_SONG_INDEX)!)).toEqual([
      { key: 'ode-to-joy-2', lang: 'hu' },
    ]);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const later = TestBed.inject(SongStore);
    expect(await later.get('ode-to-joy-2')).toEqual(created);
    expect(keys(await later.list('hu')).at(-1)).toBe('ode-to-joy-2');
    expect(keys(await later.list('en'))).not.toContain('ode-to-joy-2');

    await later.delete('ode-to-joy-2');
    expect(localStorage.getItem(LOCAL_SONG_PREFIX + 'ode-to-joy-2')).toBeNull();
    expect(await later.get('ode-to-joy-2')).toBeUndefined();
  });

  it("keeps a saved demo song in the browser's localStorage, across store instances", async () => {
    const edited = { ...(await store.get('ode-to-joy'))!.song, title: 'Ode (edited)' };
    await store.save(edited);
    expect(JSON.parse(localStorage.getItem(LOCAL_EDIT_PREFIX + 'ode-to-joy')!)).toEqual(edited);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const later = TestBed.inject(SongStore);
    expect(later).not.toBe(store);
    expect(await later.get('ode-to-joy')).toEqual({
      song: edited,
      lang: 'en',
      source: 'demo',
      edited: true,
    });
    const listed = await later.list('en');
    expect(listed.find((s) => s.song.key === 'ode-to-joy')?.edited).toBe(true);
    expect(
      listed.find((s) => s.song.key === 'twinkle-twinkle-little-star')?.edited,
    ).toBeUndefined();
  });

  it('resets a saved demo song to the shipped one', async () => {
    const shipped = await new DemoSongSource().get('ode-to-joy');
    await store.save({ ...shipped!.song, title: 'Ode (edited)' });
    await store.reset('ode-to-joy');
    expect(localStorage.getItem(LOCAL_EDIT_PREFIX + 'ode-to-joy')).toBeNull();
    expect(await store.get('ode-to-joy')).toEqual(shipped);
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

  it('passes save, create, delete and reset to the source', async () => {
    const changed = song('hu-1', 'Changed');
    const created = song('new-song');
    await store.save(changed);
    expect(await store.create(created, 'shared')).toEqual({
      song: song('new-song-2', 'new-song'),
      lang: 'shared',
      source: 'private',
    });
    await store.delete('en-2');
    await store.reset('the water is wide');
    expect(fake.calls).toEqual([
      ['save', changed],
      ['create', created, 'shared'],
      ['delete', 'en-2'],
      ['reset', 'the water is wide'],
    ]);
  });

  it("passes on the source's errors unchanged", async () => {
    const failure = new Error('database unreachable');
    fake.list = () => Promise.reject(failure);
    fake.get = () => Promise.reject(failure);
    fake.save = () => Promise.reject(failure);
    fake.reset = () => Promise.reject(failure);
    await expect(store.list('en')).rejects.toBe(failure);
    await expect(store.listAll()).rejects.toBe(failure);
    await expect(store.get('en-1')).rejects.toBe(failure);
    await expect(store.save(song('en-1'))).rejects.toBe(failure);
    await expect(store.reset('en-1')).rejects.toBe(failure);
  });

  it('reads the source afresh on every call (no cache)', async () => {
    expect(keys(await store.list('en'))).toEqual(['en-1', 'en-2', 'shared-1', 'shared-2']);
    fake.songs = [stored('en-3', 'en')];
    expect(keys(await store.list('en'))).toEqual(['en-3']);
    expect(keys(await store.listAll())).toEqual(['en-3']);
  });
});
