// Milestone 2, feature 13 "Octave up and down": the Octave buttons in the Details block, the score
// redrawing, the draft, Save, and the buttons hiding when a note would leave the kalimba.
// Spec: docs/milestones/02-editor/13-octave-up-and-down.md
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { TINE_NOTES } from '../../print/layout';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES;
// Fixture one has both c2 and d: it can move neither way.
const KEY_ONE = encodeURIComponent(fixtureOne.key);
// Fixture two (c, e, g+a, d1, e1, c1): up only.
const KEY_TWO = fixtureTwo.key;

/** c1, a rest, a d1+e1 chord, e1: both ways. Lyrics, phrases and flags to check they stay. */
const octaveFixture: Song = {
  title: 'Octave Fixture',
  key: 'octave-fixture',
  time: '4/4',
  isChristmas: false,
  published: true,
  phrases: [2],
  entries: [
    { notes: [{ note: 'c1', time: 'fourth', lyrics: 'one' }] },
    { notes: [{ note: 'rest', time: 'fourthRest' }] },
    {
      notes: [
        { note: 'd1', time: 'fourth', lyrics: 'two' },
        { note: 'e1', time: 'fourth' },
      ],
      startsRepeat: true,
    },
    { notes: [{ note: 'e1', time: 'fourth' }], endsBar: true },
  ],
};
const KEY_OCTAVE = octaveFixture.key;

/** Only rests: neither way. */
const restsFixture: Song = {
  title: 'Rests Fixture',
  key: 'rests-fixture',
  time: '4/4',
  isChristmas: false,
  published: true,
  entries: [
    { notes: [{ note: 'rest', time: 'fourthRest' }] },
    { notes: [{ note: 'rest', time: 'halfRest' }] },
  ],
};
const KEY_RESTS = restsFixture.key;

