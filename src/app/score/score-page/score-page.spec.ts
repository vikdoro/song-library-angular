// Milestone 1, feature 8 "Score page": the read-only score at /:lang/song/:key.
// Spec: docs/milestones/01-song-list-and-score-viewer/08-score-page.md
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { DEMO_SONGS } from '../../music/demo/demo-songs';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import { ScorePage } from './score-page';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES;
const KEY_ONE = encodeURIComponent(fixtureOne.key); // 'score fixture one': a key with spaces
const KEY_TWO = fixtureTwo.key;

/** A source holding the fixtures; `get` can be held back or made to fail. */
class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  pending: Promise<void> = Promise.resolve();
  error: Error | undefined;
  getCalls: string[] = [];
  songs: StoredSong[] = SCORE_FIXTURES.map((song) => ({ song, lang: 'en', source: 'demo' }));

  async list() {
    return this.songs;
  }
  async get(key: string) {
    this.getCalls.push(key);
    await this.pending;
    if (this.error) throw this.error;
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
let router: Router;

async function setup(configure?: (s: FakeSource) => void) {
  source = new FakeSource();
  configure?.(source);
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: source }],
  });
  harness = await RouterTestingHarness.create();
  router = TestBed.inject(Router);
}

async function open(url: string) {
  await harness.navigateByUrl(url);
  await harness.fixture.whenStable();
  harness.detectChanges();
}

const page = () => harness.routeNativeElement as HTMLElement;
const $ = (sel: string) => page().querySelector<HTMLElement>(sel);
const $$ = (sel: string) => Array.from(page().querySelectorAll<HTMLElement>(sel));
const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
/** The ScorePage host element (routeNativeElement is the host itself). */
const host = () => page();
/** Entry count per `.row`, in order. */
const rowSizes = () => $$('.row').map((r) => r.querySelectorAll('.entry-wrapper').length);
const childClasses = (el: Element) => Array.from(el.children).map((c) => c.className);

describe('score page: route', () => {
  it('renders ScorePage at /:lang/song/:key', async () => {
    await setup();
    const component = await harness.navigateByUrl(`/en/song/${KEY_TWO}`, ScorePage);
    expect(component).toBeInstanceOf(ScorePage);
    expect(page().localName).toBe('app-score-page');
  });

  it('reads the song by its decoded key, spaces included', async () => {
    await setup();
    await open(`/en/song/${KEY_ONE}`);
    expect(source.getCalls).toEqual(['score fixture one']);
    expect(router.url).toBe('/en/song/score%20fixture%20one');
    expect($('.menu-container')).not.toBeNull();
  });
});

describe('score page: title and time signature', () => {
  beforeEach(() => setup());

  it('shows the title with the subtitle in brackets', async () => {
    await open(`/en/song/${KEY_ONE}`);
    const h1 = $('.title-container h1');
    expect(squash(h1?.textContent)).toBe('Fixture Song (Fixture subtitle)');
    expect(h1?.querySelector('.subtitle')?.textContent).toBe(' (Fixture subtitle)');
  });

  it('shows no subtitle element when the song has none', async () => {
    await open(`/en/song/${KEY_TWO}`);
    expect(squash($('h1')?.textContent)).toBe('Second Fixture');
    expect($('.subtitle')).toBeNull();
  });

  // Milestone 2, feature 3 put the Edit button here:
  // docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
  it('holds only the Edit button in the title controls', async () => {
    await open(`/en/song/${KEY_TWO}`);
    const controls = $('.title-container > .title-controls');
    expect(controls).not.toBeNull();
    expect(
      Array.from(controls?.children ?? []).map((c) => c.localName + '.' + c.className),
    ).toEqual(['button.edit-button']);
    expect(squash(controls?.textContent)).toBe('Edit');
  });

  it('draws the time signature once, in the first row', async () => {
    await open(`/en/song/${KEY_ONE}`);
    const times = $$('.time');
    expect(times.length).toBe(1);
    expect(times[0].parentElement).toBe($$('.row')[0]);
    expect(Array.from(times[0].children).map((c) => [c.className, squash(c.textContent)])).toEqual([
      ['', '3'],
      ['time-divider', ''],
      ['', '4'],
    ]);
  });
});

