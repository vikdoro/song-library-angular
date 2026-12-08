// Milestone 2, feature 7 "Insert and delete entries": the "+" and "×" controls on the score,
// the panel's "Delete entry" and "next →" on the last entry.
// Spec: docs/milestones/02-editor/07-insert-and-delete-entries.md
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [, fixtureTwo] = SCORE_FIXTURES;
// Fixture two: 0 c, 1 e, 2 [g a] (half), 3 d1, 4 e1, 5 c1 (ends a repeat); rows [3, 3] in edit mode.
const KEY_TWO = fixtureTwo.key;
/** Fixture two with phrases [0 1 2] [3 4 5]. */
const PHRASED_KEY = 'phrased';
/** A song of one entry. */
const ONE_KEY = 'one-entry';

const extraSongs = (): Song[] => [
  { ...structuredClone(fixtureTwo), key: PHRASED_KEY, title: 'Phrased', phrases: [2, 5] },
  { ...structuredClone(fixtureTwo), key: ONE_KEY, title: 'One', entries: [fixtureTwo.entries[0]] },
];

/** A source holding the fixtures whose saves succeed and are recorded. */
class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  saved: Song[] = [];
  songs: StoredSong[] = [...SCORE_FIXTURES, ...extraSongs()].map((song) => ({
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
let source: FakeSource;

async function setup() {
  source = new FakeSource();
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: source }],
  });
  harness = await RouterTestingHarness.create();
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
const wrappersWith = (cls: string) =>
  wrappers().flatMap((w, i) => (w.classList.contains(cls) ? [i] : []));
const panel = () => $('app-editor-panel');
const panelPosition = () => squash($('.editor-panel-header > span')?.textContent);
const inserts = () => $$('.insert-btn-wrap');
const deletes = () => $$('.entry-delete-btn');
const panelDelete = () => $('app-editor-panel .editor-delete-btn') as HTMLButtonElement | null;
const dirtyPill = () => $('app-save-controls .save-status--dirty');

/** The notes of each entry wrapper as drawn, sorted and joined by "+" (the chord: "a+g"). */
const drawnNotes = () =>
  wrappers().map((w) =>
    w.querySelector('.rest-container')
      ? 'rest'
      : Array.from(w.querySelectorAll('.note-image'))
          .map((n) => Array.from(n.classList).find((c) => c !== 'note-image'))
          .sort()
          .join('+'),
  );

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

const edit = () => click($('.title-controls > button.edit-button'));
const save = () => click($('app-save-controls > button.save-button'));
const selectEntry = (index: number) => click(wrappers()[index]);

async function key(name: string) {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true });
  document.dispatchEvent(event);
  await settle();
  return event;
}

describe('entries: the controls', () => {
  beforeEach(() => setup());

  it('shows no "+" or "×" in the read-only score', async () => {
    await open(`/en/song/${KEY_TWO}`);
    expect(inserts()).toEqual([]);
    expect(deletes()).toEqual([]);
  });

  it('puts a "+" first in every entry’s bar and one more last in the last row', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    expect(inserts()).toHaveLength(7);
    const bars = $$('.bar');
    expect(bars).toHaveLength(6);
    expect(bars.map((bar) => bar.firstElementChild?.className)).toEqual(
      Array(6).fill('insert-btn-wrap'),
    );
    const rows = $$('.row');
    expect(rows.map((row) => row.lastElementChild?.className)).toEqual(['bar', 'insert-btn-wrap']);
    expect(inserts().every((b) => b instanceof HTMLButtonElement && b.type === 'button')).toBe(
      true,
    );
    expect(inserts().map((b) => squash(b.textContent))).toEqual(Array(7).fill('+'));
  });

  it('puts a "×" first in every entry wrapper', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    expect(deletes()).toHaveLength(6);
    expect(wrappers().map((w) => w.firstElementChild?.className)).toEqual(
      Array(6).fill('entry-delete-btn'),
    );
    expect(deletes().every((b) => b instanceof HTMLButtonElement && b.type === 'button')).toBe(
      true,
    );
    expect(deletes().map((b) => squash(b.textContent))).toEqual(Array(6).fill('×'));
  });

  it.each([
    ['en', 'Insert entry', 'Delete entry'],
    ['hu', 'Elem beszúrása', 'Elem törlése'],
  ])('names the "+" and "×" in the page language (/%s)', async (lang, insert, remove) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    for (const b of inserts()) {
      expect(b.getAttribute('title')).toBe(insert);
      expect(b.getAttribute('aria-label')).toBe(insert);
    }
    for (const b of deletes()) {
      expect(b.getAttribute('title')).toBe(remove);
      expect(b.getAttribute('aria-label')).toBe(remove);
    }
  });

  it('removes the controls again on Done', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await click($('.title-controls > button.done-button'));
    expect(inserts()).toEqual([]);
    expect(deletes()).toEqual([]);
  });

  it('shows no "×" on a song of one entry', async () => {
    await open(`/en/song/${ONE_KEY}`);
    await edit();
    expect(wrappers()).toHaveLength(1);
    expect(deletes()).toEqual([]);
    expect(inserts()).toHaveLength(2);
  });
});

