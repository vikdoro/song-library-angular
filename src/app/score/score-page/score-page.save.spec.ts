// Milestone 2, feature 5 "Save and reset": Save with the "Unsaved changes" pill, validation,
// "Reset to original", through the real local-edits source over an in-memory storage.
// Spec: docs/milestones/02-editor/05-save-and-reset.md
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import {
  KeyValueStorage,
  LOCAL_EDIT_PREFIX,
  LocalEditsSongSource,
} from '../../music/store/local-edits-song-source';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { TINE_NOTES } from '../../print/layout';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [, fixtureTwo] = SCORE_FIXTURES;
// Fixture two: 0 {c fourth}, 1 {e fourth}, 2 [{g half 'chord'}, {a half}], 3 d1, 4 e1, 5 c1.
const KEY_TWO = fixtureTwo.key;

/** Fixture two without its required `isChristmas`: the validator reports one error. */
const BROKEN_KEY = 'broken-song';
const broken = (): Song => {
  const song = { ...structuredClone(fixtureTwo), key: BROKEN_KEY, title: 'Broken' };
  delete (song as Partial<Song>).isChristmas;
  return song;
};

const TIME_VALUES = [
  'full',
  'half',
  'dottedHalf',
  'fourth',
  'dottedFourth',
  'eighth',
  'dottedEighth',
  'sixteenth',
  'halfRest',
  'dottedHalfRest',
  'fourthRest',
  'dottedFourthRest',
  'eighthRest',
];

/** The shipped songs: the score fixtures plus the broken one, all `en`. */
class ShippedSource implements SongSource {
  readonly id = 'demo' as const;
  private readonly songs: Song[] = [...SCORE_FIXTURES, broken()];

  async list(): Promise<StoredSong[]> {
    return this.songs.map((song) => ({ song: structuredClone(song), lang: 'en', source: 'demo' }));
  }
  async get(key: string) {
    return (await this.list()).find((s) => s.song.key === key);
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

/** An in-memory stand-in for localStorage, with switches to make writes and removes fail. */
class MemoryStorage implements KeyValueStorage {
  readonly items = new Map<string, string>();
  failWrites = false;
  failRemoves = false;

  getItem(key: string): string | null {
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

/** Passes every call on, but can hold saves back until released. */
class GatedSource implements SongSource {
  saves: string[] = [];
  resets: string[] = [];
  private gate: Promise<void> | null = null;
  private open: (() => void) | null = null;

  constructor(private readonly inner: SongSource) {}

  get id() {
    return this.inner.id;
  }
  hold(): void {
    this.gate = new Promise((resolve) => (this.open = resolve));
  }
  release(): void {
    this.open?.();
    this.gate = null;
  }
  list() {
    return this.inner.list();
  }
  get(key: string) {
    return this.inner.get(key);
  }
  async save(song: Song): Promise<void> {
    this.saves.push(song.key);
    if (this.gate) await this.gate;
    return this.inner.save(song);
  }
  create(song: Song, lang: 'hu' | 'en' | 'shared') {
    return this.inner.create(song, lang);
  }
  delete(key: string) {
    return this.inner.delete(key);
  }
  reset(key: string) {
    this.resets.push(key);
    return this.inner.reset(key);
  }
}

let harness: RouterTestingHarness;
let storage: MemoryStorage;
let source: GatedSource;

/** A new app (as after a reload) over `storage`. */
async function start() {
  TestBed.resetTestingModule();
  source = new GatedSource(new LocalEditsSongSource(new ShippedSource(), storage));
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: source }],
  });
  harness = await RouterTestingHarness.create();
}

async function setup(prepare?: (s: MemoryStorage) => void) {
  storage = new MemoryStorage();
  prepare?.(storage);
  await start();
}

async function settle() {
  await harness.fixture.whenStable();
  harness.detectChanges();
}

async function open(url: string) {
  await harness.navigateByUrl(url);
  await settle();
}

const page = () => harness.routeNativeElement as HTMLElement;
const $ = (sel: string) => page().querySelector<HTMLElement>(sel);
const $$ = (sel: string) => Array.from(page().querySelectorAll<HTMLElement>(sel));
const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const wrappers = () => $$('.entry-wrapper');

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const selectEntry = (index: number) => click(wrappers()[index]);
const tine = (note: string) =>
  $$('app-note-editor .editor-tines > button.editor-tine')[TINE_NOTES.indexOf(note)];