describe('score page: rows, bar lines and repeats', () => {
  beforeEach(() => setup());

  it('lays out A4 rows by default, one entry component per entry', async () => {
    await open(`/en/song/${KEY_ONE}`);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    expect($$('app-kalimba-entry').length).toBe(24);
    expect($$('.bar > .entry-wrapper > app-kalimba-entry').length).toBe(24);
  });

  it('marks the first-page rows and puts one page break before the first row after them', async () => {
    await open(`/en/song/${KEY_ONE}`);
    const rows = $$('.row');
    expect(rows.map((r) => r.classList.contains('first-page-row'))).toEqual(
      rows.map((_, i) => i < 7),
    );
    const breaks = $$('.first-page-break');
    expect(breaks.length).toBe(1);
    expect(breaks[0].nextElementSibling).toBe(rows[7]);
  });

  it('draws a bar line after each bar end and the final double bar after the last one', async () => {
    await open(`/en/song/${KEY_ONE}`);
    expect($$('.bar-divider-container > .bar-divider').length).toBe(7);
    const doubles = $$('.second-bar-divider');
    expect(doubles.length).toBe(1);
    const bars = $$('.bar');
    expect(doubles[0].closest('.bar')).toBe(bars[bars.length - 1]);
    expect(childClasses(doubles[0].parentElement as HTMLElement)).toEqual([
      'bar-divider',
      'second-bar-divider',
    ]);
  });

  it('draws the repeat signs around the repeated bars, the end sign instead of a bar line', async () => {
    await open(`/en/song/${KEY_ONE}`);
    const bars = $$('.bar');
    const starts = $$('.start-repeat-sign');
    const ends = $$('.end-repeat-sign');
    expect(starts.map((s) => bars.indexOf(s.parentElement as HTMLElement))).toEqual([3]);
    expect(ends.map((s) => bars.indexOf(s.parentElement as HTMLElement))).toEqual([8]);
    expect(childClasses(bars[3])).toEqual(['start-repeat-sign', 'entry-wrapper']);
    expect(childClasses(bars[8])).toEqual(['entry-wrapper', 'end-repeat-sign']);
    expect(childClasses(bars[2])).toEqual(['entry-wrapper', 'bar-divider-container']);
    expect(childClasses(bars[0])).toEqual(['entry-wrapper']);
  });

  it('draws no final double bar when the song ends inside a bar on an end repeat', async () => {
    await open(`/en/song/${KEY_TWO}`);
    expect(rowSizes()).toEqual([3, 3]);
    expect($$('.second-bar-divider').length).toBe(0);
    expect($$('.bar-divider').length).toBe(1);
    expect($$('.end-repeat-sign').length).toBe(1);
    expect($$('.first-page-break').length).toBe(0);
  });

  it('does not draw section labels, as the old page never did', async () => {
    // Entry 12 of fixture one has sectionStart and sectionLabel 'B'.
    await open(`/en/song/${KEY_ONE}`);
    expect($$('.row').length).toBe(8);
    expect($$('.section-label').length).toBe(0);
    expect($$('.note-container > *').every((el) => el.matches('.row, .first-page-break'))).toBe(
      true,
    );
  });
});

describe('score page: verses', () => {
  beforeEach(() => setup());

  it('shows the extra verses in the old groups, line breaks kept', async () => {
    await open(`/en/song/${KEY_ONE}`);
    const groups = $$('.remaining-verses > .verse-group');
    expect(groups.map((g) => Array.from(g.children).map((v) => v.textContent))).toEqual([
      ['First verse line one\nFirst verse line two'],
      ['Second verse\nline two', 'Third verse\nline two'],
    ]);
    expect(
      $$('.remaining-verse').every((v) => v.parentElement?.classList.contains('verse-group')),
    ).toBe(true);
  });

  it('has no verses block when the song has no verses', async () => {
    await open(`/en/song/${KEY_TWO}`);
    expect($('.menu-container .note-container')).not.toBeNull();
    expect($('.remaining-verses')).toBeNull();
  });
});

describe('score page: size', () => {
  beforeEach(() => setup());

  it('is A4 without a size parameter', async () => {
    await open(`/en/song/${KEY_ONE}`);
    expect(host().classList.contains('size-a4')).toBe(true);
    expect(host().classList.contains('size-a5')).toBe(false);
  });

  it.each(['a5', 'A5'])('is A5 with ?size=%s', async (size) => {
    await open(`/en/song/${KEY_ONE}?size=${size}`);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 1, 2, 3]);
    expect($$('.first-page-row').length).toBe(5);
    expect($$('.first-page-break')[0].nextElementSibling).toBe($$('.row')[5]);
    expect(host().classList.contains('size-a5')).toBe(true);
    expect(host().classList.contains('size-a4')).toBe(false);
  });

  it.each(['a4', 'letter'])('is A4 with ?size=%s', async (size) => {
    await open(`/en/song/${KEY_ONE}?size=${size}`);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    expect(host().classList.contains('size-a4')).toBe(true);
  });

  it('follows a size change without reloading the song', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await open(`/en/song/${KEY_ONE}?size=a5`);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 1, 2, 3]);
    expect(host().classList.contains('size-a5')).toBe(true);
    await open(`/en/song/${KEY_ONE}?size=a4`);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    expect(source.getCalls).toEqual(['score fixture one']);
  });

  it('loads the other song when the key changes', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await open(`/en/song/${KEY_TWO}`);
    expect(squash($('h1')?.textContent)).toBe('Second Fixture');
    expect(rowSizes()).toEqual([3, 3]);
  });
});

