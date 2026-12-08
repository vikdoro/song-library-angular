// Milestone 1, feature 9 "Parity check and release": exact title and subtitle text.
// Spec: docs/milestones/01-song-list-and-score-viewer/09-parity-check-and-release.md
// The parity goldens and the other specs collapse whitespace, and no demo song has a subtitle,
// so nothing else notices a reformatted template that adds a line break or space between a
// title and its subtitle (which widens the gap on screen). These tests read textContent as is.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { SongSource, StoredSong } from './music/store/song-source';
import { SONG_SOURCE } from './music/store/song-store';
import { Song } from './music/types';

const song = (key: string, extra: Partial<Song> = {}): Song => ({
  title: `Title ${key}`,
  key,
  time: '3/4',
  isChristmas: false,
  published: true,
  entries: [{ notes: [{ note: 'c1', time: 'fourth', lyrics: 'La' }] }],
  ...extra,
});

const SONGS: StoredSong[] = [
  song('with-subtitle', { title: 'Árvíztűrő tükörfúrógép', subtitle: 'második szólam' }),
  song('no-subtitle', { title: 'Plain Title' }),
  song('draft-with-subtitle', { title: 'Draft Title', subtitle: 'Sketch', published: false }),
].map((s) => ({ song: s, lang: 'hu', source: 'demo' }));

class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  async list() {
    return SONGS;
  }
  async get(key: string) {
    return SONGS.find((s) => s.song.key === key);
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

beforeEach(async () => {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: new FakeSource() }],
  });
  harness = await RouterTestingHarness.create();
});

async function open(url: string) {
  await harness.navigateByUrl(url);
  await harness.fixture.whenStable();
  harness.detectChanges();
}

const page = () => harness.routeNativeElement as HTMLElement;

describe('score page title: exact text', () => {
  for (const size of ['', '?size=a5']) {
    it(`puts the subtitle right after the title with a single space${size && ' (A5)'}`, async () => {
      await open(`/hu/song/with-subtitle${size}`);
      const h1 = page().querySelector('.title-container h1') as HTMLElement;
      expect(h1.textContent).toBe('Árvíztűrő tükörfúrógép (második szólam)');
      expect(h1.querySelector('.subtitle')?.textContent).toBe(' (második szólam)');
      // The title is one text node directly before the span: no whitespace node, no newline.
      const texts = Array.from(h1.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent);
      expect(texts).toEqual(['Árvíztűrő tükörfúrógép']);
    });
  }

  it('has only the title when there is no subtitle', async () => {
    await open('/hu/song/no-subtitle');
    const h1 = page().querySelector('.title-container h1') as HTMLElement;
    expect(h1.textContent).toBe('Plain Title');
    expect(h1.children.length).toBe(0);
  });
});

describe('song list row: exact text', () => {
  it('has the title and the bracketed subtitle with no extra whitespace', async () => {
    await open('/hu');
    const rows = Array.from(page().querySelectorAll<HTMLAnchorElement>('a.song'));
    const exact = rows.map((a) => [
      a.querySelector('.song-index')?.textContent,
      a.querySelector('.song-title')?.textContent,
      a.querySelector('.song-subtitle')?.textContent ?? null,
    ]);
    expect(exact).toEqual([
      ['1.', 'Árvíztűrő tükörfúrógép', '(második szólam)'],
      ['2.', 'Plain Title', null],
      ['1.', 'Draft Title', '(Sketch)'],
    ]);
  });
});