const timeButton = (time: string) =>
  $$('app-note-editor .editor-time-btns > button.editor-time-btn')[TIME_VALUES.indexOf(time)];

const controls = () => $('.title-controls > app-save-controls');
const saveButton = () => $('app-save-controls > button.save-button') as HTMLButtonElement | null;
const resetButton = () => $('app-save-controls > button.reset-button') as HTMLButtonElement | null;
const pill = () => $('app-save-controls > span.save-status.save-status--dirty');
/** The status texts shown, as "<modifier> <text>", e.g. "ok Saved ✓". */
const statuses = () =>
  $$('app-save-controls > span.save-status').map(
    (s) =>
      `${Array.from(s.classList)
        .find((c) => c.startsWith('save-status--'))
        ?.slice('save-status--'.length)} ${squash(s.textContent)}`,
  );
const messages = () => $('app-save-controls > div.save-messages');
const messageBlock = (cls: 'save-errors' | 'save-warnings') => {
  const block = $(`app-save-controls > div.save-messages > div.${cls}`);
  return block
    ? {
        heading: squash(block.querySelector(':scope > p.save-messages-heading')?.textContent),
        items: Array.from(block.querySelectorAll(':scope > ul > li')).map((li) =>
          squash(li.textContent),
        ),
      }
    : null;
};

const stored = (key: string): Song | undefined => {
  const raw = storage.items.get(LOCAL_EDIT_PREFIX + key);
  return raw === undefined ? undefined : JSON.parse(raw);
};

/** What the score draws for entry `i`: the played notes, sorted, or 'rest'. */
function drawn(i: number): string[] {
  const w = wrappers()[i];
  if (w.querySelector('.rest-container')) return ['rest'];
  return Array.from(w.querySelectorAll('.note-image'))
    .map((n) => Array.from(n.classList).filter((c) => c !== 'note-image')[0])
    .sort();
}

const activeTines = () =>
  $$('app-note-editor .editor-tines > button.editor-tine').flatMap((t, i) =>
    t.classList.contains('editor-tine--active') ? [TINE_NOTES[i]] : [],
  );

/** Edit, select entry 0 and add E, so entry 0 becomes the chord C + E. */
async function changeFirstEntry() {
  await edit();
  await selectEntry(0);
  await click(tine('e'));
}

/** Lets pending promises run and redraws, without waiting for stability. */
async function flush() {
  await new Promise((resolve) => setTimeout(resolve));
  harness.detectChanges();
}

/** Fixture two with entry 0 as the chord C + E, as `changeFirstEntry` makes it. */
const fixtureTwoWithChord = (): Song => {
  const song = structuredClone(fixtureTwo);
  song.entries[0] = {
    notes: [
      { note: 'c', time: 'fourth' },
      { note: 'e', time: 'fourth' },
    ],
  };
  return song;
};

afterEach(() => vi.restoreAllMocks());

describe('save: the controls', () => {
  beforeEach(() => setup());

  it('shows no save controls in read-only mode', async () => {
    await open(`/en/song/${KEY_TWO}`);
    expect($('app-save-controls')).toBeNull();
  });

  it.each([
    ['en', 'Save'],
    ['hu', 'Mentés'],
  ])('shows a disabled Save button after Done in edit mode (/%s)', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    expect(controls()).toBeTruthy();
    expect(saveButton()?.type).toBe('button');
    expect(squash(saveButton()?.textContent)).toBe(text);
    expect(saveButton()?.disabled).toBe(true);
    expect(statuses()).toEqual([]);
    expect(resetButton()).toBeNull();
    expect(messages()).toBeNull();
  });

  it.each([
    ['en', 'Unsaved changes'],
    ['hu', 'Nem mentett változások'],
  ])('shows the pill and enables Save after a change (/%s)', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await changeFirstEntry();
    expect(squash(pill()?.textContent)).toBe(text);
    expect(statuses()).toEqual([`dirty ${text}`]);
    expect(saveButton()?.disabled).toBe(false);
  });

  it('hides the pill again when the change is undone', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    await click(tine('e'));
    expect(pill()).toBeNull();
    expect(saveButton()?.disabled).toBe(true);
  });

  it('is not made dirty by selecting and stepping through entries', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    await click($('.editor-next-btn'));
    await click($('.editor-close-btn'));
    expect(pill()).toBeNull();
    expect(saveButton()?.disabled).toBe(true);
  });

  it('drops unsaved changes on a confirmed Done without saving', async () => {
    // Feature 6 asks first (docs/milestones/02-editor/06-unsaved-changes-guard.md).
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    await done();
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(source.saves).toEqual([]);
    expect(storage.items.size).toBe(0);
    expect(drawn(0)).toEqual(['c']);
  });
});