/** A source whose saves replace the stored song (marked edited) and are recorded. */
class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  saved: Song[] = [];
  songs: StoredSong[] = [...SCORE_FIXTURES, octaveFixture, restsFixture].map((song) => ({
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
    this.songs = this.songs.map((s) =>
      s.song.key === song.key ? { ...s, song: structuredClone(song), edited: true } : s,
    );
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
const shape = (el: Element | null | undefined) =>
  Array.from(el?.children ?? []).map((c) => c.localName + '.' + c.className);
const dirtyPill = () => $('app-save-controls .save-status--dirty');

const details = () => $('.title-container > app-song-details');
const octaveRow = () => $('.title-container > app-song-details > div.song-details-octave');
const octaveButtons = () => $$('.octave-button') as HTMLButtonElement[];
const buttonTexts = () => octaveButtons().map((b) => squash(b.textContent));
const octaveButton = (direction: 'up' | 'down') =>
  $(`app-song-details .song-details-octave > button.octave-button[data-direction="${direction}"]`);
/** The played notes of each entry in the score, sorted by name (a rest gives []). */
const scoreNotes = () =>
  $$('app-kalimba-entry').map((entry) =>
    Array.from(entry.querySelectorAll('.note-image'))
      .map((img) => Array.from(img.classList).find((c) => c !== 'note-image'))
      .sort(),
  );
const lyricsShown = () => $$('app-kalimba-entry .lyric').map((l) => squash(l.textContent));
const panelPosition = () => squash($('.editor-panel-header > span')?.textContent);
/** The tine keyboard's button for `note` (the buttons follow TINE_NOTES). */
const tine = (note: string) => $$('app-note-editor button.editor-tine')[TINE_NOTES.indexOf(note)];
const activeTines = () =>
  $$('app-note-editor button.editor-tine').flatMap((t, i) =>
    t.classList.contains('editor-tine--active') ? [TINE_NOTES[i]] : [],
  );

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const save = () => click($('app-save-controls > button.save-button'));
const toggleDetails = () => click($('.title-controls > button.details-button'));
const selectEntry = (index: number) => click($$('.entry-wrapper')[index]);
async function editWithDetails(url: string) {
  await open(url);
  await edit();
  await toggleDetails();
}
const lastSaved = () => source.saved[source.saved.length - 1];
const savedNotes = () => lastSaved().entries.map((e) => e.notes.map((n) => n.note));

afterEach(() => vi.restoreAllMocks());

describe('octave: where the buttons are', () => {
  beforeEach(() => setup());

  it('shows no octave button on the read-only page, nor in edit mode with Details closed', async () => {
    await open(`/en/song/${KEY_OCTAVE}`);
    expect(octaveButtons()).toEqual([]);
    await edit();
    expect(octaveButtons()).toEqual([]);
    expect(shape($('.title-container > .title-controls'))).toEqual([
      'button.done-button',
      'button.details-button',
      'button.lyrics-button',
      'app-save-controls.',
    ]);
  });

  it('puts an octave row in the Details block, after the checkboxes and before the tags', async () => {
    await editWithDetails(`/en/song/${KEY_OCTAVE}`);
    expect(shape(details())).toEqual([
      'div.song-details-fields',
      'div.song-details-flags',
      'div.song-details-octave',
      'div.song-details-chips',
      'div.song-details-chips',
      'div.song-details-chips',
    ]);
    expect(shape(octaveRow())).toEqual(['button.octave-button', 'button.octave-button']);
    expect(octaveButtons().map((b) => b.type)).toEqual(['button', 'button']);
    expect(octaveButtons().map((b) => b.dataset['direction'])).toEqual(['down', 'up']);
  });

  it.each([
    ['en', ['Octave -', 'Octave +']],
    ['hu', ['Oktáv -', 'Oktáv +']],
  ])('labels the buttons, down first (/%s)', async (lang, texts) => {
    await editWithDetails(`/${lang}/song/${KEY_OCTAVE}`);
    expect(buttonTexts()).toEqual(texts);
  });

  it('closes with Details, and is gone after Done', async () => {
    await editWithDetails(`/en/song/${KEY_OCTAVE}`);
    expect(octaveButtons().length).toBe(2);
    await toggleDetails();
    expect(octaveButtons()).toEqual([]);
    await toggleDetails();
    await done();
    expect(octaveButtons()).toEqual([]);
  });
});

describe('octave: hidden when a note would leave the kalimba', () => {
  beforeEach(() => setup());

  it('shows only Octave + when a note is already in the lowest octave', async () => {
    await editWithDetails(`/en/song/${KEY_TWO}`);
    expect(octaveButton('down')).toBeNull();
    expect(buttonTexts()).toEqual(['Octave +']);
  });

  it('leaves the row out when the song can move neither way', async () => {
    await editWithDetails(`/en/song/${KEY_ONE}`);
    expect(octaveRow()).toBeNull();
    expect(octaveButtons()).toEqual([]);
    expect(shape(details())).toEqual([
      'div.song-details-fields',
      'div.song-details-flags',
      'div.song-details-chips',
      'div.song-details-chips',
      'div.song-details-chips',
    ]);
  });

  it('leaves the row out for a song of rests only', async () => {
    await editWithDetails(`/en/song/${KEY_RESTS}`);
    expect(details()).not.toBeNull();
    expect(octaveRow()).toBeNull();
  });

  it('updates the buttons after each move', async () => {
    await editWithDetails(`/en/song/${KEY_OCTAVE}`);
    await click(octaveButton('up')); // c2, d2+e2, e2: no higher octave
    expect(buttonTexts()).toEqual(['Octave -']);
    await click(octaveButton('down'));
    expect(buttonTexts()).toEqual(['Octave -', 'Octave +']);
    await click(octaveButton('down')); // c, d+e, e: no lower octave
    expect(buttonTexts()).toEqual(['Octave +']);
  });

  it('follows the tine keyboard: a note out of range hides the button at once', async () => {
    await editWithDetails(`/en/song/${KEY_OCTAVE}`);
    await selectEntry(0);
    await click(tine('g1')); // entry 1 becomes c1+g1: there is no g2
    expect(buttonTexts()).toEqual(['Octave -']);
    await click(tine('g1')); // removed again
    expect(buttonTexts()).toEqual(['Octave -', 'Octave +']);
  });
});

describe('octave: moving the notes', () => {
  beforeEach(() => setup());

  it('redraws the score at once, rests and lyrics untouched, and marks the draft dirty', async () => {
    await editWithDetails(`/en/song/${KEY_OCTAVE}`);
    expect(scoreNotes()).toEqual([['c1'], [], ['d1', 'e1'], ['e1']]);
    expect(dirtyPill()).toBeNull();
    await click(octaveButton('up'));
    expect(scoreNotes()).toEqual([['c2'], [], ['d2', 'e2'], ['e2']]);
    expect(lyricsShown()).toEqual(['one', 'two']);
    expect(dirtyPill()).not.toBeNull();
  });

  it('is clean again after up then down', async () => {
    await editWithDetails(`/en/song/${KEY_OCTAVE}`);
    await click(octaveButton('up'));
    await click(octaveButton('down'));
    expect(scoreNotes()).toEqual([['c1'], [], ['d1', 'e1'], ['e1']]);
    expect(dirtyPill()).toBeNull();
  });

  it('saves the moved notes and keeps everything else', async () => {
    await editWithDetails(`/en/song/${KEY_OCTAVE}`);
    await click(octaveButton('down'));
    await save();
    expect(lastSaved()).toEqual({
      ...octaveFixture,
      entries: [
        { notes: [{ note: 'c', time: 'fourth', lyrics: 'one' }] },
        { notes: [{ note: 'rest', time: 'fourthRest' }] },
        {
          notes: [
            { note: 'd', time: 'fourth', lyrics: 'two' },
            { note: 'e', time: 'fourth' },
          ],
          startsRepeat: true,
        },
        { notes: [{ note: 'e', time: 'fourth' }], endsBar: true },
      ],
    });
  });

  it('saves a chord with both notes moved, and survives Done', async () => {
    await editWithDetails(`/en/song/${KEY_TWO}`);
    await click(octaveButton('up'));
    await save();
    expect(savedNotes()).toEqual([['c1'], ['e1'], ['g1', 'a1'], ['d2'], ['e2'], ['c2']]);
    expect(octaveButton('up')).toBeNull(); // g1 has no g2
    await done();
    expect(scoreNotes()).toEqual([['c1'], ['e1'], ['a1', 'g1'], ['d2'], ['e2'], ['c2']]);
  });

  it('keeps the selected entry selected, with the panel showing its moved notes', async () => {
    await editWithDetails(`/en/song/${KEY_OCTAVE}`);
    await selectEntry(2);
    expect(panelPosition()).toBe('Entry 3 / 4');
    expect(activeTines().sort()).toEqual(['d1', 'e1']);
    await click(octaveButton('up'));
    expect(panelPosition()).toBe('Entry 3 / 4');
    expect(activeTines().sort()).toEqual(['d2', 'e2']);
  });
});
