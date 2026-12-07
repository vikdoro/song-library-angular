// Milestone 1, feature 3 "Song types and demo songs".
// Spec: docs/milestones/01-song-list-and-score-viewer/03-song-types-and-demo-songs.md
import { Entry, NoteName, NoteTime, Song } from '../types';
import { DEMO_SONGS, SongFolder } from './demo-songs';

const FOLDERS: readonly SongFolder[] = ['hu', 'en', 'shared'];
const all = (): Song[] => FOLDERS.flatMap((folder) => [...DEMO_SONGS[folder]]);
const byKey = (key: string): Song => {
  const song = all().find((s) => s.key === key);
  if (!song) throw new Error(`demo song ${key} is missing`);
  return song;
};

const NOTE_NAMES: readonly string[] = [
  'c',
  'd',
  'e',
  'f',
  'g',
  'a',
  'b',
  'c1',
  'd1',
  'e1',
  'f1',
  'g1',
  'a1',
  'b1',
  'c2',
  'd2',
  'e2',
  'rest',
];
// Length in quarter notes, as DURATIONS in the old src/print/layout.ts.
const DURATIONS: Record<string, number> = {
  full: 4,
  half: 2,
  dottedHalf: 3,
  fourth: 1,
  dottedFourth: 1.5,
  eighth: 0.5,
  dottedEighth: 0.75,
  sixteenth: 0.25,
  halfRest: 2,
  dottedHalfRest: 3,
  fourthRest: 1,
  dottedFourthRest: 1.5,
  eighthRest: 0.5,
};

const hasLyrics = (s: Song) => s.entries.some((e) => e.notes.some((n) => n.lyrics !== undefined));
const hasRepeats = (s: Song) =>
  s.entries.some((e) => e.startsRepeat) && s.entries.some((e) => e.endsRepeat);
const hasSections = (s: Song) => s.entries.some((e) => e.sectionStart);

