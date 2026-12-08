// Milestone 2, feature 10 "Inline lyrics": the syllable field under the selected entry, the
// trailing-space rule, the double-space shortcut, Enter, Escape and Shift+arrows, and how a
// syllable still being typed meets Save, Done and the unsaved-changes guard.
// Spec: docs/milestones/02-editor/10-inline-lyrics.md
import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { MockInstance } from 'vitest';
import { appConfig } from '../../app.config';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES;
// Fixture one: 24 entries, entries 0–5 carry the lyrics la0–la5, the others none; 15 is a rest.
const KEY_ONE = encodeURIComponent(fixtureOne.key);
// Fixture two: 6 entries; entry 2 is a chord [g a] whose first note has the lyric 'chord'.
const KEY_TWO = fixtureTwo.key;

/** A source holding the fixtures whose saves succeed and are recorded. */
class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  saved: Song[] = [];
  songs: StoredSong[] = SCORE_FIXTURES.map((song) => ({
    song: structuredClone(song),
    lang: 'en',
    source: 'demo',
  }));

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
let router: Router;
let location: Location;
let source: FakeSource;
let confirmSpy: MockInstance<(message?: string) => boolean>;

beforeEach(async () => {
  source = new FakeSource();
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
  router.initialNavigation();
  confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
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
const wrappers = () => $$('.entry-wrapper');
const panel = () => $('app-editor-panel');
const panelPosition = () => squash($('.editor-panel-header > span')?.textContent);
const dirtyPill = () => $('app-save-controls .save-status--dirty');
const fields = () => $$('input.inline-lyrics-input') as HTMLInputElement[];
const field = () => fields()[0] as HTMLInputElement | undefined;
/** The lyric the score draws for entry `index` ('' when none). */
const scoreLyric = (index: number) =>
  squash(wrappers()[index]?.querySelector('app-kalimba-entry .lyric')?.textContent);

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

/** Focuses the field and types `value` into it, as one input event. */
async function type(value: string, input: HTMLInputElement | undefined = field()) {
  expect(input).toBeTruthy();
  if (!input) return;
  input.focus();
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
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

/** The browser's back button. */
async function back() {
  location.back();
  // The router handles the popstate in a later task.
  await new Promise((resolve) => setTimeout(resolve, 20));
  await settle();
}

const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const save = () => click($('app-save-controls > button.save-button'));
const selectEntry = (index: number) => click(wrappers()[index]);
const savedLyrics = (index: number) => source.saved.at(-1)?.entries[index].notes;

describe('lyrics: the field', () => {
  it('is not there in read-only mode, nor in edit mode without a selection', async () => {
    await open(`/en/song/${KEY_ONE}`);
    expect(fields()).toEqual([]);
    expect($('app-inline-lyrics')).toBeNull();
    await edit();
    expect(fields()).toEqual([]);
  });

  it('sits in the selected entry wrapper, after the entry, and shows its syllable', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(2);
    expect(fields().length).toBe(1);
    const host = $('app-inline-lyrics');
    expect(host?.parentElement).toBe(wrappers()[2]);
    expect(host?.previousElementSibling?.localName).toBe('app-kalimba-entry');
    expect(Array.from(host?.children ?? []).map((c) => c.localName)).toEqual(['input']);
    expect(field()?.type).toBe('text');
    expect(field()?.value).toBe('la2');
  });

  it('is empty for an entry without lyrics, and shows a chord’s first lyric', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(7);
    expect(field()?.value).toBe('');
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    expect(field()?.value).toBe('chord');
  });

  it.each([
    ['en', 'Syllable'],
    ['hu', 'Szótag'],
  ])('is labelled in %s', async (lang, label) => {
    await open(`/${lang}/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    expect(field()?.getAttribute('aria-label')).toBe(label);
  });

  it('follows the selection and goes when the panel closes', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(1);
    await key('ArrowRight');
    expect(fields().length).toBe(1);
    expect(field()?.parentElement?.parentElement).toBe(wrappers()[2]);
    expect(field()?.value).toBe('la2');
    await selectEntry(4);
    expect(field()?.parentElement?.parentElement).toBe(wrappers()[4]);
    await click($('.editor-close-btn'));
    expect(fields()).toEqual([]);
  });

  it('works on a rest, as in the old editor', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(15);
    await type('la');
    await save();
    expect(savedLyrics(15)).toEqual([{ note: 'rest', time: 'fourthRest', lyrics: 'la' }]);
  });

  it('is gone after Done', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await done();
    expect(fields()).toEqual([]);
    expect($('app-inline-lyrics')).toBeNull();
  });
});

describe('lyrics: typing', () => {
  it('writes the syllable to every note of the entry as it is typed', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    await type('hó');
    expect(scoreLyric(2)).toBe('hó');
    expect(dirtyPill()).not.toBeNull();
    await save();
    expect(savedLyrics(2)).toEqual([
      { note: 'g', time: 'half', lyrics: 'hó' },
      { note: 'a', time: 'half', lyrics: 'hó' },
    ]);
  });

  it('keeps a trailing space in the field but puts the finalized form in the draft', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far ');
    expect(field()?.value).toBe('far ');
    expect(scoreLyric(0)).toBe('far -');
    await type('far   ');
    expect(field()?.value).toBe('far   ');
    expect(scoreLyric(0)).toBe('far -');
    await type('far t');
    expect(field()?.value).toBe('far t');
    expect(scoreLyric(0)).toBe('far t');
  });

  it('saves "far -" when Save is clicked while "far " is still in the field', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far ');
    // No blur: the button is clicked from script, as a keyboard shortcut or a test would.
    await save();
    expect(savedLyrics(0)).toEqual([{ note: 'c1', time: 'fourth', lyrics: 'far -' }]);
    expect(dirtyPill()).toBeNull();
  });

  it('removes the lyrics for an empty or whitespace-only field', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('   ');
    expect(scoreLyric(0)).toBe('');
    await save();
    expect(savedLyrics(0)).toEqual([{ note: 'c1', time: 'fourth' }]);
    await selectEntry(1);
    await type('');
    await save();
    expect(savedLyrics(1)).toEqual([{ note: 'd1', time: 'fourth' }]);
  });

  it('leaves the draft alone when the text finalizes to the stored syllable', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('la0');
    expect(dirtyPill()).toBeNull();
    await type('far -');
    await save();
    await type('far ');
    expect(dirtyPill()).toBeNull();
    await type('far - ');
    expect(dirtyPill()).toBeNull();
    expect(field()?.value).toBe('far - ');
  });

  it('does not touch a stored trailing space until the user types', async () => {
    source.songs[0].song.entries[6].notes[0].lyrics = 'Bingo, ';
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(6);
    expect(field()?.value).toBe('Bingo, ');
    field()?.focus();
    field()?.blur();
    await settle();
    await selectEntry(7);
    expect(dirtyPill()).toBeNull();
  });

  it('shows the finalized syllable once the field is left', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far ');
    field()?.blur();
    await settle();
    expect(field()?.value).toBe('far -');
    expect(scoreLyric(0)).toBe('far -');
  });

  it('keeps "far -" on the entry when another entry is clicked', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far ');
    await selectEntry(3);
    expect(scoreLyric(0)).toBe('far -');
    expect(field()?.value).toBe('la3');
    await save();
    expect(savedLyrics(0)?.[0].lyrics).toBe('far -');
  });
});

describe('lyrics: the double-space shortcut', () => {
  let now: number;
  beforeEach(() => {
    now = 10_000;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
  });

  async function space(at: number) {
    now = at;
    return key(' ', {}, field() as HTMLInputElement);
  }

  it('turns "far " into "far -" on a second space within 400 ms', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far');
    expect((await space(10_000)).defaultPrevented).toBe(false);
    await type('far '); // the browser inserts the first space
    const second = await space(10_399);
    expect(second.defaultPrevented).toBe(true);
    expect(field()?.value).toBe('far -');
    expect(scoreLyric(0)).toBe('far -');
  });

  it('adds " -" when the field does not end in a space', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far');
    await space(10_000);
    const second = await space(10_100);
    expect(second.defaultPrevented).toBe(true);
    expect(field()?.value).toBe('far -');
    expect(scoreLyric(0)).toBe('far -');
  });

  it('does nothing when the spaces are 400 ms or more apart', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far');
    await space(10_000);
    await type('far ');
    expect((await space(10_400)).defaultPrevented).toBe(false);
    expect(field()?.value).toBe('far ');
  });

  it('starts over after another key, and after a shortcut', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far');
    await space(10_000);
    await key('x', {}, field() as HTMLInputElement);
    expect((await space(10_100)).defaultPrevented).toBe(false);
    expect((await space(10_200)).defaultPrevented).toBe(true);
    expect((await space(10_300)).defaultPrevented).toBe(false);
  });
});

describe('lyrics: keys in the field', () => {
  it('Enter leaves the field and keeps the selection', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far ');
    await key('Enter', {}, field() as HTMLInputElement);
    expect(document.activeElement).not.toBe(field());
    expect(field()?.value).toBe('far -');
    expect(panelPosition()).toBe('Entry 1 / 24');
  });

  it('Escape closes the panel and keeps the finalized syllable', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far ');
    await key('Escape', {}, field() as HTMLInputElement);
    expect(panel()).toBeNull();
    expect(fields()).toEqual([]);
    expect(scoreLyric(0)).toBe('far -');
    expect(location.path()).toBe(`/en/song/${KEY_ONE}`);
  });

  it('plain arrows move the caret, not the selection', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(2);
    field()?.focus();
    const event = await key('ArrowRight', {}, field() as HTMLInputElement);
    expect(event.defaultPrevented).toBe(false);
    expect(panelPosition()).toBe('Entry 3 / 24');
  });

  it('Shift+ArrowRight moves to the next entry and focuses its field', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(2);
    await type('far ');
    const event = await key('ArrowRight', { shiftKey: true }, field() as HTMLInputElement);
    expect(event.defaultPrevented).toBe(true);
    expect(panelPosition()).toBe('Entry 4 / 24');
    expect(scoreLyric(2)).toBe('far -');
    expect(fields().length).toBe(1);
    expect(field()?.parentElement?.parentElement).toBe(wrappers()[3]);
    expect(field()?.value).toBe('la3');
    expect(document.activeElement).toBe(field());
  });

  it('Shift+ArrowLeft moves to the previous entry and focuses its field', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(2);
    await type('far');
    const event = await key('ArrowLeft', { shiftKey: true }, field() as HTMLInputElement);
    expect(event.defaultPrevented).toBe(true);
    expect(panelPosition()).toBe('Entry 2 / 24');
    expect(field()?.value).toBe('la1');
    expect(document.activeElement).toBe(field());
    expect(scoreLyric(2)).toBe('far');
  });

  it('Shift+arrows stop at the first and the last entry, keeping the field', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far ');
    let event = await key('ArrowLeft', { shiftKey: true }, field() as HTMLInputElement);
    expect(event.defaultPrevented).toBe(true);
    expect(panelPosition()).toBe('Entry 1 / 24');
    expect(document.activeElement).toBe(field());
    expect(field()?.value).toBe('far ');
    expect(scoreLyric(0)).toBe('far -');

    await selectEntry(23);
    field()?.focus();
    event = await key('ArrowRight', { shiftKey: true }, field() as HTMLInputElement);
    expect(event.defaultPrevented).toBe(true);
    expect(panelPosition()).toBe('Entry 24 / 24');
    expect(document.activeElement).toBe(field());
  });

  it.each([{ altKey: true }, { ctrlKey: true }, { metaKey: true }])(
    'Shift+arrow with %o is left to the browser',
    async (mods) => {
      await open(`/en/song/${KEY_ONE}`);
      await edit();
      await selectEntry(2);
      field()?.focus();
      const event = await key(
        'ArrowRight',
        { shiftKey: true, ...mods },
        field() as HTMLInputElement,
      );
      expect(event.defaultPrevented).toBe(false);
      expect(panelPosition()).toBe('Entry 3 / 24');
    },
  );
});

describe('lyrics: Enter in the score', () => {
  it('focuses the field of the selected entry', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(4);
    const event = await key('Enter');
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(field());
    expect(field()?.parentElement?.parentElement).toBe(wrappers()[4]);
  });

  it('focuses the field from a focused button too, as in the old editor', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(4);
    const tine = $('app-note-editor button.editor-tine') as HTMLButtonElement;
    tine.focus();
    const event = await key('Enter', {}, tine);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(field());
  });

  it('does nothing without a selection or in read-only mode', async () => {
    await open(`/en/song/${KEY_ONE}`);
    expect((await key('Enter')).defaultPrevented).toBe(false);
    await edit();
    expect((await key('Enter')).defaultPrevented).toBe(false);
    expect(fields()).toEqual([]);
  });

  it('is left alone in other fields and with a modifier', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(4);
    const title = $('input.edit-title-input') as HTMLInputElement;
    title.focus();
    expect((await key('Enter', {}, title)).defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(title);
    title.blur();
    for (const mods of [
      { shiftKey: true },
      { altKey: true },
      { ctrlKey: true },
      { metaKey: true },
    ]) {
      expect((await key('Enter', mods)).defaultPrevented).toBe(false);
      expect(document.activeElement).not.toBe(field());
    }
  });
});

describe('lyrics: leaving with a syllable still in the field', () => {
  it('Done asks when the typed syllable is a change', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far ');
    await done();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(field()?.value).toBe('far ');
  });

  it('Done does not ask when "far " finalizes to the saved "far -"', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far -');
    await save();
    await type('far ');
    await done();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect($('.title-controls > button.edit-button')).not.toBeNull();
  });

  it('browser back with the field focused does not ask when nothing would be lost', async () => {
    await open('/en');
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far -');
    await save();
    await type('far ');
    expect(document.activeElement).toBe(field());
    await back();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(location.path()).toBe('/en');
  });

  it('browser back with the field focused asks when the syllable is unsaved, and cancel keeps it', async () => {
    await open('/en');
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far ');
    await back();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(location.path()).toBe(`/en/song/${KEY_ONE}`);
    expect(field()?.value).toBe('far ');
    expect(scoreLyric(0)).toBe('far -');
  });

  it('the reload warning follows the finalized syllable', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    await type('far -');
    await save();
    await type('far ');
    const clean = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(clean);
    expect(clean.defaultPrevented).toBe(false);
    await type('farm');
    const dirty = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(dirty);
    expect(dirty.defaultPrevented).toBe(true);
  });
});