describe('save: saving', () => {
  beforeEach(() => setup());

  it('stores the draft as a local edit and shows Saved, staying in edit mode', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    await click(saveButton());
    expect(source.saves).toEqual([KEY_TWO]);
    expect(stored(KEY_TWO)).toEqual(fixtureTwoWithChord());
    expect(statuses()).toEqual(['ok Saved ✓']);
    expect(saveButton()?.disabled).toBe(true);
    expect($('.title-controls > button.done-button')).toBeTruthy();
    expect(squash($('.editor-panel-header > span')?.textContent)).toBe('Entry 1 / 6');
    expect(activeTines()).toEqual(['c', 'e']);
    expect(messages()).toBeNull();
  });

  it('shows Saved in Hungarian', async () => {
    await open(`/hu/song/${KEY_TWO}`);
    await changeFirstEntry();
    await click(saveButton());
    expect(statuses()).toEqual(['ok Mentve ✓']);
  });

  it('shows the pill instead of Saved after the next change', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    await click(saveButton());
    await click(tine('g'));
    expect(statuses()).toEqual(['dirty Unsaved changes']);
    expect(saveButton()?.disabled).toBe(false);
  });

  it('counts going back to the shipped version as a change after a save', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    await click(saveButton());
    await click(tine('e'));
    expect(statuses()).toEqual(['dirty Unsaved changes']);
  });

  it('offers Reset to original once the song is saved', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    expect(resetButton()).toBeNull();
    await click(saveButton());
    expect(resetButton()?.type).toBe('button');
    expect(squash(resetButton()?.textContent)).toBe('Reset to original');
  });

  it('shows the saved version after Done, and Edit starts from it, clean', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    await click(saveButton());
    await done();
    expect(drawn(0)).toEqual(['c', 'e']);
    await edit();
    await selectEntry(0);
    expect(activeTines()).toEqual(['c', 'e']);
    expect(pill()).toBeNull();
    expect(saveButton()?.disabled).toBe(true);
    expect(resetButton()).toBeTruthy();
  });

  it('keeps the saved version after a reload, and the list marks the song', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    await click(saveButton());
    await start();
    await open(`/en/song/${KEY_TWO}`);
    expect(drawn(0)).toEqual(['c', 'e']);
    await open('/en');
    const row = $$('a.song').find((a) =>
      a.querySelector('.song-title')?.textContent?.includes('Second Fixture'),
    );
    expect(squash(row?.querySelector('.song-edited')?.textContent)).toBe('Edited');
    const other = $$('a.song').find((a) =>
      a.querySelector('.song-title')?.textContent?.includes('Fixture Song'),
    );
    expect(other?.querySelector('.song-edited')).toBeNull();
  });

  it('shows Saving… and disables the buttons while the save is pending', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    await click(saveButton());
    await click(tine('g'));
    source.hold();
    saveButton()?.click();
    await flush();
    expect(squash(saveButton()?.textContent)).toBe('Saving…');
    expect(saveButton()?.disabled).toBe(true);
    expect(resetButton()?.disabled).toBe(true);
    expect(statuses()).toEqual([]);
    source.release();
    await flush();
    await settle();
    expect(squash(saveButton()?.textContent)).toBe('Save');
    expect(statuses()).toEqual(['ok Saved ✓']);
    expect(resetButton()?.disabled).toBe(false);
  });

  it('shows Saving… in Hungarian', async () => {
    await open(`/hu/song/${KEY_TWO}`);
    await changeFirstEntry();
    source.hold();
    saveButton()?.click();
    await flush();
    expect(squash(saveButton()?.textContent)).toBe('Mentés…');
    source.release();
    await flush();
    await settle();
  });

  it('stays dirty when the draft changes while the save is pending', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    source.hold();
    saveButton()?.click();
    await flush();
    tine('g').click();
    await flush();
    source.release();
    await flush();
    await settle();
    expect(stored(KEY_TWO)).toEqual(fixtureTwoWithChord());
    expect(statuses()).toEqual(['dirty Unsaved changes']);
    expect(saveButton()?.disabled).toBe(false);
  });

  it('shows an error and keeps the draft when the browser refuses the save', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry();
    storage.failWrites = true;
    await click(saveButton());
    expect(statuses()).toEqual(['err Couldn’t save ✗']);
    expect(saveButton()?.disabled).toBe(false);
    expect(activeTines()).toEqual(['c', 'e']);
    expect($('.title-controls > button.done-button')).toBeTruthy();
    expect(resetButton()).toBeNull();
    // The next change replaces the error with the pill.
    await click(tine('g'));
    expect(statuses()).toEqual(['dirty Unsaved changes']);
  });

  it('shows the save error in Hungarian, and a retry can succeed', async () => {
    await open(`/hu/song/${KEY_TWO}`);
    await changeFirstEntry();
    storage.failWrites = true;
    await click(saveButton());
    expect(statuses()).toEqual(['err Nem sikerült menteni ✗']);
    storage.failWrites = false;
    await click(saveButton());
    expect(statuses()).toEqual(['ok Mentve ✓']);
    expect(stored(KEY_TWO)).toEqual(fixtureTwoWithChord());
  });
});

