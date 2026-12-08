// Milestone 2, feature 11 "Apply, clear and shift lyrics": the Lyrics block of the editor header,
// Apply and Clear, the language they split in, the Shift lyrics buttons, Shift+arrows in the score,
// and focusing the syllable field clear of the sticky header whatever its height.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
// Milestone 2, feature 12 "Phrase editor" put the phrase box first in the block.
// Spec: docs/milestones/02-editor/12-phrase-editor.md
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES;
// Fixture one: 24 entries, entries 0–5 carry the lyrics la0–la5, the others none; 15 is a rest.
const KEY_ONE = encodeURIComponent(fixtureOne.key);
// Fixture two: 6 entries, no locale; entry 2 is the chord [g a] whose g has the lyric 'chord'.
// Its non-rest notes, in order: c, e, g, a, d1, e1, c1.
const KEY_TWO = fixtureTwo.key;

/** Fixture two under other keys, to try the language rules. */
const variant = (key: string, locale?: string): Song => ({
  ...structuredClone(fixtureTwo),
  key,
  ...(locale ? { locale } : {}),
});

/** A source holding the songs whose saves succeed and are recorded. */
class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  saved: Song[] = [];
  songs: StoredSong[] = (
    [
      ...SCORE_FIXTURES.map((song): StoredSong => ({ song, lang: 'en', source: 'demo' })),
      { song: variant('lyrics-hu-list'), lang: 'hu', source: 'demo' },
      { song: variant('lyrics-en-locale', 'en'), lang: 'hu', source: 'demo' },
      { song: variant('lyrics-hu-locale', 'hu'), lang: 'en', source: 'demo' },
      { song: variant('lyrics-shared'), lang: 'shared', source: 'demo' },
      { song: variant('lyrics-odd-locale', 'de'), lang: 'shared', source: 'demo' },
    ] as StoredSong[]
  ).map((s) => ({ ...s, song: structuredClone(s.song) }));

  async list() {
    return this.songs;
  }
  async get(key: string) {
    return this.songs.find((s) => s.song.key === key);
  }
  async save(song: Song): Promise<void> {
    this.saved.push(structuredClone(song));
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

beforeEach(async () => {
  source = new FakeSource();
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: source }],
  });
  harness = await RouterTestingHarness.create();
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  // jsdom has no layout; focusing the syllable field scrolls by measuring (feature 11).
  vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
});

afterEach(() => vi.restoreAllMocks());

async function settle() {
  await harness.fixture.whenStable();
  harness.detectChanges();
  await harness.fixture.whenStable();
}

async function open(url: string) {
  await harness.navigateByUrl(url);
  await settle();
}

const page = () => harness.routeNativeElement as HTMLElement;
const $ = (sel: string) => page().querySelector<HTMLElement>(sel);
const $$ = (sel: string) => Array.from(page().querySelectorAll<HTMLElement>(sel));
const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const shape = (el: Element | null | undefined) =>
  Array.from(el?.children ?? []).map((c) => c.localName + '.' + c.className);
const wrappers = () => $$('.entry-wrapper');
const panelPosition = () => squash($('.editor-panel-header > span')?.textContent);
const dirtyPill = () => $('app-save-controls .save-status--dirty');
const lyricsButton = () => $('.title-controls > button.lyrics-button') as HTMLButtonElement | null;
const detailsButton = () =>
  $('.title-controls > button.details-button') as HTMLButtonElement | null;
const block = () => $('.title-container > app-lyrics-input');
const textarea = () => $('app-lyrics-input textarea.lyrics-textarea') as HTMLTextAreaElement | null;
const applyButton = () => $('app-lyrics-input .lyrics-input-actions > button.apply-lyrics-btn');
const clearButton = () => $('app-lyrics-input .lyrics-input-actions > button.clear-lyrics-btn');
const shiftRow = () => $('app-entry-flags > .editor-lyrics-shift');
const shiftBack = () => $('app-entry-flags button.lyrics-shift-btn.lyrics-shift-backward');
const shiftForward = () => $('app-entry-flags button.lyrics-shift-btn.lyrics-shift-forward');
/** The lyric the score draws for entry `index` ('' when none). */
const scoreLyric = (index: number) =>
  squash(wrappers()[index]?.querySelector('app-kalimba-entry .lyric')?.textContent);
