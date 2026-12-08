// Milestone 1, feature 4 "Song store".
// Spec: docs/milestones/01-song-list-and-score-viewer/04-song-store.md
// Milestone 2, feature 1 added reset: docs/milestones/02-editor/01-local-edits-in-the-song-store.md
import { DEMO_SONGS } from '../demo/demo-songs';
import { Song } from '../types';
import { DemoSongSource } from './demo-song-source';
import { NotSupportedError } from './song-source';

const newSong = (key: string): Song => ({
  title: key,
  key,
  time: '4/4',
  isChristmas: false,
  published: false,
  entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
});

describe('DemoSongSource', () => {
  let source: DemoSongSource;

  beforeEach(() => {
    source = new DemoSongSource();
  });

  it("has the source id 'demo'", () => {
    expect(source.id).toBe('demo');
  });

  it('lists every demo song in folder order hu, en, shared, tagged with its folder', async () => {
    const listed = await source.list();
    const expected = (['hu', 'en', 'shared'] as const).flatMap((lang) =>
      DEMO_SONGS[lang].map((song) => ({ key: song.key, lang, source: 'demo' })),
    );
    expect(listed.map((s) => ({ key: s.song.key, lang: s.lang, source: s.source }))).toEqual(
      expected,
    );
  });

  it('hands out songs equal to the shipped ones', async () => {
    const listed = await source.list();
    for (const { song, lang } of listed) {
      expect(DEMO_SONGS[lang]).toContainEqual(song);
    }
  });

  it('gets a song by key, from any folder', async () => {
    const hu = await source.get('mennybol-az-angyal');
    expect(hu?.lang).toBe('hu');
    expect(hu?.source).toBe('demo');
    expect(hu?.song.title).toBe(DEMO_SONGS.hu.find((s) => s.key === 'mennybol-az-angyal')?.title);

    const en = await source.get('ode-to-joy');
    expect(en?.lang).toBe('en');
    expect(en?.song.title).toBe('Ode to Joy');
  });

  it('returns undefined for an unknown key', async () => {
    expect(await source.get('no-such-song')).toBeUndefined();
    expect(await source.get('')).toBeUndefined();
  });

  it('hands out copies, so changing a returned song never changes the shipped one', async () => {
    const shipped = structuredClone(DEMO_SONGS.en.find((s) => s.key === 'ode-to-joy'));

    const fromGet = await source.get('ode-to-joy');
    fromGet!.song.title = 'Changed';
    fromGet!.song.entries[0].notes[0].note = 'c';

    const fromList = (await source.list()).find((s) => s.song.key === 'ode-to-joy');
    fromList!.song.entries.pop();

    expect(DEMO_SONGS.en.find((s) => s.key === 'ode-to-joy')).toEqual(shipped);
    expect((await source.get('ode-to-joy'))?.song).toEqual(shipped);
  });

  describe('writing is not supported yet', () => {
    it.each([
      [
        'save',
        (s: DemoSongSource) => s.save(newSong('ode-to-joy')),
        /^Saving songs is not supported yet/,
      ],
      [
        'create',
        (s: DemoSongSource) => s.create(newSong('brand-new'), 'en'),
        /^Creating songs is not supported yet/,
      ],
      [
        'delete',
        (s: DemoSongSource) => s.delete('ode-to-joy'),
        /^Deleting songs is not supported yet/,
      ],
      [
        'reset',
        (s: DemoSongSource) => s.reset('ode-to-joy'),
        /^Resetting songs is not supported yet/,
      ],
    ] as const)('%s rejects with a NotSupportedError', async (_name, call, message) => {
      const result = call(source);
      expect(result).toBeInstanceOf(Promise);
      await expect(result).rejects.toBeInstanceOf(NotSupportedError);
      await expect(call(source)).rejects.toThrow(message);
    });

    it('leaves the songs unchanged after a failed write', async () => {
      const before = await source.list();
      await source.save({ ...newSong('ode-to-joy') }).catch(() => undefined);
      await source.create(newSong('brand-new'), 'en').catch(() => undefined);
      await source.delete('ode-to-joy').catch(() => undefined);
      await source.reset('ode-to-joy').catch(() => undefined);
      expect(await source.list()).toEqual(before);
    });
  });
});

describe('NotSupportedError', () => {
  it("is an Error named 'NotSupportedError'", () => {
    const error = new NotSupportedError('Saving songs is not supported yet (demo source)');
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('NotSupportedError');
    expect(error.message).toBe('Saving songs is not supported yet (demo source)');
  });
});