describe('score page: loading and not found', () => {
  it('shows neither the score nor the not-found message while the song loads', async () => {
    let release!: () => void;
    await setup((s) => (s.pending = new Promise<void>((r) => (release = r))));
    await harness.navigateByUrl(`/en/song/${KEY_ONE}`);
    harness.detectChanges();
    expect($('.menu-container')).toBeNull();
    expect($('.song-not-found')).toBeNull();
    release();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect($('.menu-container')).not.toBeNull();
  });

  it('shows the not-found message with a link back to the English list', async () => {
    await setup();
    await open('/en/song/no such song');
    expect($('.menu-container')).toBeNull();
    const box = $('.song-not-found');
    expect(squash(box?.querySelector('p')?.textContent)).toBe('This song could not be found.');
    const link = box?.querySelector('a');
    expect(squash(link?.textContent)).toBe('Back to the song list');
    expect(link?.getAttribute('href')).toBe('/en');
  });

  it('shows the not-found message in Hungarian under /hu', async () => {
    await setup();
    await open('/hu/song/nincs');
    const box = $('.song-not-found');
    expect(squash(box?.querySelector('p')?.textContent)).toBe('Ez a dal nem található.');
    expect(squash(box?.querySelector('a')?.textContent)).toBe('Vissza a dalokhoz');
    expect(box?.querySelector('a')?.getAttribute('href')).toBe('/hu');
  });

  it('shows the not-found message when the store fails', async () => {
    await setup((s) => (s.error = new Error('offline')));
    await open(`/en/song/${KEY_ONE}`);
    expect($('.menu-container')).toBeNull();
    expect(squash($('.song-not-found p')?.textContent)).toBe('This song could not be found.');
  });

  it('goes back to the list from the not-found link', async () => {
    await setup();
    await open('/hu/song/nincs');
    $('.song-not-found a')?.click();
    await harness.fixture.whenStable();
    expect(router.url).toBe('/hu');
  });
});

describe('score page: keyboard', () => {
  beforeEach(() => setup());

  it.each(['en', 'hu'])('Escape goes back to the list (/%s), as in the old page', async (lang) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await harness.fixture.whenStable();
    expect(router.url).toBe(`/${lang}`);
  });

  it('Escape also leaves the not-found page', async () => {
    await open('/en/song/missing');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await harness.fixture.whenStable();
    expect(router.url).toBe('/en');
  });

  it('ignores other keys', async () => {
    await open(`/en/song/${KEY_TWO}`);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await harness.fixture.whenStable();
    expect(router.url).toBe(`/en/song/${KEY_TWO}`);
    expect($('.menu-container')).not.toBeNull();
  });

  it('stops listening after leaving the page', async () => {
    await open(`/en/song/${KEY_TWO}`);
    expect($('.menu-container')).not.toBeNull();
    await open('/hu');
    const navigate = vi.spyOn(router, 'navigate');
    const navigateByUrl = vi.spyOn(router, 'navigateByUrl');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await harness.fixture.whenStable();
    expect(navigate).not.toHaveBeenCalled();
    expect(navigateByUrl).not.toHaveBeenCalled();
    expect(router.url).toBe('/hu');
  });
});

describe('score page: from the song list (demo songs)', () => {
  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
  });

  it('opens the score of the song clicked in the list', async () => {
    await open('/en');
    const first = $$('a.song')[0];
    const title = squash(first.querySelector('.song-title')?.textContent);
    expect(title).toBe(DEMO_SONGS.en[0].title);
    first.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(router.url).toBe(`/en/song/${DEMO_SONGS.en[0].key}`);
    expect(squash($('.title-container h1')?.textContent)).toBe(title);
    expect($$('.row').length).toBeGreaterThan(0);
  });

  it('opens a draft from the list too', async () => {
    await open('/hu');
    $$('a.song-unpublished')[0].click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    const song = DEMO_SONGS.hu.find((s) => !s.published);
    expect(router.url).toBe(`/hu/song/${song?.key}`);
    expect(squash($('h1')?.textContent)).toBe(song?.title);
  });
});