const lyricsOfOne = () => Array.from({ length: 8 }, (_, i) => scoreLyric(i));
const lastSaved = () => source.saved[source.saved.length - 1];
/** The lyric of each non-rest note of a song, in order (`undefined` when it has none). */
const noteLyrics = (song: Song | undefined) =>
  (song?.entries ?? []).flatMap((e) =>
    e.notes.filter((n) => n.note !== 'rest').map((n) => n.lyrics),
  );

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

async function typeLyrics(text: string) {
  const area = textarea();
  expect(area).toBeTruthy();
  if (!area) return;
  area.value = text;
  area.dispatchEvent(new Event('input', { bubbles: true }));
  await settle();
}

/** Dispatches a keydown that bubbles to document; returns the event to check defaultPrevented. */
async function key(name: string, init: KeyboardEventInit = {}, target: EventTarget = document) {
  const event = new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  await settle();
  return event;
}

const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const save = () => click($('app-save-controls > button.save-button'));
const toggleLyrics = () => click(lyricsButton());
const toggleDetails = () => click(detailsButton());
const selectEntry = (index: number) => click(wrappers()[index]);

/** Opens `url`, Edit, opens the Lyrics block, types `text` and applies it. */
async function applyTo(url: string, text: string) {
  await open(url);
  await edit();
  await toggleLyrics();
  await typeLyrics(text);
  await click(applyButton());
}

/** Applies `text` and saves; returns the lyrics of the saved song's non-rest notes. */
async function appliedLyrics(url: string, text: string) {
  await applyTo(url, text);
  await save();
  return noteLyrics(lastSaved());
}

