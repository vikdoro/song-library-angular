// Milestone 2, feature 14 "Create and delete songs": a song created in this browser in the
// editor (Save without Reset, Delete with its own question, the leave guard not asking again),
// through the real created-songs and local-edits sources over an in-memory storage.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { MockInstance } from 'vitest';
import { routes } from '../../app.routes';
import { SongFolder } from '../../music/demo/demo-songs';
import {
  KeyValueStorage,
  LOCAL_EDIT_PREFIX,
  LocalEditsSongSource,
} from '../../music/store/local-edits-song-source';
import {
  LOCAL_SONG_INDEX,
  LOCAL_SONG_PREFIX,
  LocalSongsSongSource,
} from '../../music/store/local-songs-song-source';
import { NotSupportedError, SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { TINE_NOTES } from '../../print/layout';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [, fixtureTwo] = SCORE_FIXTURES;
const DEMO_KEY = fixtureTwo.key;

/** A song this browser created: the new-song document with a second entry. */
const MINE_KEY = 'my-song';
const mine = (): Song => ({
  title: 'My Song',
  key: MINE_KEY,
  time: '4/4',
  isChristmas: false,
  published: false,
  entries: [
    { notes: [{ note: 'c1', time: 'fourth' }] },
    { notes: [{ note: 'd1', time: 'fourth' }] },
  ],
});

const DELETE_CONFIRM = {
  en: 'Delete this song? This can’t be undone.',
  hu: 'Törlöd ezt a dalt? Ez nem vonható vissza.',
};
const DISCARD = 'Discard unsaved changes?';

/** The shipped songs: the score fixtures, all `en`. Read-only, like the demo source. */
class ShippedSource implements SongSource {
  readonly id = 'demo' as const;

  async list(): Promise<StoredSong[]> {
    return SCORE_FIXTURES.map((song) => ({
      song: structuredClone(song),
      lang: 'en',
      source: 'demo',
    }));
  }
  async get(key: string) {
    return (await this.list()).find((s) => s.song.key === key);
  }
  save(): Promise<void> {
    return Promise.reject(new NotSupportedError('save'));
  }
  create(): Promise<StoredSong> {
    return Promise.reject(new NotSupportedError('create'));
  }
  delete(): Promise<void> {
    return Promise.reject(new NotSupportedError('delete'));
  }
  reset(): Promise<void> {
    return Promise.reject(new NotSupportedError('reset'));
  }
}

/** An in-memory stand-in for localStorage, with a switch to make writes fail. */
class MemoryStorage implements KeyValueStorage {
  readonly items = new Map<string, string>();
  failWrites = false;

  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (this.failWrites) throw new DOMException('full', 'QuotaExceededError');
    this.items.set(key, String(value));
  }
  removeItem(key: string): void {
    this.items.delete(key);
  }
}

/** Passes every call on, but can hold deletes back until released. */
class GatedSource implements SongSource {
  deletes: string[] = [];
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
  save(s: Song) {
    return this.inner.save(s);
  }
  create(s: Song, lang: SongFolder) {
    return this.inner.create(s, lang);
  }
  async delete(key: string): Promise<void> {
    this.deletes.push(key);
    if (this.gate) await this.gate;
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
let confirmSpy: MockInstance<(message?: string) => boolean>;

/** A new app (as after a reload) over `storage`. */
async function start() {
  TestBed.resetTestingModule();
  source = new GatedSource(
    new LocalSongsSongSource(new LocalEditsSongSource(new ShippedSource(), storage), storage),
  );
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: source }],
  });
  harness = await RouterTestingHarness.create();
}

/** Lets the store's promises, the navigation they start and rendering finish. */
async function settle() {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve));
    await harness.fixture.whenStable();
    harness.detectChanges();
  }
}

async function open(url: string) {
  await harness.navigateByUrl(url);
  await settle();
}

const page = () => harness.routeNativeElement as HTMLElement;
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => page().querySelector<T>(sel);
const $$ = (sel: string) => Array.from(page().querySelectorAll<HTMLElement>(sel));
const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const url = () => TestBed.inject(Router).url;

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const selectEntry = (index: number) => click($$('.entry-wrapper')[index]);
const tine = (note: string) =>
  $$('app-note-editor .editor-tines > button.editor-tine')[TINE_NOTES.indexOf(note)];
/** Selects the first entry and adds a tine to it: the draft is dirty. */
async function change() {
  await selectEntry(0);
  await click(tine('e1'));
}