describe('save: validation', () => {
  beforeEach(() => setup());

  it.each([
    ['en', 'This song can’t be saved:'],
    ['hu', 'A dal nem menthető:'],
  ])('does not save a song with errors and lists them (/%s)', async (lang, heading) => {
    await open(`/${lang}/song/${BROKEN_KEY}`);
    await changeFirstEntry();
    await click(saveButton());
    expect(source.saves).toEqual([]);
    expect(storage.items.size).toBe(0);
    expect(messageBlock('save-errors')).toEqual({
      heading,
      items: ['isChristmas: expected boolean'],
    });
    expect(messageBlock('save-warnings')).toBeNull();
    expect(statuses().map((s) => s.split(' ')[0])).toEqual(['dirty']);
    expect(saveButton()?.disabled).toBe(false);
    expect(resetButton()).toBeNull();
  });

  it.each([
    ['en', 'Warnings:'],
    ['hu', 'Figyelmeztetések:'],
  ])('saves a song with warnings and lists them (/%s)', async (lang, heading) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    await click(timeButton('fourthRest'));
    await click(saveButton());
    expect(source.saves).toEqual([KEY_TWO]);
    expect(stored(KEY_TWO)?.entries[0].notes).toEqual([{ note: 'c', time: 'fourthRest' }]);
    expect(statuses().map((s) => s.split(' ')[0])).toEqual(['ok']);
    expect(messageBlock('save-errors')).toBeNull();
    expect(messageBlock('save-warnings')).toEqual({
      heading,
      items: ['entries[0].notes[0].time: fourthRest does not match note c'],
    });
  });

  it('lists errors, then warnings, when a song has both', async () => {
    await open(`/en/song/${BROKEN_KEY}`);
    await edit();
    await selectEntry(0);
    await click(timeButton('fourthRest'));
    await click(saveButton());
    expect(source.saves).toEqual([]);
    expect(Array.from(messages()?.children ?? []).map((c) => c.className)).toEqual([
      'save-errors',
      'save-warnings',
    ]);
    expect(messageBlock('save-errors')?.items).toEqual(['isChristmas: expected boolean']);
    expect(messageBlock('save-warnings')?.items).toEqual([
      'entries[0].notes[0].time: fourthRest does not match note c',
    ]);
  });

  it('keeps the messages through later changes until the next save', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    await click(timeButton('fourthRest'));
    await click(saveButton());
    await click(timeButton('fourth'));
    expect(messageBlock('save-warnings')?.items).toHaveLength(1);
    await click(saveButton());
    expect(messages()).toBeNull();
    expect(statuses()).toEqual(['ok Saved ✓']);
  });

  it('clears the messages when edit mode ends', async () => {
    await open(`/en/song/${BROKEN_KEY}`);
    await changeFirstEntry();
    await click(saveButton());
    expect(messages()).toBeTruthy();
    vi.spyOn(window, 'confirm').mockReturnValue(true); // feature 6: Done asks first
    await done();
    await edit();
    expect(messages()).toBeNull();
  });
});

