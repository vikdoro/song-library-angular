// Milestone 1, feature 5 "Song list".
// Spec: docs/milestones/01-song-list-and-score-viewer/05-song-list.md
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { SongFolder } from '../music/demo/demo-songs';
import { SongSource, StoredSong } from '../music/store/song-source';
import { SONG_SOURCE } from '../music/store/song-store';
import { Song } from '../music/types';

const song = (key: string, extra: Partial<Song> = {}): Song => ({
  title: `Title ${key}`,
  key,
  time: '4/4',
  isChristmas: false,
  published: true,
  entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
  ...extra,
});
const stored = (lang: SongFolder, key: string, extra: Partial<Song> = {}): StoredSong => ({
  song: song(key, extra),
  lang,
  source: 'demo',
});

/** A source whose list can be held back or made to fail. */
class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  listCalls = 0;
  pending: Promise<void> = Promise.resolve();
  error: Error | undefined;
  constructor(public songs: StoredSong[]) {}

  async list() {
    this.listCalls++;
    await this.pending;
    if (this.error) throw this.error;
    return this.songs;
  }
  async get(key: string) {
    return this.songs.find((s) => s.song.key === key);
  }
  save(): Promise<void> {
    return Promise.reject(new Error('not used'));
  }
  create(): Promise<StoredSong> {
    return Promise.reject(new Error('not used'));
  }
  delete(): Promise<void> {
    return Promise.reject(new Error('not used'));
  }
  reset(): Promise<void> {
    return Promise.reject(new Error('not used'));
  }
}

let harness: RouterTestingHarness;
let source: FakeSource;

async function setup(songs: StoredSong[], configure?: (s: FakeSource) => void) {
  source = new FakeSource(songs);
  configure?.(source);
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: source }],
  });
  harness = await RouterTestingHarness.create();
}

async function open(url: string) {
  await harness.navigateByUrl(url);
  await harness.fixture.whenStable();
  harness.detectChanges();
}

const page = () => harness.routeNativeElement as HTMLElement;
const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const rows = () => Array.from(page().querySelectorAll<HTMLAnchorElement>('a.song'));
const rowText = (a: Element) =>
  [
    squash(a.querySelector('.song-index')?.textContent),
    squash(a.querySelector('.song-title')?.textContent),
    squash(a.querySelector('.song-subtitle')?.textContent),
  ]
    .filter(Boolean)
    .join(' ');

/** The list in document order: rows as "1. Title", the drafts heading as "## <text>". */
function outline(): string[] {
  return Array.from(page().querySelectorAll('a.song, .drafts-header')).map((el) =>
    el.classList.contains('drafts-header')
      ? `## ${squash(el.textContent)}`
      : `${rowText(el)}${el.classList.contains('song-unpublished') ? ' [draft]' : ''}`,
  );
}