// Canonical JSON (sorted keys, undefined dropped) hashed with 32-bit FNV-1a.
// Used to pin the Hungarian songs as exact copies of the old app's files.
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return `{${Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}
function fingerprint(song: Song): string {
  const text = canonical(song);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `${text.length}:${hash.toString(16).padStart(8, '0')}`;
}

// Compact melody notation for the songs written for this repo: "<note>:<q|h|e|q.>".
const TIMES: Record<string, NoteTime> = {
  q: 'fourth',
  h: 'half',
  e: 'eighth',
  'q.': 'dottedFourth',
};
function melody(...lines: string[]): Entry[] {
  return lines
    .join(' ')
    .split(/\s+/)
    .map((token) => {
      const [note, time] = token.split(':');
      return { notes: [{ note: note as NoteName, time: TIMES[time] }] };
    });
}
function withLyrics(entries: Entry[], lines: string[][]): Entry[] {
  const words = lines.flat();
  expect(words).toHaveLength(entries.length);
  return entries.map((e, i) => ({ ...e, notes: [{ ...e.notes[0], lyrics: words[i] }] }));
}

describe('demo songs', () => {
  it('are the six agreed songs, in their language folders', () => {
    expect(DEMO_SONGS.hu.map((s) => s.key)).toEqual([
      'en-elmentem-a-vasarba-felpenzzel',
      'mennybol-az-angyal',
      'tavaszi-szel-vizet-araszt',
      'tavaszi-szel-vizet-araszt-ketszolamu',
    ]);
    expect(DEMO_SONGS.en.map((s) => s.key)).toEqual(['ode-to-joy', 'twinkle-twinkle-little-star']);
    expect(DEMO_SONGS.shared).toEqual([]);
  });

  it('have unique, non-empty keys across all folders', () => {
    const keys = all().map((s) => s.key);
    expect(keys.length).toBeGreaterThanOrEqual(4);
    expect(keys.length).toBeLessThanOrEqual(6);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) expect(key.trim()).not.toBe('');
  });

  it('cover Hungarian and English, with and without lyrics, and repeats with sections', () => {
    for (const folder of ['hu', 'en'] as const) {
      expect(DEMO_SONGS[folder].length, folder).toBeGreaterThan(0);
    }
    expect(all().some(hasLyrics)).toBe(true);
    expect(all().some((s) => !hasLyrics(s))).toBe(true);
    expect(all().some((s) => hasRepeats(s) && hasSections(s))).toBe(true);
  });

  it('have published songs in both languages and at least one draft', () => {
    expect(DEMO_SONGS.hu.some((s) => s.published)).toBe(true);
    expect(DEMO_SONGS.en.some((s) => s.published)).toBe(true);
    expect(all().some((s) => !s.published)).toBe(true);
  });

  it('are never parked (milestone 1 has no Parked group)', () => {
    for (const song of all()) expect(song.parked, song.key).toBeUndefined();
  });

  it('pass the old validator rules', () => {
    for (const song of all()) {
      const at = song.key;
      expect(song.title.trim(), at).not.toBe('');
      expect(song.time, at).toMatch(/^\d+\/\d+$/);
      expect(song.entries.length, at).toBeGreaterThan(0);
      song.entries.forEach((entry, i) => {
        expect(entry.notes.length, `${at} entry ${i}`).toBeGreaterThan(0);
        for (const n of entry.notes) {
          expect(NOTE_NAMES, `${at} entry ${i}`).toContain(n.note);
          expect(Object.keys(DURATIONS), `${at} entry ${i}`).toContain(n.time);
          expect(n.note === 'rest', `${at} entry ${i}: rest note and rest time go together`).toBe(
            n.time.endsWith('Rest'),
          );
        }
      });
      const phrases = song.phrases ?? [];
      phrases.forEach((p, i) => {
        expect(Number.isInteger(p) && p >= 0 && p < song.entries.length, `${at} phrase ${p}`).toBe(
          true,
        );
        if (i > 0) expect(p, `${at} phrases ascend`).toBeGreaterThan(phrases[i - 1]);
      });
    }
  });

  it('put repeat signs on bar boundaries', () => {
    for (const song of all().filter(hasRepeats)) {
      const [beats, unit] = song.time.split('/').map(Number);
      const barLength = beats * (4 / unit);
      let position = 0; // in quarter notes, as the old findBarEnds (first note's time)
      song.entries.forEach((entry, i) => {
        if (entry.startsRepeat)
          expect(position % barLength, `${song.key} entry ${i} starts a bar`).toBe(0);
        position += DURATIONS[entry.notes[0].time];
        if (entry.endsRepeat)
          expect(position % barLength, `${song.key} entry ${i} ends a bar`).toBe(0);
      });
    }
  });

  describe('Hungarian songs are exact copies of the old app files', () => {
    it.each([
      // key, old file in the old app's src/music/hu/, entries, fingerprint of the whole song
      ['tavaszi-szel-vizet-araszt', 'tavaszi_szel_vizet_araszt.js', 33, '2100:4427e44a'],
      [
        'tavaszi-szel-vizet-araszt-ketszolamu',
        'tavaszi_szel_vizet_araszt_ketszolamu.js',
        100,
        '7100:709f6163',
      ],
      ['mennybol-az-angyal', 'mennybol_az_angyal.js', 32, '2055:6c203276'],
      [
        'en-elmentem-a-vasarba-felpenzzel',
        'en_elmentem_a_vasarba_felpenzzel.js',
        47,
        '2182:48e90a50',
      ],
    ])('%s (from %s)', (key, _oldFile, entryCount, expected) => {
      const song = byKey(key);
      expect(song.entries).toHaveLength(entryCount);
      expect(fingerprint(song)).toBe(expected);
    });

    it('keep the features the demo relies on', () => {
      expect(byKey('tavaszi-szel-vizet-araszt').title).toBe('Tavaszi szél vizet áraszt');
      expect(hasSections(byKey('tavaszi-szel-vizet-araszt-ketszolamu'))).toBe(true);
      expect(byKey('mennybol-az-angyal').isChristmas).toBe(true);
      const draft = byKey('en-elmentem-a-vasarba-felpenzzel');
      expect(draft.published).toBe(false);
      expect(hasLyrics(draft)).toBe(false);
    });
  });

  describe('English songs written for this repo', () => {
    it('Twinkle, Twinkle, Little Star: melody, lyrics and second verse', () => {
      const l1 = 'c1:q c1:q g1:q g1:q a1:q a1:q g1:h';
      const l2 = 'f1:q f1:q e1:q e1:q d1:q d1:q c1:h';
      const l3 = 'g1:q g1:q f1:q f1:q e1:q e1:q d1:h';
      const twinkle = ['Twin -', 'kle', 'twin -', 'kle', 'lit -', 'tle', 'star,'];
      const wonder = ['How', 'I', 'won -', 'der', 'what', 'you', 'are!'];
      const expected: Song = {
        title: 'Twinkle, Twinkle, Little Star',
        key: 'twinkle-twinkle-little-star',
        time: '4/4',
        bpm: 90,
        isChristmas: false,
        published: true,
        tags: ['Children', 'Easy'],
        origin: 'English',
        locale: 'en',
        phrases: [6, 13, 20, 27, 34, 41],
        entries: withLyrics(melody(l1, l2, l3, l3, l1, l2), [
          twinkle,
          wonder,
          ['Up', 'a -', 'bove', 'the', 'world', 'so', 'high,'],
          ['Like', 'a', 'dia -', 'mond', 'in', 'the', 'sky.'],
          twinkle,
          wonder,
        ]),
        verses: [
          'When the blazing sun is gone,\nWhen he nothing shines upon,\nThen you show your little light,\nTwinkle, twinkle, all the night.',
        ],
      };
      expect(byKey('twinkle-twinkle-little-star')).toEqual(expected);
    });

    it('Ode to Joy: melody without lyrics, four sections, second half repeated', () => {
      const a = 'e1:q e1:q f1:q g1:q g1:q f1:q e1:q d1:q c1:q c1:q d1:q e1:q';
      const a1End = 'e1:q. d1:e d1:h';
      const a2End = 'd1:q. c1:e c1:h';
      const b =
        'd1:q d1:q e1:q c1:q d1:q e1:e f1:e e1:q c1:q d1:q e1:e f1:e e1:q d1:q c1:q d1:q g:h';
      const entries = melody(a, a1End, a, a2End, b, a, a2End);
      expect(entries).toHaveLength(62);
      entries[0] = { ...entries[0], sectionStart: true, sectionLabel: 'A' };
      entries[15] = { ...entries[15], sectionStart: true, sectionLabel: "A'" };
      entries[30] = { ...entries[30], startsRepeat: true, sectionStart: true, sectionLabel: 'B' };
      entries[47] = { ...entries[47], sectionStart: true, sectionLabel: "A'" };
      entries[61] = { ...entries[61], endsRepeat: true };
      const expected: Song = {
        title: 'Ode to Joy',
        key: 'ode-to-joy',
        time: '4/4',
        bpm: 100,
        isChristmas: false,
        published: true,
        tags: ['Classical', 'Easy'],
        origin: 'German',
        artist: 'Ludwig van Beethoven',
        entries,
      };
      expect(byKey('ode-to-joy')).toEqual(expected);
    });
  });
});