describe('save: reset to original', () => {
  /** Starts with a saved local edit of fixture two (entry 0 is the chord C + E). */
  beforeEach(() =>
    setup((s) => s.items.set(LOCAL_EDIT_PREFIX + KEY_TWO, JSON.stringify(fixtureTwoWithChord()))),
  );

  it.each([
    ['en', 'Reset to original'],
    ['hu', 'Eredeti visszaállítása'],
  ])('offers Reset in edit mode for a song with a local edit (/%s)', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    expect(drawn(0)).toEqual(['c', 'e']);
    expect($('.reset-button')).toBeNull();
    await edit();
    expect(squash(resetButton()?.textContent)).toBe(text);
    expect(resetButton()?.disabled).toBe(false);
  });

  it('does not offer Reset for a song without a local edit', async () => {
    await open(`/en/song/${encodeURIComponent(SCORE_FIXTURES[0].key)}`);
    await edit();
    expect(resetButton()).toBeNull();
  });

  it.each([
    ['en', 'Reset this song to the original? Your changes to it will be lost.'],
    ['hu', 'Visszaállítod a dal eredeti változatát? A módosításaid elvesznek.'],
  ])(
    'asks first, then removes the edit and shows the shipped song read-only (/%s)',
    async (lang, question) => {
      const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
      await open(`/${lang}/song/${KEY_TWO}`);
      await changeFirstEntry(); // an unsaved change is dropped too
      await click(resetButton());
      expect(confirm).toHaveBeenCalledTimes(1);
      expect(confirm).toHaveBeenCalledWith(question);
      expect(source.resets).toEqual([KEY_TWO]);
      expect(storage.items.size).toBe(0);
      expect($('.title-controls > button.edit-button')).toBeTruthy();
      expect($('app-save-controls')).toBeNull();
      expect(drawn(0)).toEqual(['c']);
      await edit();
      expect(resetButton()).toBeNull();
      await selectEntry(0);
      expect(activeTines()).toEqual(['c']);
    },
  );

  it('removes the mark in the list after a reset', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await open('/en');
    expect($$('.song-edited')).toHaveLength(1);
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await click(resetButton());
    await open('/en');
    expect($$('.song-edited')).toHaveLength(0);
  });

  it('changes nothing when the question is cancelled', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await open(`/en/song/${KEY_TWO}`);
    await changeFirstEntry(); // entry 0 back to C alone: a change from the saved chord
    await click(resetButton());
    expect(source.resets).toEqual([]);
    expect(stored(KEY_TWO)).toEqual(fixtureTwoWithChord());
    expect($('.title-controls > button.done-button')).toBeTruthy();
    expect(activeTines()).toEqual(['c']);
    expect(statuses()).toEqual(['dirty Unsaved changes']);
  });

  it.each([
    ['en', 'Couldn’t reset ✗'],
    ['hu', 'Nem sikerült visszaállítani ✗'],
  ])('shows an error and stays in edit mode when the reset fails (/%s)', async (lang, text) => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    storage.failRemoves = true;
    await click(resetButton());
    expect(source.resets).toEqual([KEY_TWO]);
    expect(stored(KEY_TWO)).toEqual(fixtureTwoWithChord());
    expect(statuses()).toEqual([`err ${text}`]);
    expect($('.title-controls > button.done-button')).toBeTruthy();
    expect(resetButton()).toBeTruthy();
  });

  it('can save again after a reset, which marks the song once more', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await click(resetButton());
    await changeFirstEntry();
    await click(saveButton());
    expect(stored(KEY_TWO)).toEqual(fixtureTwoWithChord());
    expect(resetButton()).toBeTruthy();
  });
});