describe('entries: inserting', () => {
  beforeEach(() => setup());

  it('inserts a quarter rest at a "+", selects it and opens the panel', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await click(inserts()[2]);
    expect(drawnNotes()).toEqual(['c', 'e', 'rest', 'a+g', 'd1', 'e1', 'c1']);
    expect(wrappersWith('entry-selected')).toEqual([2]);
    expect(panel()).not.toBeNull();
    expect(panelPosition()).toBe('Entry 3 / 7');
    expect(dirtyPill()).not.toBeNull();
  });

  it('inserts before the first entry', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await click(inserts()[0]);
    expect(drawnNotes()).toEqual(['rest', 'c', 'e', 'a+g', 'd1', 'e1', 'c1']);
    expect(panelPosition()).toBe('Entry 1 / 7');
  });

  it('appends at the last "+"', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await click(inserts()[6]);
    expect(drawnNotes()).toEqual(['c', 'e', 'a+g', 'd1', 'e1', 'c1', 'rest']);
    expect(wrappersWith('entry-selected')).toEqual([6]);
    expect(panelPosition()).toBe('Entry 7 / 7');
    expect(inserts()).toHaveLength(8);
  });

  it('moves the selection to the new entry', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(4);
    await click(inserts()[1]);
    expect(wrappersWith('entry-selected')).toEqual([1]);
    expect(panelPosition()).toBe('Entry 2 / 7');
  });

  it('appends a quarter rest on "next →" at the last entry and selects it', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(5);
    await click($('.editor-next-btn'));
    expect(drawnNotes()).toEqual(['c', 'e', 'a+g', 'd1', 'e1', 'c1', 'rest']);
    expect(panelPosition()).toBe('Entry 7 / 7');
    expect(wrappersWith('entry-selected')).toEqual([6]);
    expect(dirtyPill()).not.toBeNull();
    await click($('.editor-next-btn'));
    expect(panelPosition()).toBe('Entry 8 / 8');
  });

  it('only steps on "next →" before the last entry', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(4);
    await click($('.editor-next-btn'));
    expect(panelPosition()).toBe('Entry 6 / 6');
    expect(dirtyPill()).toBeNull();
  });

  it('never appends on ArrowRight at the last entry', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(5);
    await key('ArrowRight');
    expect(panelPosition()).toBe('Entry 6 / 6');
    expect(wrappers()).toHaveLength(6);
  });
});

describe('entries: deleting with "×"', () => {
  beforeEach(() => setup());

  it('deletes the entry without selecting anything', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await click(deletes()[2]);
    expect(drawnNotes()).toEqual(['c', 'e', 'd1', 'e1', 'c1']);
    expect(wrappersWith('entry-selected')).toEqual([]);
    expect(panel()).toBeNull();
    expect(dirtyPill()).not.toBeNull();
  });

  it('keeps the selected entry selected when an earlier one goes', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(4); // e1
    await click(deletes()[1]);
    expect(drawnNotes()).toEqual(['c', 'a+g', 'd1', 'e1', 'c1']);
    expect(wrappersWith('entry-selected')).toEqual([3]);
    expect(panelPosition()).toBe('Entry 4 / 5');
  });

  it('selects the next entry when the selected one goes, and the new last at the end', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    await click(deletes()[2]);
    expect(panelPosition()).toBe('Entry 3 / 5');
    expect(drawnNotes()[2]).toBe('d1');
    await selectEntry(4);
    await click(deletes()[4]);
    expect(panelPosition()).toBe('Entry 4 / 4');
    expect(wrappersWith('entry-selected')).toEqual([3]);
  });

  it('can delete down to one entry, and then the "×" is gone', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    for (let i = 0; i < 5; i++) await click(deletes()[0]);
    expect(drawnNotes()).toEqual(['c1']);
    expect(deletes()).toEqual([]);
  });
});

describe('entries: the panel’s "Delete entry"', () => {
  beforeEach(() => setup());

  it('is the last row of the panel', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    const frame = $('app-editor-panel > .editor-panel');
    const last = frame?.lastElementChild as HTMLElement;
    expect(last.className).toBe('editor-delete-row');
    expect(Array.from(last.children).map((c) => c.localName + '.' + c.className)).toEqual([
      'button.editor-delete-btn',
    ]);
    expect(panelDelete()?.type).toBe('button');
  });

  it.each([
    ['en', 'Delete entry'],
    ['hu', 'Elem törlése'],
  ])('reads "%s"', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    expect(squash(panelDelete()?.textContent)).toBe(text);
  });

  it('deletes the selected entry and closes the panel, staying in edit mode', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(3);
    await click(panelDelete());
    expect(drawnNotes()).toEqual(['c', 'e', 'a+g', 'e1', 'c1']);
    expect(panel()).toBeNull();
    expect(wrappersWith('entry-selected')).toEqual([]);
    expect($('.done-button')).not.toBeNull();
    expect(dirtyPill()).not.toBeNull();
  });

  it('is disabled on a song of one entry and deletes nothing', async () => {
    await open(`/en/song/${ONE_KEY}`);
    await edit();
    await selectEntry(0);
    expect(panelDelete()?.disabled).toBe(true);
    panelDelete()?.click();
    await settle();
    expect(wrappers()).toHaveLength(1);
    expect(dirtyPill()).toBeNull();
  });
});

describe('entries: phrases stay with their entries', () => {
  beforeEach(() => setup());

  it('saves phrase ends moved by an insert and a delete', async () => {
    await open(`/en/song/${PHRASED_KEY}`);
    await edit();
    await click(inserts()[1]); // [0 r 1 2] [3 4 5] → ends 3, 6
    await click(deletes()[5]); // removes e1: [0 r 1 2] [3 5] → ends 3, 5
    await save();
    expect(source.saved).toHaveLength(1);
    expect(source.saved[0].entries.map((e) => e.notes[0].note)).toEqual([
      'c',
      'rest',
      'e',
      'g',
      'd1',
      'c1',
    ]);
    expect(source.saved[0].phrases).toEqual([3, 5]);
  });
});