describe('apply lyrics: the header', () => {
  it.each([
    ['en', 'Lyrics'],
    ['hu', 'Dalszöveg'],
  ])('adds a closed Lyrics button after Details (/%s)', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    expect(shape($('.title-container > .title-controls'))).toEqual([
      'button.done-button',
      'button.details-button',
      'button.lyrics-button',
      'app-save-controls.',
    ]);
    expect(lyricsButton()?.type).toBe('button');
    expect(squash(lyricsButton()?.textContent)).toBe(`${text} ▾`);
    expect(lyricsButton()?.getAttribute('aria-expanded')).toBe('false');
    expect(block()).toBeNull();
  });

  it('has no Lyrics button in the read-only score', async () => {
    await open(`/en/song/${KEY_TWO}`);
    expect(lyricsButton()).toBeNull();
    expect(block()).toBeNull();
  });

  it('opens the block right after the controls, and closes it again', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await toggleLyrics();
    expect(shape($('.title-container'))).toEqual([
      'h1.',
      'div.title-controls',
      'app-lyrics-input.',
      'div.forced-row-starts',
    ]);
    expect(squash(lyricsButton()?.textContent)).toBe('Lyrics ▴');
    expect(lyricsButton()?.getAttribute('aria-expanded')).toBe('true');
    await toggleLyrics();
    expect(block()).toBeNull();
    expect(squash(lyricsButton()?.textContent)).toBe('Lyrics ▾');
    expect(lyricsButton()?.getAttribute('aria-expanded')).toBe('false');
  });

  it('never shows the Details and the Lyrics blocks together', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await toggleDetails();
    await toggleLyrics();
    expect(block()).toBeTruthy();
    expect($('app-song-details')).toBeNull();
    expect(detailsButton()?.getAttribute('aria-expanded')).toBe('false');
    await toggleDetails();
    expect($('app-song-details')).toBeTruthy();
    expect(block()).toBeNull();
    expect(lyricsButton()?.getAttribute('aria-expanded')).toBe('false');
    await toggleDetails();
    expect($('app-song-details')).toBeNull();
    expect(block()).toBeNull();
  });

  it.each([
    [
      'en',
      'Paste raw lyrics here — syllables are split automatically',
      'Apply lyrics',
      'Clear lyrics',
    ],
    [
      'hu',
      'Ide illeszd be a dalszöveget — a szótagolás automatikus',
      'Szöveg ráhelyezése',
      'Szöveg törlése',
    ],
  ])('holds the textarea, Apply and Clear (/%s)', async (lang, hint, apply, clear) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    await toggleLyrics();
    expect(shape(block())).toEqual([
      'app-phrase-editor.', // feature 12
      'textarea.lyrics-textarea',
      'div.lyrics-input-actions',
    ]);
    expect(shape($('app-lyrics-input > .lyrics-input-actions'))).toEqual([
      'button.apply-lyrics-btn',
      'button.apply-lyrics-btn clear-lyrics-btn',
    ]);
    const area = textarea();
    expect(area?.getAttribute('rows')).toBe('2');
    expect(area?.placeholder).toBe(hint);
    expect(area?.getAttribute('aria-label')).toBe(hint);
    expect(area?.value).toBe('');
    expect((applyButton() as HTMLButtonElement).type).toBe('button');
    expect((clearButton() as HTMLButtonElement).type).toBe('button');
    expect(squash(applyButton()?.textContent)).toBe(apply);
    expect(squash(clearButton()?.textContent)).toBe(clear);
  });

  it('keeps the text while the block is closed, and empties it on the next Edit', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await toggleLyrics();
    await typeLyrics('one two');
    await toggleLyrics();
    await toggleDetails();
    await toggleLyrics();
    expect(textarea()?.value).toBe('one two');
    await done();
    await edit();
    expect(block()).toBeNull();
    await toggleLyrics();
    expect(textarea()?.value).toBe('');
  });

  it('starts closed on every Edit', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await toggleLyrics();
    await done();
    await edit();
    expect(block()).toBeNull();
    expect(lyricsButton()?.getAttribute('aria-expanded')).toBe('false');
  });

  it('typing in the textarea changes nothing in the song', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await toggleLyrics();
    await typeLyrics('one two three');
    expect(dirtyPill()).toBeNull();
  });

  it('caps the block at 30% of the viewport, 20% while the panel is open, with its own scroll', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await toggleLyrics();
    const style = () => getComputedStyle(block() as HTMLElement);
    // jsdom resolves viewport units against innerHeight in computed styles.
    expect(parseFloat(style().maxHeight)).toBeCloseTo(window.innerHeight * 0.3, 3);
    expect(style().overflowY).toBe('auto');
    await selectEntry(0);
    expect(parseFloat(style().maxHeight)).toBeCloseTo(window.innerHeight * 0.2, 3);
    expect(style().overflowY).toBe('auto');
    await key('Escape');
    expect(parseFloat(style().maxHeight)).toBeCloseTo(window.innerHeight * 0.3, 3);
  });
});

