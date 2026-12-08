// Milestone 2, feature 12 "Phrase editor": the phrase box in the Lyrics block (numbered lines with
// character counts, Enter and Backspace moving the breaks, typing blocked), "Phrase break before"
// in the panel, the phrase marks on the score and phrase detection on Apply.
// Spec: docs/milestones/02-editor/12-phrase-editor.md
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import type { Entry, Song } from '../../music/types';

const REST = 'REST';

function entry(lyric: string | null): Entry {
  if (lyric === REST) return { notes: [{ note: 'rest', time: 'fourthRest' }] };
  return { notes: [{ note: 'c1', time: 'fourth', ...(lyric === null ? {} : { lyrics: lyric }) }] };
}

function song(key: string, lyrics: (string | null)[], phrases?: number[]): Song {
  return {
    title: key,
    key,
    time: '4/4',
    isChristmas: false,
    published: true,
    entries: lyrics.map(entry),
    ...(phrases ? { phrases } : {}),
  };
}

// 12 entries, 7 a rest; two phrases ending at 6 and 11, so entry 7 starts the second.
const TWINKLE = [
  'Twin -',
  'kle',
  'twin -',
  'kle',
  'lit -',
  'tle',
  'star,',
  REST,
  'How',
  'I',
  'won -',
  'der',
];
const TEXT = 'Twinkle twinkle little star,\nHow I wonder';
const PHRASED = 'phrase-fixture';
const BARE = 'phrase-fixture-bare'; // no phrases
const EARLY = 'phrase-fixture-early'; // one phrase, ending at 6
const HU = 'phrase-fixture-hu'; // Hungarian list; 0 1 _ 3 4 5, entry 2 a rest; no lyrics, no phrases