describe('song list: groups and rows', () => {
  it('lists published songs, then the drafts heading, then drafts, in store order', async () => {
    await setup([
      stored('en', 'd1', { title: 'Draft one', published: false }),
      stored('en', 'p1', { title: 'Pub one' }),
      stored('en', 'p2', { title: 'Pub two', subtitle: 'Second part' }),
      stored('en', 'd2', { title: 'Draft two', published: false, subtitle: 'Sketch' }),
      stored('en', 'p3', { title: 'Pub three' }),
    ]);
    await open('/en');
    expect(outline()).toEqual([
      '1. Pub one',
      '2. Pub two (Second part)',
      '3. Pub three',
      '## In Progress',
      '1. Draft one [draft]',
      '2. Draft two (Sketch) [draft]',
    ]);
  });

  it('hides the drafts heading when there are no drafts', async () => {
    await setup([stored('en', 'p1', { title: 'Only' })]);
    await open('/en');
    expect(outline()).toEqual(['1. Only']);
    expect(page().querySelector('.drafts-header')).toBeNull();
  });

  it('shows the drafts heading with drafts only, and nothing when there are no songs', async () => {
    await setup([stored('hu', 'd1', { title: 'Vázlat', published: false })]);
    await open('/hu');
    expect(outline()).toEqual(['## Folyamatban', '1. Vázlat [draft]']);
    await open('/en');
    expect(outline()).toEqual([]);
  });

  it('shows the subtitle in brackets only when the song has one', async () => {
    await setup([
      stored('en', 'a', { title: 'With', subtitle: 'Sub' }),
      stored('en', 'b', { title: 'Without' }),
      stored('en', 'c', { title: 'Empty', subtitle: '' }),
    ]);
    await open('/en');
    const [a, b, c] = rows();
    expect(squash(a.querySelector('.song-subtitle')?.textContent)).toBe('(Sub)');
    expect(b.querySelector('.song-subtitle')).toBeNull();
    expect(c.querySelector('.song-subtitle')).toBeNull();
  });

  it('lists Christmas songs normally and ignores the parked flag', async () => {
    await setup([
      stored('en', 'xmas', { title: 'Carol', isChristmas: true }),
      stored('en', 'parked-pub', { title: 'Parked pub', parked: true }),
      stored('en', 'parked-draft', { title: 'Parked draft', parked: true, published: false }),
    ]);
    await open('/en');
    expect(outline()).toEqual([
      '1. Carol',
      '2. Parked pub',
      '## In Progress',
      '1. Parked draft [draft]',
    ]);
  });

  it("shows the language's songs, then the shared ones, and not the other language's", async () => {
    await setup([
      stored('shared', 's1', { title: 'Shared' }),
      stored('hu', 'h1', { title: 'Magyar' }),
      stored('en', 'e1', { title: 'English' }),
    ]);
    await open('/hu');
    expect(outline()).toEqual(['1. Magyar', '2. Shared']);
    await open('/en');
    expect(outline()).toEqual(['1. English', '2. Shared']);
  });

  it('lists two songs with the same title as two rows with their own links', async () => {
    await setup([
      stored('hu', 'tavaszi', { title: 'Tavaszi szél' }),
      stored('hu', 'tavaszi-ketszolamu', { title: 'Tavaszi szél' }),
    ]);
    await open('/hu');
    expect(outline()).toEqual(['1. Tavaszi szél', '2. Tavaszi szél']);
    expect(rows().map((a) => a.getAttribute('href'))).toEqual([
      '/hu/song/tavaszi',
      '/hu/song/tavaszi-ketszolamu',
    ]);
  });
});

describe('song list: links', () => {
  it('links each row to /:lang/song/<key>, encoding the key as one segment', async () => {
    await setup([
      stored('shared', 'the water is wide', { title: 'Water' }),
      stored('shared', 'a/b', { title: 'Slash' }),
      stored('shared', 'plain-key', { title: 'Plain', published: false }),
    ]);
    await open('/en');
    expect(rows().map((a) => a.getAttribute('href'))).toEqual([
      '/en/song/the%20water%20is%20wide',
      '/en/song/a%2Fb',
      '/en/song/plain-key',
    ]);
    await open('/hu');
    expect(rows().map((a) => a.getAttribute('href'))).toEqual([
      '/hu/song/the%20water%20is%20wide',
      '/hu/song/a%2Fb',
      '/hu/song/plain-key',
    ]);
  });

  // Feature 8 replaced the song placeholder with the score page (08-score-page.md).
  it('opens the score page of the clicked song by its decoded key', async () => {
    await setup([stored('hu', 'the water is wide', { title: 'Water' })]);
    await open('/hu');
    rows()[0].click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    const router = TestBed.inject(Router);
    expect(router.url).toBe('/hu/song/the%20water%20is%20wide');
    expect(squash(page().querySelector('.title-container h1')?.textContent)).toBe('Water');
  });

  it('shows the not-found message in English under /en, for a key the store does not have', async () => {
    await setup([]);
    await open('/en/song/no such song');
    expect(TestBed.inject(Router).url).toBe('/en/song/no%20such%20song');
    expect(squash(page().querySelector('.song-not-found p')?.textContent)).toBe(
      'This song could not be found.',
    );
    const back = page().querySelector<HTMLAnchorElement>('a[href="/en"]');
    expect(squash(back?.textContent)).toBe('Back to the song list');
  });
});