const controlsChildren = () =>
  Array.from($('.title-controls > app-save-controls')!.children).map(
    (c) => `${c.tagName.toLowerCase()}.${Array.from(c.classList).join('.')}`,
  );
const saveButton = () => $<HTMLButtonElement>('app-save-controls > button.save-button');
const resetButton = () => $<HTMLButtonElement>('app-save-controls > button.reset-button');
const deleteButton = () => $<HTMLButtonElement>('app-save-controls > button.delete-button');
const statuses = () =>
  $$('app-save-controls > span.save-status').map(
    (s) =>
      `${Array.from(s.classList)
        .find((c) => c.startsWith('save-status--'))
        ?.slice('save-status--'.length)} ${squash(s.textContent)}`,
  );
const storedMine = () => JSON.parse(storage.items.get(LOCAL_SONG_PREFIX + MINE_KEY) ?? 'null');
const index = () => JSON.parse(storage.items.get(LOCAL_SONG_INDEX) ?? 'null');
const listTitles = () => $$('a.song .song-title').map((t) => squash(t.textContent));

function beforeUnloadPrevented(): boolean {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

beforeEach(async () => {
  storage = new MemoryStorage();
  storage.items.set(LOCAL_SONG_INDEX, JSON.stringify([{ key: MINE_KEY, lang: 'en' }]));
  storage.items.set(LOCAL_SONG_PREFIX + MINE_KEY, JSON.stringify(mine()));
  confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
  await start();
});

afterEach(() => vi.restoreAllMocks());

describe('the Delete button', () => {
  it('shows only in edit mode, after Save, for a song created in this browser', async () => {
    await open(`/en/song/${MINE_KEY}`);
    expect($('button.delete-button')).toBeNull();
    await edit();
    expect(controlsChildren()).toEqual(['button.save-button', 'button.delete-button']);
    expect(deleteButton()?.type).toBe('button');
    expect(squash(deleteButton()?.textContent)).toBe('Delete song');
    expect(deleteButton()?.disabled).toBe(false);
    expect(resetButton()).toBeNull();
  });

  it('comes after the status and before the messages', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    await change();
    expect(controlsChildren()).toEqual([
      'button.save-button',
      'span.save-status.save-status--dirty',
      'button.delete-button',
    ]);
  });

  it('is in Hungarian on a Hungarian page', async () => {
    await open(`/hu/song/${MINE_KEY}`);
    await edit();
    expect(squash(deleteButton()?.textContent)).toBe('Dal törlése');
  });

  it('never shows for a demo song, edited or not; an edited one offers Reset instead', async () => {
    await open(`/en/song/${DEMO_KEY}`);
    await edit();
    expect(deleteButton()).toBeNull();
    await change();
    confirmSpy.mockReturnValue(true);
    await click(saveButton());
    expect(resetButton()).not.toBeNull();
    expect(deleteButton()).toBeNull();

    await start();
    await open(`/en/song/${DEMO_KEY}`);
    await edit();
    expect(resetButton()).not.toBeNull();
    expect(deleteButton()).toBeNull();
  });
});

describe('saving a created song', () => {
  it('stores it in place, with no local edit, no Reset and no Edited mark', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    await change();
    await click(saveButton());

    expect(statuses()).toEqual(['ok Saved ✓']);
    expect(resetButton()).toBeNull();
    expect(deleteButton()).not.toBeNull();
    expect(
      storedMine()
        .entries[0].notes.map((n: { note: string }) => n.note)
        .sort(),
    ).toEqual(['c1', 'e1']);
    expect(storage.items.has(LOCAL_EDIT_PREFIX + MINE_KEY)).toBe(false);
    expect(index()).toEqual([{ key: MINE_KEY, lang: 'en' }]);

    await done();
    await edit();
    expect(resetButton()).toBeNull();

    await start();
    await open('/en');
    const row = $$('a.song').find((a) => a.getAttribute('href') === `/en/song/${MINE_KEY}`)!;
    expect(row.querySelector('.song-edited')).toBeNull();
    expect(squash(row.querySelector('.song-local')?.textContent)).toBe('Yours');
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    expect(resetButton()).toBeNull();
  });

  it('moves it among the published songs when Published is ticked and saved', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    await click($('.title-controls > button.details-button'));
    await click($('app-song-details input[data-field="published"]'));
    await click(saveButton());
    await done();
    await open('/en');
    const row = $$('a.song:not(.song-unpublished)').find(
      (a) => a.getAttribute('href') === `/en/song/${MINE_KEY}`,
    );
    expect(squash(row?.querySelector('.song-local')?.textContent)).toBe('Yours');
  });
});