describe('apply lyrics: Apply and Clear', () => {
  it('puts one syllable on each non-rest note and clears the notes left over', async () => {
    expect(await appliedLyrics(`/en/song/${KEY_TWO}`, 'The water is wide, oh')).toEqual([
      'The',
      'wa -',
      'ter',
      'is',
      'wide,',
      'oh',
      undefined,
    ]);
    const c1 = lastSaved().entries[5].notes[0];
    expect(Object.hasOwn(c1, 'lyrics')).toBe(false);
  });

  it('draws the new lyrics at once and marks the draft unsaved', async () => {
    await applyTo(`/en/song/${KEY_ONE}`, 'one two three');
    expect(lyricsOfOne()).toEqual(['one', 'two', 'three', '', '', '', '', '']);
    expect(dirtyPill()).toBeTruthy();
  });

  it('joins the lines, skipping blank ones', async () => {
    expect(await appliedLyrics(`/en/song/${KEY_TWO}`, 'The\n\n  \nwater is\n')).toEqual([
      'The',
      'wa -',
      'ter',
      'is',
      undefined,
      undefined,
      undefined,
    ]);
  });

  it.each(['', '   ', '\n\n'])('does nothing for blank text (%j)', async (text) => {
    await applyTo(`/en/song/${KEY_ONE}`, text);
    expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la2', 'la3', 'la4', 'la5', '', '']);
    expect(dirtyPill()).toBeNull();
  });

  it('shows the applied syllable in the selected entry’s field', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(1);
    await toggleLyrics();
    await typeLyrics('one two three');
    await click(applyButton());
    expect(($('input.inline-lyrics-input') as HTMLInputElement).value).toBe('two');
    expect(panelPosition()).toBe('Entry 2 / 24');
  });

  it('Clear removes every lyric, as keys', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await toggleLyrics();
    await click(clearButton());
    expect(lyricsOfOne()).toEqual(['', '', '', '', '', '', '', '']);
    expect(dirtyPill()).toBeTruthy();
    await save();
    const notes = lastSaved().entries.flatMap((e) => e.notes);
    expect(notes.some((n) => Object.hasOwn(n, 'lyrics'))).toBe(false);
  });

  it('Clear asks nothing and keeps the text', async () => {
    const confirmSpy = vi.mocked(window.confirm);
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await toggleLyrics();
    await typeLyrics('one two');
    await click(clearButton());
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(textarea()?.value).toBe('one two');
  });

  it('applying the same text twice gives the same song', async () => {
    await applyTo(`/en/song/${KEY_TWO}`, 'The water');
    await save();
    expect(dirtyPill()).toBeNull();
    await click(applyButton());
    expect(dirtyPill()).toBeNull();
  });
});

describe('apply lyrics: the language', () => {
  const HU = ['Kis -', 'ka -', 'rá -', 'csony,', undefined, undefined, undefined];
  const EN = ['Kiskarác -', 'sony,', undefined, undefined, undefined, undefined, undefined];

  it.each([
    ['the list language (en) without a locale, on /hu', '/hu/song/' + KEY_TWO, EN],
    ['the list language (hu) without a locale, on /en', '/en/song/lyrics-hu-list', HU],
    ['the locale (en) over the list language (hu)', '/hu/song/lyrics-en-locale', EN],
    ['the locale (hu) over the list language (en)', '/en/song/lyrics-hu-locale', HU],
    ['the page language for a shared song (/hu)', '/hu/song/lyrics-shared', HU],
    ['the page language for a shared song (/en)', '/en/song/lyrics-shared', EN],
    ['the page language when the locale is unknown (/en)', '/en/song/lyrics-odd-locale', EN],
  ])('splits by %s', async (_, url, expected) => {
    expect(await appliedLyrics(url, 'Kiskarácsony,')).toEqual(expected);
  });

  it('follows a locale changed in Details before saving', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await toggleDetails();
    const huChip = $$('.song-details-chips[data-group="locale"] > button.tag-chip').find(
      (c) => squash(c.textContent) === 'hu',
    );
    await click(huChip);
    await toggleLyrics();
    await typeLyrics('Kiskarácsony,');
    await click(applyButton());
    await save();
    expect(noteLyrics(lastSaved())).toEqual(HU);
  });
});