describe('song list: header and language', () => {
  it('shows the logo with the title as alt text and the subtitle, per language', async () => {
    await setup([]);
    await open('/hu');
    const logo = () => page().querySelector<HTMLImageElement>('#header-container img#app-logo');
    expect(logo()?.getAttribute('src')).toMatch(/(^|\/)logo-web-horizontal\.png$/);
    expect(logo()?.getAttribute('alt')).toBe('Kalimba kották');
    expect(squash(page().querySelector('.subtitle')?.textContent)).toBe(
      'Kalimba kották 17 hangos C kalimbára',
    );
    await open('/en');
    expect(logo()?.getAttribute('alt')).toBe('Kalimba music');
    expect(squash(page().querySelector('.subtitle')?.textContent)).toBe(
      'Kalimba scores for 17-key C kalimba',
    );
  });

  it('has no visible heading other than the logo, as in the old app', async () => {
    await setup([stored('en', 'p1')]);
    await open('/en');
    expect(page().querySelector('h1')).toBeNull();
  });

  it('reloads the songs and the drafts heading text when the language changes', async () => {
    await setup([
      stored('hu', 'h1', { title: 'Magyar vázlat', published: false }),
      stored('en', 'e1', { title: 'English draft', published: false }),
    ]);
    await open('/hu');
    expect(outline()).toEqual(['## Folyamatban', '1. Magyar vázlat [draft]']);
    const callsAfterHu = source.listCalls;
    await open('/en');
    expect(source.listCalls).toBeGreaterThan(callsAfterHu);
    expect(outline()).toEqual(['## In Progress', '1. English draft [draft]']);
  });

  it('gives every row a decorative right arrow image', async () => {
    await setup([stored('en', 'p1'), stored('en', 'd1', { published: false })]);
    await open('/en');
    for (const a of rows()) {
      const img = a.querySelector('img');
      expect(img?.getAttribute('src')).toMatch(/(^|\/)arrow-left\.svg$/);
      expect(img?.getAttribute('alt')).toBe('');
    }
  });
});

describe('song list: loading and errors', () => {
  it('shows the header at once and the rows only when the store resolves', async () => {
    let release!: () => void;
    await setup(
      [stored('en', 'p1', { title: 'Late' }), stored('en', 'd1', { published: false })],
      (s) => {
        s.pending = new Promise<void>((resolve) => (release = resolve));
      },
    );
    await harness.navigateByUrl('/en');
    harness.detectChanges();
    expect(squash(page().querySelector('.subtitle')?.textContent)).toBe(
      'Kalimba scores for 17-key C kalimba',
    );
    expect(rows()).toEqual([]);
    expect(page().querySelector('.drafts-header')).toBeNull();
    release();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(outline()).toEqual(['1. Late', '## In Progress', `1. Title d1 [draft]`]);
  });

  it('shows the header but no rows and no drafts heading when the store fails', async () => {
    await setup([stored('en', 'd1', { published: false })], (s) => {
      s.error = new Error('store is down');
    });
    await expect(open('/en')).resolves.toBeUndefined();
    expect(squash(page().querySelector('.subtitle')?.textContent)).toBe(
      'Kalimba scores for 17-key C kalimba',
    );
    expect(rows()).toEqual([]);
    expect(page().querySelector('.drafts-header')).toBeNull();
  });
});

// Milestone 2, feature 5 "Save and reset": the mark on songs with a local edit.
// Spec: docs/milestones/02-editor/05-save-and-reset.md
describe('song list: edited mark', () => {
  const edited = (s: StoredSong): StoredSong => ({ ...s, edited: true });
  const marks = () =>
    rows().map((a) => {
      const group = a.querySelector('.song-title-group');
      const mark = group?.querySelectorAll(':scope > span.song-edited') ?? [];
      return mark.length ? squash(mark[0].textContent) : '';
    });

  it.each([
    ['en', 'Edited'],
    ['hu', 'Módosítva'],
  ])('marks published songs and drafts that have a local edit (/%s)', async (lang, text) => {
    await setup([
      edited(stored(lang as SongFolder, 'p1')),
      stored(lang as SongFolder, 'p2'),
      stored(lang as SongFolder, 'd1', { published: false }),
      edited(stored(lang as SongFolder, 'd2', { published: false, subtitle: 'Sub' })),
    ]);
    await open(`/${lang}`);
    expect(marks()).toEqual([text, '', '', text]);
  });

  it('puts the mark last in the title group, after the subtitle', async () => {
    await setup([edited(stored('en', 'p1', { subtitle: 'Sub' }))]);
    await open('/en');
    const group = rows()[0].querySelector('.song-title-group');
    expect(Array.from(group?.children ?? []).map((c) => c.className)).toEqual([
      'song-title',
      'song-subtitle',
      'song-edited',
    ]);
  });

  it('leaves songs without a local edit as they were', async () => {
    await setup([stored('en', 'p1'), { ...stored('en', 'p2'), edited: false }]);
    await open('/en');
    expect(page().querySelector('.song-edited')).toBeNull();
    expect(outline()).toEqual(['1. Title p1', '2. Title p2']);
  });
});
