// Milestone 2, feature 6 "Unsaved changes guard": every way out of the editor with unsaved
// changes asks first (Done, Escape, router navigation, browser back, another song), and a
// reload or closing the tab gets the browser's own warning.
// Spec: docs/milestones/02-editor/06-unsaved-changes-guard.md
import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import type { MockInstance } from 'vitest';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { appConfig } from '../../app.config';
import { KeyValueStorage, LocalEditsSongSource } from '../../music/store/local-edits-song-source';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { TINE_NOTES } from '../../print/layout';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES;
// Fixture two: entry 0 is {c fourth}. Fixture one has 24 entries; its first note is c1.
const KEY_ONE = fixtureOne.key;
const KEY_TWO = fixtureTwo.key;
const SONG_TWO = `/en/song/${KEY_TWO}`;

const DISCARD = {
  en: 'Discard unsaved changes?',
  hu: 'Elveted a nem mentett változásokat?',
};
const RESET_CONFIRM = 'Reset this song to the original? Your changes to it will be lost.';

/** The shipped songs: the score fixtures, filed under `en`. */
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

class MemoryStorage implements KeyValueStorage {
  readonly items = new Map<string, string>();
  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.items.set(key, String(value));
  }
  removeItem(key: string): void {
    this.items.delete(key);
  }
}

/** Local edits over the shipped songs; saves can be held back until released. */
class GatedSource extends LocalEditsSongSource {
  private gate: Promise<void> | null = null;
  private open: (() => void) | null = null;

  hold(): void {
    this.gate = new Promise((resolve) => (this.open = resolve));
  }
  release(): void {
    this.open?.();
    this.gate = null;
  }
  override async save(song: Song): Promise<void> {
    if (this.gate) await this.gate;
    return super.save(song);
  }
}

let harness: RouterTestingHarness;
let router: Router;
let location: Location;
let storage: MemoryStorage;
let source: GatedSource;
let confirmSpy: MockInstance<(message?: string) => boolean>;

beforeEach(async () => {
  storage = new MemoryStorage();
  source = new GatedSource(new ShippedSource(), storage);
  // The app's own router configuration (appConfig), with history kept in memory.
  TestBed.configureTestingModule({
    providers: [
      ...appConfig.providers,
      provideLocationMocks(),
      { provide: SONG_SOURCE, useValue: source },
    ],
  });
  harness = await RouterTestingHarness.create();
  router = TestBed.inject(Router);
  location = TestBed.inject(Location);
  // Starts listening to the browser's back and forward buttons, as the app does at bootstrap.
  router.initialNavigation();
  confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
});

afterEach(() => vi.restoreAllMocks());

async function settle() {
  await harness.fixture.whenStable();
  harness.detectChanges();
}

async function open(url: string) {
  await harness.navigateByUrl(url);
  await settle();
}

/** Starts a router navigation, as a routerLink click does, and waits for its result. */
async function navigate(url: string): Promise<boolean> {
  const result = await router.navigateByUrl(url);
  await settle();
  return result;
}

/** The browser's back button. */
async function back() {
  location.back();
  // The router handles the popstate in a later task.
  await new Promise((resolve) => setTimeout(resolve, 20));
  await settle();
}

const page = () => harness.routeNativeElement as HTMLElement;
const $ = (sel: string) => page()?.querySelector<HTMLElement>(sel) ?? null;
const $$ = (sel: string) => Array.from(page()?.querySelectorAll<HTMLElement>(sel) ?? []);
const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const wrappers = () => $$('.entry-wrapper');

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

async function key(k: string) {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  await settle();
  await settle();
}

const editing = () => !!$('.title-controls > button.done-button');
const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const save = () => click($('app-save-controls > button.save-button'));
const selectEntry = (index: number) => click(wrappers()[index]);
const tine = (note: string) =>
  $$('app-note-editor .editor-tines > button.editor-tine')[TINE_NOTES.indexOf(note)];
const pill = () => $('app-save-controls > span.save-status.save-status--dirty');
const panelOpen = () => !!$('app-editor-panel');

/** What the score draws for entry `i`: the played notes, sorted, or 'rest'. */
function drawn(i: number): string[] {
  const w = wrappers()[i];
  if (w.querySelector('.rest-container')) return ['rest'];
  return Array.from(w.querySelectorAll('.note-image'))
    .map((n) => Array.from(n.classList).filter((c) => c !== 'note-image')[0])
    .sort();
}