class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  saved: Song[] = [];
  songs: StoredSong[] = [
    { song: song(PHRASED, TWINKLE, [6, 11]), lang: 'en', source: 'demo' },
    { song: song(BARE, TWINKLE), lang: 'en', source: 'demo' },
    { song: song(EARLY, TWINKLE, [6]), lang: 'en', source: 'demo' },
    { song: song(HU, [null, null, REST, null, null, null]), lang: 'hu', source: 'demo' },
  ];

  async list() {
    return this.songs;
  }
  async get(key: string) {
    const found = this.songs.find((s) => s.song.key === key);
    return found && { ...found, song: structuredClone(found.song) };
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
const marks = () =>
  wrappers()
    .map((w, i) => (w.classList.contains('phrase-start') ? i : -1))
    .filter((i) => i >= 0);
const panelPosition = () => squash($('.editor-panel-header > span')?.textContent);
const dirtyPill = () => $('app-save-controls .save-status--dirty');
const editor = () => $('app-lyrics-input > app-phrase-editor');
const area = () => $('app-phrase-editor textarea.phrase-editor-textarea') as HTMLTextAreaElement;
const gutter = () => $('app-phrase-editor .phrase-editor-gutter');
const gutterLines = () =>
  $$('app-phrase-editor .phrase-gutter-line').map((l) => squash(l.textContent));
const breakBox = () =>
  $(
    'app-entry-flags .editor-flags input[type="checkbox"][data-flag="phraseBreak"]',
  ) as HTMLInputElement | null;
const lastSaved = () => source.saved[source.saved.length - 1];

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const save = () => click($('app-save-controls > button.save-button'));
const toggleLyrics = () => click($('.title-controls > button.lyrics-button'));
const selectEntry = (index: number) => click(wrappers()[index]);

/** Opens the song, Edit, and opens the Lyrics block. */
async function openBox(key = PHRASED, lang = 'en') {
  await open(`/${lang}/song/${key}`);
  await edit();
  await toggleLyrics();
}

/** Focuses the phrase box with the cursor at `pos`. */
function caret(pos: number) {
  const el = area();
  el.focus();
  el.setSelectionRange(pos, pos);
}

/** Dispatches a keydown on the phrase box; returns the event to check defaultPrevented. */
async function press(name: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  area().dispatchEvent(event);
  await settle();
  return event;
}

async function beforeInput(inputType: string, data: string | null = null) {
  const event = new InputEvent('beforeinput', {
    inputType,
    data,
    bubbles: true,
    cancelable: true,
  });
  area().dispatchEvent(event);
  await settle();
  return event;
}

describe('phrase editor: the box', () => {
  it('sits first in the Lyrics block, a gutter beside a textarea', async () => {
    await openBox();
    expect(editor()).toBeTruthy();
    expect(shape(editor())).toEqual(['div.phrase-editor-container']);
    expect(shape($('app-phrase-editor > .phrase-editor-container'))).toEqual([
      'div.phrase-editor-gutter',
      'textarea.phrase-editor-textarea',
    ]);
    expect(gutter()?.getAttribute('aria-hidden')).toBe('true');
    expect(area().getAttribute('wrap')).toBe('off');
    expect(area().getAttribute('spellcheck')).toBe('false');
  });

  it.each([
    ['en', 'No lyrics yet', 'Phrases'],
    ['hu', 'Még nincs dalszöveg', 'Frázisok'],
  ])('has its texts (/%s)', async (lang, placeholder, label) => {
    await openBox(PHRASED, lang);
    expect(area().placeholder).toBe(placeholder);
    expect(area().getAttribute('aria-label')).toBe(label);
  });

  it('shows one line per phrase, numbered, with its length', async () => {
    await openBox();
    expect(area().value).toBe(TEXT);
    expect(gutterLines()).toEqual(['1 28', '2 12']);
    expect(
      $$('app-phrase-editor .phrase-gutter-line > span.phrase-char-count').map((s) =>
        squash(s.textContent),
      ),
    ).toEqual(['28', '12']);
  });

  it('shows one line for a song without phrases', async () => {
    await openBox(BARE);
    expect(area().value).toBe('Twinkle twinkle little star, How I wonder');
    expect(gutterLines()).toEqual(['1 41']);
  });

  it('follows the draft: Clear leaves the empty phrases', async () => {
    await openBox();
    await click($('app-lyrics-input button.clear-lyrics-btn'));
    expect(area().value).toBe('\n');
    expect(gutterLines()).toEqual(['1 0', '2 0']);
  });

  it('is empty, with one numbered line, when there are no lyrics', async () => {
    await openBox(BARE);
    await click($('app-lyrics-input button.clear-lyrics-btn'));
    expect(area().value).toBe('');
    expect(gutterLines()).toEqual(['1 0']);
  });

  it('scrolls the gutter with the textarea', async () => {
    await openBox();
    area().scrollTop = 40;
    area().dispatchEvent(new Event('scroll'));
    await settle();
    expect(gutter()?.scrollTop).toBe(40);
  });
});

describe('phrase editor: Enter and Backspace', () => {
  it('Enter breaks the line at the space before the cursor and moves the phrase ends', async () => {
    await openBox();
    caret(18); // Twinkle twinkle li|ttle
    const event = await press('Enter');
    expect(event.defaultPrevented).toBe(true);
    expect(area().value).toBe('Twinkle twinkle\nlittle star,\nHow I wonder');
    expect([area().selectionStart, area().selectionEnd]).toEqual([16, 16]);
    expect(gutterLines()).toEqual(['1 15', '2 12', '3 12']);
    expect(marks()).toEqual([4, 7]);
    expect(dirtyPill()).toBeTruthy();
    await save();
    expect(lastSaved().phrases).toEqual([3, 6, 11]);
  });

  it('Backspace joins the cursor’s line to the one before', async () => {
    await openBox();
    caret(33); // How |I
    const event = await press('Backspace');
    expect(event.defaultPrevented).toBe(true);
    expect(area().value).toBe('Twinkle twinkle little star, How I wonder');
    expect([area().selectionStart, area().selectionEnd]).toEqual([28, 28]);
    expect(gutterLines()).toEqual(['1 41']);
    expect(marks()).toEqual([]);
    await save();
    expect(lastSaved().phrases).toEqual([11]);
  });

  it('Enter then Backspace gives back the saved song', async () => {
    await openBox();
    caret(18);
    await press('Enter');
    await press('Backspace');
    expect(area().value).toBe(TEXT);
    expect(dirtyPill()).toBeNull();
  });

  it.each([
    ['Enter at the end of a line', 'Enter', 28],
    ['Enter at the start of a line', 'Enter', 29],
    ['Backspace on the first line', 'Backspace', 5],
  ])('%s changes nothing', async (_, name, pos) => {
    await openBox();
    caret(pos);
    const event = await press(name);
    expect(event.defaultPrevented).toBe(true);
    expect(area().value).toBe(TEXT);
    expect(dirtyPill()).toBeNull();
  });

  it.each(['a', 'Z', ' ', '1', ',', 'Delete', 'Unidentified', 'Process'])(
    'blocks the %j key',
    async (name) => {
      await openBox();
      caret(5);
      expect((await press(name)).defaultPrevented).toBe(true);
      expect(area().value).toBe(TEXT);
      expect(dirtyPill()).toBeNull();
    },
  );

  it.each([
    ['ArrowLeft', {}],
    ['ArrowRight', {}],
    ['ArrowUp', {}],
    ['ArrowDown', {}],
    ['Home', {}],
    ['End', {}],
    ['PageUp', {}],
    ['PageDown', {}],
    ['Tab', {}],
    ['Tab', { shiftKey: true }],
    ['ArrowRight', { shiftKey: true }],
    ['c', { ctrlKey: true }],
    ['a', { metaKey: true }],
  ])('leaves %s (%j) to the browser', async (name, init) => {
    await openBox();
    caret(5);
    expect((await press(name, init)).defaultPrevented).toBe(false);
    expect(area().value).toBe(TEXT);
  });

  it('keeps the score’s own keys out: Enter and the arrows do nothing to the selection', async () => {
    await openBox();
    await selectEntry(3);
    caret(28);
    await press('Enter');
    await press('ArrowLeft');
    expect(document.activeElement).toBe(area());
    expect(panelPosition()).toBe('Entry 4 / 12');
  });
});

describe('phrase editor: typing does not change the text', () => {
  it.each([
    ['insertText', 'x'],
    ['insertFromPaste', null],
    ['insertFromDrop', null],
    ['insertReplacementText', 'y'],
    ['insertCompositionText', 'z'],
    ['deleteByCut', null],
    ['deleteContentForward', null],
    ['deleteWordBackward', null],
    ['historyUndo', null],
    ['formatBold', null],
  ])('blocks a %s input', async (inputType, data) => {
    await openBox();
    caret(5);
    expect((await beforeInput(inputType, data)).defaultPrevented).toBe(true);
    expect(area().value).toBe(TEXT);
    expect(dirtyPill()).toBeNull();
  });

  it.each(['insertLineBreak', 'insertParagraph'])(
    'a %s input (a phone’s Enter) breaks the line like Enter',
    async (inputType) => {
      await openBox();
      caret(18);
      expect((await beforeInput(inputType)).defaultPrevented).toBe(true);
      expect(area().value).toBe('Twinkle twinkle\nlittle star,\nHow I wonder');
      await save();
      expect(lastSaved().phrases).toEqual([3, 6, 11]);
    },
  );

  it('a deleteContentBackward input (a phone’s Backspace) joins like Backspace', async () => {
    await openBox();
    caret(33);
    expect((await beforeInput('deleteContentBackward')).defaultPrevented).toBe(true);
    expect(area().value).toBe('Twinkle twinkle little star, How I wonder');
    await save();
    expect(lastSaved().phrases).toEqual([11]);
  });

  it.each(['paste', 'cut', 'drop'])('blocks %s', async (type) => {
    await openBox();
    caret(5);
    const event = new Event(type, { bubbles: true, cancelable: true });
    area().dispatchEvent(event);
    await settle();
    expect(event.defaultPrevented).toBe(true);
    expect(area().value).toBe(TEXT);
  });

  it('puts the text back when a change gets through anyway', async () => {
    await openBox();
    caret(5);
    area().value = 'Twinkxle twinkle little star,\nHow I wonder';
    area().dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
    expect(area().value).toBe(TEXT);
    expect(gutterLines()).toEqual(['1 28', '2 12']);
    expect(dirtyPill()).toBeNull();
  });

  it('puts back the edited text, not the old one, after an Enter', async () => {
    await openBox();
    caret(18);
    await press('Enter');
    area().value = 'garbage';
    area().dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
    expect(area().value).toBe('Twinkle twinkle\nlittle star,\nHow I wonder');
  });
});

describe('phrase editor: while it has focus', () => {
  it('keeps its text while focused and catches up with the draft on blur', async () => {
    await openBox();
    await selectEntry(3);
    caret(5);
    await click(breakBox()); // a click does not move the focus in jsdom
    expect(document.activeElement).toBe(area());
    expect(area().value).toBe(TEXT);
    expect(gutterLines()).toEqual(['1 28', '2 12']);
    area().blur();
    await settle();
    expect(area().value).toBe('Twinkle twin\nkle little star,\nHow I wonder');
    expect(gutterLines()).toEqual(['1 12', '2 16', '3 12']);
  });
});

describe('phrase editor: Phrase break before', () => {
  it('is ticked on an entry that starts a phrase', async () => {
    await open(`/en/song/${PHRASED}`);
    await edit();
    await selectEntry(7);
    expect(breakBox()?.checked).toBe(true);
    expect(breakBox()?.disabled).toBe(false);
    await selectEntry(3);
    expect(breakBox()?.checked).toBe(false);
    expect(breakBox()?.disabled).toBe(false);
  });

  it('adds a break before the selected entry, and removes it again', async () => {
    await openBox();
    await selectEntry(3);
    await click(breakBox());
    expect(breakBox()?.checked).toBe(true);
    expect(marks()).toEqual([3, 7]);
    expect(area().value).toBe('Twinkle twin\nkle little star,\nHow I wonder');
    expect(dirtyPill()).toBeTruthy();
    expect(panelPosition()).toBe('Entry 4 / 12');
    await save();
    expect(lastSaved().phrases).toEqual([2, 6, 11]);
    await click(breakBox());
    expect(breakBox()?.checked).toBe(false);
    expect(marks()).toEqual([7]);
    expect(area().value).toBe(TEXT);
    await save();
    expect(lastSaved().phrases).toEqual([6, 11]);
  });

  it('unticked on a phrase start, joins the two phrases', async () => {
    await openBox();
    await selectEntry(7);
    await click(breakBox());
    expect(breakBox()?.checked).toBe(false);
    expect(marks()).toEqual([]);
    expect(area().value).toBe('Twinkle twinkle little star, How I wonder');
    await save();
    expect(lastSaved().phrases).toEqual([11]);
  });

  it.each([
    [PHRASED, 0],
    [BARE, 0],
    [BARE, 3],
    [EARLY, 7],
    [EARLY, 9],
  ])('is disabled where it cannot change anything (%s, entry %i)', async (key, index) => {
    await open(`/en/song/${key}`);
    await edit();
    await selectEntry(index);
    expect(breakBox()?.checked).toBe(false);
    expect(breakBox()?.disabled).toBe(true);
  });

  it('is enabled inside the last phrase of a song whose phrases end early', async () => {
    await open(`/en/song/${EARLY}`);
    await edit();
    await selectEntry(3);
    expect(breakBox()?.disabled).toBe(false);
  });
});

describe('phrase editor: the marks on the score', () => {
  it('marks each phrase start but the first in edit mode only', async () => {
    await open(`/en/song/${PHRASED}`);
    expect(marks()).toEqual([]);
    await edit();
    expect(marks()).toEqual([7]);
    await done();
    expect(marks()).toEqual([]);
  });

  it('moves with an inserted entry', async () => {
    await open(`/en/song/${PHRASED}`);
    await edit();
    await click($$('.insert-btn-wrap')[0]);
    expect(marks()).toEqual([8]);
  });
});

describe('phrase editor: Apply detects phrases', () => {
  it('detects them for a song without phrases', async () => {
    await openBox(HU, 'hu');
    const text = $('app-lyrics-input textarea.lyrics-textarea') as HTMLTextAreaElement;
    text.value = 'ég a gyertya\nég';
    text.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
    await click($('app-lyrics-input button.apply-lyrics-btn:not(.clear-lyrics-btn)'));
    expect(marks()).toEqual([5]);
    expect(area().value).toBe('ég a gyertya\nég');
    await save();
    expect(lastSaved().phrases).toEqual([4, 5]);
  });

  it('keeps the phrases a song already has', async () => {
    await openBox();
    const text = $('app-lyrics-input textarea.lyrics-textarea') as HTMLTextAreaElement;
    text.value = 'one two three';
    text.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
    await click($('app-lyrics-input button.apply-lyrics-btn:not(.clear-lyrics-btn)'));
    expect(area().value).toBe('one two three\n');
    await save();
    expect(lastSaved().phrases).toEqual([6, 11]);
  });
});