describe('apply lyrics: the Shift lyrics buttons', () => {
  it.each([
    ['en', 'Pull lyrics backward', 'Shift lyrics', 'Push lyrics forward'],
    ['hu', 'Szöveg húzása hátra', 'Szöveg léptetése', 'Szöveg tolása előre'],
  ])('sit in their own panel row (/%s)', async (lang, back, label, forward) => {
    await open(`/${lang}/song/${KEY_ONE}`);
    await edit();
    await selectEntry(2);
    expect(shape(shiftRow())).toEqual([
      'button.lyrics-shift-btn lyrics-shift-backward',
      'span.editor-label',
      'button.lyrics-shift-btn lyrics-shift-forward',
    ]);
    expect(squash(shiftBack()?.textContent)).toBe('◀');
    expect(squash(shiftForward()?.textContent)).toBe('▶');
    expect((shiftBack() as HTMLButtonElement).type).toBe('button');
    expect((shiftForward() as HTMLButtonElement).type).toBe('button');
    expect(shiftBack()?.title).toBe(back);
    expect(shiftBack()?.getAttribute('aria-label')).toBe(back);
    expect(shiftForward()?.title).toBe(forward);
    expect(shiftForward()?.getAttribute('aria-label')).toBe(forward);
    expect(squash(shiftRow()?.querySelector('.editor-label')?.textContent)).toBe(label);
  });

  it('▶ pushes the lyrics from the selected entry one note on, keeping the selection', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(2);
    await click(shiftForward());
    expect(lyricsOfOne()).toEqual(['la0', 'la1', '', 'la2', 'la3', 'la4', 'la5', '']);
    expect(panelPosition()).toBe('Entry 3 / 24');
    expect(dirtyPill()).toBeTruthy();
  });

  it('◀ pulls the lyrics back onto the selected entry, keeping the selection', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(2);
    await click(shiftBack());
    expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la3', 'la4', 'la5', '', '', '']);
    expect(panelPosition()).toBe('Entry 3 / 24');
  });

  it('▶ then ◀ gives back the saved song', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await click(shiftForward());
    await click(shiftBack());
    expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la2', 'la3', 'la4', 'la5', '', '']);
    expect(dirtyPill()).toBeNull();
  });

  it('does nothing on a rest', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(15);
    await click(shiftForward());
    await click(shiftBack());
    expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la2', 'la3', 'la4', 'la5', '', '']);
    expect(dirtyPill()).toBeNull();
  });

  it('saves the shifted lyrics', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    await click(shiftForward());
    await save();
    // The chord's g had 'chord'; it moves on to the chord's a.
    expect(noteLyrics(lastSaved())).toEqual([
      undefined,
      undefined,
      undefined,
      'chord',
      undefined,
      undefined,
      undefined,
    ]);
  });
});

describe('apply lyrics: Shift+arrows in the score', () => {
  async function ready() {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(2);
  }

  it('Shift+ArrowRight pushes the lyrics forward; the selection stays', async () => {
    await ready();
    const event = await key('ArrowRight', { shiftKey: true });
    expect(event.defaultPrevented).toBe(true);
    expect(lyricsOfOne()).toEqual(['la0', 'la1', '', 'la2', 'la3', 'la4', 'la5', '']);
    expect(panelPosition()).toBe('Entry 3 / 24');
  });

  it('Shift+ArrowLeft pulls the lyrics backward; the selection stays', async () => {
    await ready();
    const event = await key('ArrowLeft', { shiftKey: true });
    expect(event.defaultPrevented).toBe(true);
    expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la3', 'la4', 'la5', '', '', '']);
    expect(panelPosition()).toBe('Entry 3 / 24');
  });

  it('works from a focused button (a tine)', async () => {
    await ready();
    const tine = $('app-note-editor button') as HTMLButtonElement;
    expect(tine).toBeTruthy();
    const event = await key('ArrowRight', { shiftKey: true }, tine);
    expect(event.defaultPrevented).toBe(true);
    expect(scoreLyric(3)).toBe('la2');
  });

  it.each([{ altKey: true }, { ctrlKey: true }, { metaKey: true }])(
    'leaves Shift+arrows with another modifier alone (%o)',
    async (modifier) => {
      await ready();
      const right = await key('ArrowRight', { shiftKey: true, ...modifier });
      const left = await key('ArrowLeft', { shiftKey: true, ...modifier });
      expect(right.defaultPrevented).toBe(false);
      expect(left.defaultPrevented).toBe(false);
      expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la2', 'la3', 'la4', 'la5', '', '']);
      expect(panelPosition()).toBe('Entry 3 / 24');
    },
  );

  it.each(['input', 'textarea', 'select'])(
    'leaves Shift+arrows typed in a %s alone',
    async (tag) => {
      await ready();
      const field = document.createElement(tag);
      document.body.appendChild(field);
      try {
        const event = await key('ArrowRight', { shiftKey: true }, field);
        expect(event.defaultPrevented).toBe(false);
        expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la2', 'la3', 'la4', 'la5', '', '']);
      } finally {
        field.remove();
      }
    },
  );

  it('leaves Shift+arrows in the lyrics textarea to the browser', async () => {
    await ready();
    await toggleLyrics();
    const event = await key('ArrowLeft', { shiftKey: true }, textarea() as HTMLElement);
    expect(event.defaultPrevented).toBe(false);
    expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la2', 'la3', 'la4', 'la5', '', '']);
  });

  it('leaves Shift+arrows alone with no selection and in the read-only score', async () => {
    await open(`/en/song/${KEY_ONE}`);
    expect((await key('ArrowRight', { shiftKey: true })).defaultPrevented).toBe(false);
    await edit();
    expect((await key('ArrowRight', { shiftKey: true })).defaultPrevented).toBe(false);
    expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la2', 'la3', 'la4', 'la5', '', '']);
  });

  it('leaves Shift+Enter alone', async () => {
    await ready();
    const event = await key('Enter', { shiftKey: true });
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement?.classList.contains('inline-lyrics-input')).toBe(false);
  });

  it('in the syllable field, Shift+arrows still move to the next entry (feature 10)', async () => {
    await ready();
    await key('Enter');
    const field = $('input.inline-lyrics-input') as HTMLInputElement;
    expect(document.activeElement).toBe(field);
    const event = await key('ArrowRight', { shiftKey: true }, field);
    expect(event.defaultPrevented).toBe(true);
    expect(panelPosition()).toBe('Entry 4 / 24');
    expect(lyricsOfOne()).toEqual(['la0', 'la1', 'la2', 'la3', 'la4', 'la5', '', '']);
  });
});