/** Edit, select entry 0 and add E: entry 0 becomes the chord C + E (unsaved). */
async function changeFirstEntry() {
  await edit();
  await selectEntry(0);
  await click(tine('e'));
}

/** Fires `beforeunload` on the window, as a reload or closing the tab does. */
function unload(): BeforeUnloadEvent {
  const event = new Event('beforeunload', { cancelable: true }) as BeforeUnloadEvent;
  window.dispatchEvent(event);
  return event;
}

describe('leave guard: Done', () => {
  it('does not ask when there are no changes', async () => {
    await open(SONG_TWO);
    await edit();
    await selectEntry(0);
    await done();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(editing()).toBe(false);
  });

  it.each([
    ['en', DISCARD.en],
    ['hu', DISCARD.hu],
  ] as const)('asks once with unsaved changes (/%s)', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await changeFirstEntry();
    await done();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(text);
  });

  it('keeps the draft, the selection and edit mode when cancelled', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await done();
    expect(editing()).toBe(true);
    expect(drawn(0)).toEqual(['c', 'e']);
    expect(panelOpen()).toBe(true);
    expect(squash($('.editor-panel-header > span')?.textContent)).toBe('Entry 1 / 6');
    expect(pill()).toBeTruthy();
  });

  it('drops the draft without saving when confirmed', async () => {
    confirmSpy.mockReturnValue(true);
    await open(SONG_TWO);
    await changeFirstEntry();
    await done();
    expect(editing()).toBe(false);
    expect(drawn(0)).toEqual(['c']);
    expect(storage.items.size).toBe(0);
  });

  it('does not ask after the changes are saved', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await save();
    await done();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(editing()).toBe(false);
    expect(drawn(0)).toEqual(['c', 'e']);
  });

  it('does not ask when a change was undone', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await click(tine('e'));
    await done();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(editing()).toBe(false);
  });

  it('asks while a save is still pending', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    source.hold();
    $('app-save-controls > button.save-button')?.click();
    harness.detectChanges();
    await done();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(editing()).toBe(true);
    source.release();
    await settle();
  });
});

describe('leave guard: Escape', () => {
  it('closes the panel without asking when an entry is selected', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await key('Escape');
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(panelOpen()).toBe(false);
    expect(editing()).toBe(true);
    expect(router.url).toBe(SONG_TWO);
  });

  it('asks once before leaving for the list, and stays when cancelled', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await key('Escape'); // closes the panel
    await key('Escape'); // leaves
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(DISCARD.en);
    expect(router.url).toBe(SONG_TWO);
    expect(editing()).toBe(true);
    expect(drawn(0)).toEqual(['c', 'e']);
  });

  it('leaves for the list when confirmed', async () => {
    confirmSpy.mockReturnValue(true);
    await open(SONG_TWO);
    await changeFirstEntry();
    await key('Escape');
    await key('Escape');
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(router.url).toBe('/en');
  });

  it('leaves without asking when there are no changes', async () => {
    await open(SONG_TWO);
    await edit();
    await key('Escape');
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(router.url).toBe('/en');
  });
});