describe('deleting a created song', () => {
  it('asks first, in the page language', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    await click(deleteButton());
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(DELETE_CONFIRM.en);

    confirmSpy.mockClear();
    await done();
    await open(`/hu/song/${MINE_KEY}`);
    await edit();
    await click(deleteButton());
    expect(confirmSpy).toHaveBeenCalledWith(DELETE_CONFIRM.hu);
  });

  it('changes nothing when the question is cancelled', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    await change();
    await click(deleteButton());
    expect(source.deletes).toEqual([]);
    expect(url()).toBe(`/en/song/${MINE_KEY}`);
    expect($('.title-controls > button.done-button')).not.toBeNull();
    expect(statuses()).toEqual(['dirty Unsaved changes']);
    expect(squash($('app-editor-panel')?.textContent)).toContain('Entry 1 / 2');
    expect(storedMine()).toEqual(mine());
  });

  it('removes the song and goes to the list when confirmed', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    confirmSpy.mockReturnValue(true);
    await click(deleteButton());

    expect(source.deletes).toEqual([MINE_KEY]);
    expect(url()).toBe('/en');
    expect(listTitles()).not.toContain('My Song');
    expect(storage.items.has(LOCAL_SONG_PREFIX + MINE_KEY)).toBe(false);
    expect(index()).toEqual([]);
  });

  it('goes to the list in the page language', async () => {
    await open(`/hu/song/${MINE_KEY}`);
    await edit();
    confirmSpy.mockReturnValue(true);
    await click(deleteButton());
    expect(url()).toBe('/hu');
  });

  it('asks only the delete question when there are unsaved changes', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    await change();
    expect(beforeUnloadPrevented()).toBe(true);
    confirmSpy.mockReturnValue(true);
    await click(deleteButton());

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(DELETE_CONFIRM.en);
    expect(confirmSpy).not.toHaveBeenCalledWith(DISCARD);
    expect(url()).toBe('/en');
    expect(beforeUnloadPrevented()).toBe(false);
  });

  it('shows "not found" for the URL of a deleted song, also after a reload', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    confirmSpy.mockReturnValue(true);
    await click(deleteButton());

    for (const reload of [false, true]) {
      if (reload) await start();
      await open(`/en/song/${MINE_KEY}`);
      expect(squash($('.song-not-found p')?.textContent)).toBe('This song could not be found.');
      expect($('.song-not-found a')?.getAttribute('href')).toBe('/en');
    }
  });

  it('disables Save and Delete while the delete is pending', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    await change();
    confirmSpy.mockReturnValue(true);
    source.hold();
    await click(deleteButton());
    expect(url()).toBe(`/en/song/${MINE_KEY}`);
    expect(saveButton()?.disabled).toBe(true);
    expect(deleteButton()?.disabled).toBe(true);
    expect(statuses()).toEqual([]);

    source.release();
    await settle();
    expect(url()).toBe('/en');
    expect(confirmSpy).toHaveBeenCalledTimes(1);
  });

  it('shows an error and stays in the editor when the browser refuses', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    await change();
    storage.failWrites = true;
    confirmSpy.mockReturnValue(true);
    await click(deleteButton());

    expect(url()).toBe(`/en/song/${MINE_KEY}`);
    expect(statuses()).toEqual(['err Couldn’t delete ✗']);
    expect(deleteButton()?.disabled).toBe(false);
    expect($('.title-controls > button.done-button')).not.toBeNull();
    expect(storedMine()).toEqual(mine());

    // The error goes with the next change, and the pill comes back.
    await click(tine('g1'));
    expect(statuses()).toEqual(['dirty Unsaved changes']);
  });

  it('shows the error in Hungarian', async () => {
    await open(`/hu/song/${MINE_KEY}`);
    await edit();
    storage.failWrites = true;
    confirmSpy.mockReturnValue(true);
    await click(deleteButton());
    expect(statuses()).toEqual(['err Nem sikerült törölni ✗']);
  });

  it('never calls reset', async () => {
    await open(`/en/song/${MINE_KEY}`);
    await edit();
    confirmSpy.mockReturnValue(true);
    await click(deleteButton());
    expect(source.resets).toEqual([]);
  });
});