describe('apply lyrics: the syllable field stays clear of the header', () => {
  // jsdom has no layout: the header, the field and the panel get their boxes from here.
  let fieldTop = 0;
  const HEADER_BOTTOM = 300; // e.g. with Details open
  const PANEL_TOP = 400;
  let scrollBy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const rect = (top: number, bottom: number) =>
        ({ top, bottom, left: 0, right: 100, width: 100, height: bottom - top }) as DOMRect;
      if (this.classList.contains('title-container')) return rect(0, HEADER_BOTTOM);
      if (this.classList.contains('editor-panel')) return rect(PANEL_TOP, 667);
      if (this.classList.contains('inline-lyrics-input')) return rect(fieldTop, fieldTop + 18);
      return rect(0, 0);
    });
    scrollBy = vi.fn();
    vi.spyOn(window, 'scrollBy').mockImplementation(scrollBy as unknown as typeof window.scrollBy);
  });

  async function enterOn(index: number) {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(index);
    await key('Enter');
  }

  it('Enter scrolls a field hidden under the header down into view, 8 px below it', async () => {
    fieldTop = 120;
    await enterOn(3);
    expect(document.activeElement?.classList.contains('inline-lyrics-input')).toBe(true);
    expect(scrollBy).toHaveBeenCalledTimes(1);
    expect(scrollBy).toHaveBeenCalledWith(0, 120 - HEADER_BOTTOM - 8);
  });

  it('Enter scrolls a field behind the panel up into view, 8 px above it', async () => {
    fieldTop = 500;
    await enterOn(3);
    expect(scrollBy).toHaveBeenCalledWith(0, 518 - PANEL_TOP + 8);
  });

  it('Enter does not scroll a field already in view', async () => {
    fieldTop = 340;
    await enterOn(3);
    expect(document.activeElement?.classList.contains('inline-lyrics-input')).toBe(true);
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('focuses without the browser’s own scroll', async () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    fieldTop = 340;
    await enterOn(3);
    const calls = focus.mock.calls.filter((_, i) =>
      (focus.mock.contexts[i] as Element).classList.contains('inline-lyrics-input'),
    );
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) expect(call[0]).toEqual({ preventScroll: true });
  });

  it('Shift+arrow in the field reveals the next entry’s field the same way', async () => {
    fieldTop = 340;
    await enterOn(3);
    fieldTop = 100;
    const field = $('input.inline-lyrics-input') as HTMLInputElement;
    await key('ArrowLeft', { shiftKey: true }, field);
    expect(panelPosition()).toBe('Entry 3 / 24');
    expect(scrollBy).toHaveBeenCalledWith(0, 100 - HEADER_BOTTOM - 8);
  });
});