describe('leave guard: router navigation (links)', () => {
  it('asks before leaving for the list, and cancelling keeps the page and the draft', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    expect(await navigate('/en')).toBe(false);
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(DISCARD.en);
    expect(router.url).toBe(SONG_TWO);
    expect(location.path()).toBe(SONG_TWO);
    expect(editing()).toBe(true);
    expect(drawn(0)).toEqual(['c', 'e']);
    expect(pill()).toBeTruthy();
  });

  it('leaves when confirmed, and the song opens read-only and unchanged afterwards', async () => {
    confirmSpy.mockReturnValue(true);
    await open(SONG_TWO);
    await changeFirstEntry();
    expect(await navigate('/en')).toBe(true);
    expect(router.url).toBe('/en');
    await open(SONG_TWO);
    expect(editing()).toBe(false);
    expect(drawn(0)).toEqual(['c']);
    expect(storage.items.size).toBe(0);
  });

  it('asks in Hungarian on a Hungarian page', async () => {
    await open(`/hu/song/${KEY_TWO}`);
    await changeFirstEntry();
    await navigate('/hu');
    expect(confirmSpy).toHaveBeenCalledWith(DISCARD.hu);
  });

  it.each([
    ['read-only', false],
    ['edit mode without changes', true],
  ])('does not ask in %s', async (_name, inEditMode) => {
    await open(SONG_TWO);
    if (inEditMode) await edit();
    expect(await navigate('/en')).toBe(true);
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('does not ask after saving', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await save();
    expect(await navigate('/en')).toBe(true);
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('asks before opening another song (the page is reused), and cancelling keeps the draft', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    expect(await navigate(`/en/song/${KEY_ONE}`)).toBe(false);
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(router.url).toBe(SONG_TWO);
    expect(editing()).toBe(true);
    expect(drawn(0)).toEqual(['c', 'e']);
  });

  it('opens the other song read-only when confirmed', async () => {
    confirmSpy.mockReturnValue(true);
    await open(SONG_TWO);
    await changeFirstEntry();
    expect(await navigate(`/en/song/${KEY_ONE}`)).toBe(true);
    expect(squash($('h1')?.firstChild?.textContent)).toBe(fixtureOne.title);
    expect(editing()).toBe(false);
  });

  it('asks before opening another song in the other language', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    expect(await navigate(`/hu/song/${KEY_ONE}`)).toBe(false);
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(router.url).toBe(SONG_TWO);
  });

  it('keeps the draft without asking when only the language changes (same song)', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    expect(await navigate(`/hu/song/${KEY_TWO}`)).toBe(true);
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(router.url).toBe(`/hu/song/${KEY_TWO}`);
    expect(editing()).toBe(true);
    expect(drawn(0)).toEqual(['c', 'e']);
    expect(squash(pill()?.textContent)).toBe('Nem mentett változások');
    expect(squash($('.title-controls > button.done-button')?.textContent)).toBe('Kész');
  });

  it('keeps the draft without asking when only the print size changes', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    expect(await navigate(`${SONG_TWO}?size=a5`)).toBe(true);
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(editing()).toBe(true);
    expect(drawn(0)).toEqual(['c', 'e']);
  });

  it('after keeping the draft across a language change, still asks on Done', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await navigate(`/hu/song/${KEY_TWO}`);
    await done();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(DISCARD.hu);
  });
});

describe('leave guard: browser back', () => {
  beforeEach(async () => {
    await open('/hu');
    await open('/en');
    await open(SONG_TWO);
  });

  it('asks, and cancelling keeps the page, the URL and the draft', async () => {
    await changeFirstEntry();
    await back();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(DISCARD.en);
    expect(router.url).toBe(SONG_TWO);
    expect(location.path()).toBe(SONG_TWO);
    expect(editing()).toBe(true);
    expect(drawn(0)).toEqual(['c', 'e']);
  });

  it('keeps the history in place when cancelled: the next confirmed back goes to the list', async () => {
    await changeFirstEntry();
    await back();
    confirmSpy.mockReturnValue(true);
    await back();
    expect(confirmSpy).toHaveBeenCalledTimes(2);
    expect(router.url).toBe('/en');
    expect(location.path()).toBe('/en');
  });

  it('goes back without asking when there are no changes', async () => {
    await edit();
    await back();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(router.url).toBe('/en');
  });
});

describe('leave guard: Reset to original', () => {
  it('asks only the reset question, not the discard one', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await save();
    await click(tine('g'));
    confirmSpy.mockReturnValue(true);
    await click($('app-save-controls > button.reset-button'));
    await settle();
    expect(confirmSpy.mock.calls).toEqual([[RESET_CONFIRM]]);
    expect(editing()).toBe(false);
    expect(drawn(0)).toEqual(['c']);
  });
});

describe('leave guard: reload and closing the tab', () => {
  it('asks the browser to warn when there are unsaved changes', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    expect(unload().defaultPrevented).toBe(true);
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('does not warn in read-only mode or without changes', async () => {
    await open(SONG_TWO);
    expect(unload().defaultPrevented).toBe(false);
    await edit();
    await selectEntry(0);
    expect(unload().defaultPrevented).toBe(false);
  });

  it('stops warning after a save, an undo, or a confirmed Done', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await save();
    expect(unload().defaultPrevented).toBe(false);

    await click(tine('g'));
    expect(unload().defaultPrevented).toBe(true);
    await click(tine('g'));
    expect(unload().defaultPrevented).toBe(false);

    await click(tine('g'));
    confirmSpy.mockReturnValue(true);
    await done();
    expect(unload().defaultPrevented).toBe(false);
  });

  it('does not warn after leaving the page', async () => {
    confirmSpy.mockReturnValue(true);
    await open(SONG_TWO);
    await changeFirstEntry();
    await navigate('/en');
    expect(unload().defaultPrevented).toBe(false);
  });

  it('keeps warning when leaving is cancelled', async () => {
    await open(SONG_TWO);
    await changeFirstEntry();
    await navigate('/en');
    expect(unload().defaultPrevented).toBe(true);
  });
});
