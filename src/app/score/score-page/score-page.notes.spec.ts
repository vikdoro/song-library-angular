// Milestone 2, feature 4 "Note and timing editing": the tine keyboard and time buttons in the
// editor panel, and the score redrawing from the draft.
// Spec: docs/milestones/02-editor/04-note-and-timing-editing.md
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import type { Song } from '../../music/types';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import { TINE_NOTES } from '../../print/layout';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES;
const KEY_ONE = encodeURIComponent(fixtureOne.key); // entry 15 is a quarter rest
// Fixture two: 0 {c fourth}, 1 {e fourth}, 2 [{g half 'chord'}, {a half}], 3 d1, 4 e1, 5 c1.
const KEY_TWO = fixtureTwo.key;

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
const HALF = '\u{1D157}\u{1D165}';

/** A source holding the fixtures that records every write. */
class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  writes: string[] = [];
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
  save(song: Song): Promise<void> {
    this.writes.push(`save ${song.key}`);
    return Promise.reject(new Error('not used'));
  }
  create(song: Song): Promise<StoredSong> {
    this.writes.push(`create ${song.key}`);
    return Promise.reject(new Error('not used'));
  }
  delete(key: string): Promise<void> {
    this.writes.push(`delete ${key}`);
    return Promise.reject(new Error('not used'));
  }
  reset(key: string): Promise<void> {
    this.writes.push(`reset ${key}`);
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
const panelPosition = () => squash($('.editor-panel-header > span')?.textContent);

const tines = () => $$('app-note-editor .editor-tines > button.editor-tine');
const tine = (note: string) => tines()[TINE_NOTES.indexOf(note)];
const timeButtons = () => $$('app-note-editor .editor-time-btns > button.editor-time-btn');
const timeButton = (time: string) => timeButtons()[TIME_VALUES.indexOf(time)];

/** Notes of the active tines, in keyboard order. */
const activeTines = () =>
  tines().flatMap((t, i) => (t.classList.contains('editor-tine--active') ? [TINE_NOTES[i]] : []));
/** Values of the active time buttons. */
const activeTimes = () =>
  timeButtons().flatMap((b, i) => (b.classList.contains('active') ? [TIME_VALUES[i]] : []));

/** What the score draws for entry `i`: played notes (or 'rest') and notation images. */
function drawn(i: number) {
  const w = wrappers()[i];
  const notes = Array.from(w.querySelectorAll('.note-image')).map((n) =>
    Array.from(n.classList)
      .filter((c) => c !== 'note-image')
      .join(' '),
  );
  const images = Array.from(w.querySelectorAll('img.time-notation, img.rest-notation')).map((img) =>
    img.getAttribute('src'),
  );
  return { rest: !!w.querySelector('.rest-container'), notes: notes.sort(), images };
}

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const selectEntry = (index: number) => click(wrappers()[index]);

async function key(name: string, target: EventTarget) {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  await settle();
  return event;
}

describe('notes: the panel', () => {
  beforeEach(() => setup());

  it('shows the note editor after the panel header', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    expect($('app-note-editor')).toBeNull();
    await selectEntry(0);
    const panel = $('app-editor-panel > .editor-panel');
    expect(Array.from(panel?.children ?? []).map((c) => c.localName + '.' + c.className)).toEqual([
      'div.editor-panel-header',
      'app-note-editor.',
      'app-entry-flags.', // feature 8
      'div.editor-delete-row', // feature 7
    ]);
    const editor = $('app-note-editor');
    expect(Array.from(editor?.children ?? []).map((c) => c.className)).toEqual([
      'editor-tines',
      'editor-row',
    ]);
  });

  it('has 17 tines in kalimba order with letter labels, and marks middle C', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    expect(tines()).toHaveLength(17);
    const labels = tines().map((t) =>
      squash(t.querySelector('span.editor-tine-label')?.textContent),
    );
    expect(labels).toEqual([
      'D',
      'B',
      'G',
      'E',
      'C',
      'A',
      'F',
      'D',
      'C',
      'E',
      'G',
      'B',
      'D',
      'F',
      'A',
      'C',
      'E',
    ]);
    expect(tines().map((t) => t.getAttribute('title'))).toEqual(labels);
    expect(tines().every((t) => (t as HTMLButtonElement).type === 'button')).toBe(true);
    expect(
      tines().flatMap((t, i) => (t.classList.contains('editor-tine--middlec') ? [i] : [])),
    ).toEqual([8]);
  });

  it('has the 13 time buttons in order with their symbols', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    expect(timeButtons()).toHaveLength(13);
    expect(timeButtons().every((b) => (b as HTMLButtonElement).type === 'button')).toBe(true);
    const labels = timeButtons().map((b) => squash(b.textContent));
    expect(labels[0]).toBe('\u{1D15D}');
    expect(labels[1]).toBe(HALF);
    expect(labels[3]).toBe('♩');
    expect(labels[12]).toBe('♪r');
  });

  it.each([
    ['en', 'Time:'],
    ['hu', 'Hossz:'],
  ])('labels the time row (/%s)', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    expect(squash($('app-note-editor .editor-row > span.editor-label')?.textContent)).toBe(text);
  });
});

describe('notes: active tines and time', () => {
  beforeEach(() => setup());

  it('marks the note of a single-note entry, coloured, and its time', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    expect(activeTines()).toEqual(['c']);
    expect(tine('c').getAttribute('aria-pressed')).toBe('true');
    expect(tine('e').getAttribute('aria-pressed')).toBe('false');
    expect(tine('c').getAttribute('style') ?? '').toMatch(/209,\s*66,\s*92/);
    expect(tine('e').getAttribute('style') ?? '').not.toMatch(/background/);
    expect(activeTimes()).toEqual(['fourth']);
    expect(timeButton('fourth').getAttribute('aria-pressed')).toBe('true');
    expect(timeButton('half').getAttribute('aria-pressed')).toBe('false');
  });

  it('marks both notes of a chord and the chord time', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    expect(activeTines()).toEqual(['a', 'g']);
    expect(activeTimes()).toEqual(['half']);
  });

  it('marks no tine and the rest time for a rest', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(15);
    expect(activeTines()).toEqual([]);
    expect(activeTimes()).toEqual(['fourthRest']);
  });

  it('follows the selection', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    await click($('.editor-next-btn'));
    expect(activeTines()).toEqual(['e']);
    await selectEntry(3);
    expect(activeTines()).toEqual(['d1']);
  });
});

describe('notes: toggling tines', () => {
  beforeEach(() => setup());

  it('builds a chord, takes it apart to a quarter rest, and redraws at once', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    expect(drawn(0)).toMatchObject({ rest: false, notes: ['c'] });

    await click(tine('e'));
    expect(activeTines()).toEqual(['c', 'e']);
    expect(drawn(0)).toMatchObject({ rest: false, notes: ['c', 'e'] });

    await click(tine('c'));
    expect(activeTines()).toEqual(['e']);
    expect(drawn(0)).toMatchObject({ rest: false, notes: ['e'] });

    await click(tine('e'));
    expect(activeTines()).toEqual([]);
    expect(activeTimes()).toEqual(['fourthRest']);
    expect(drawn(0).rest).toBe(true);
    expect(drawn(0).images).toEqual(['notation/fourth-rest.svg']);
  });

  it('leaves a half rest when the last note of a half-note chord goes', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    await click(tine('g'));
    await click(tine('a'));
    expect(activeTimes()).toEqual(['halfRest']);
    expect(drawn(2)).toEqual({ rest: true, notes: [], images: ['notation/half-rest.svg'] });
  });

  it('turns a rest into a note of the matching length', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(15);
    await click(tine('f1'));
    expect(activeTines()).toEqual(['f1']);
    expect(activeTimes()).toEqual(['fourth']);
    expect(drawn(15)).toMatchObject({ rest: false, notes: ['f1'] });
  });

  it('keeps the selection, the panel and the other entries', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(1);
    const others = () => wrappers().flatMap((w, i) => (i === 1 ? [] : [w.innerHTML]));
    const before = others();
    await click(tine('g'));
    expect(wrappersWith('entry-selected')).toEqual([1]);
    expect(panelPosition()).toBe('Entry 2 / 6');
    expect(others()).toEqual(before);
  });
});

describe('notes: time buttons', () => {
  beforeEach(() => setup());

  it('sets the time of every note of a chord and redraws the notation', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    const before = drawn(2).images;
    expect(before.length).toBeGreaterThan(0);
    expect(before.every((src) => src === 'notation/half.svg')).toBe(true);
    await click(timeButton('eighth'));
    expect(activeTimes()).toEqual(['eighth']);
    const after = drawn(2);
    expect(after.notes).toEqual(['a', 'g']);
    expect(after.images).toHaveLength(before.length);
    expect(after.images.every((src) => src === 'notation/eighth.svg')).toBe(true);
  });

  it('changes a rest to another rest length', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(15);
    await click(timeButton('dottedHalfRest'));
    expect(activeTimes()).toEqual(['dottedHalfRest']);
    expect(drawn(15)).toEqual({ rest: true, notes: [], images: ['notation/dotted-half-rest.svg'] });
  });

  it('uses the new time for a note added afterwards', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    await click(timeButton('dottedFourth'));
    await click(tine('e'));
    expect(activeTimes()).toEqual(['dottedFourth']);
    expect(drawn(0).notes).toEqual(['c', 'e']);
    expect(drawn(0).images.every((src) => src === 'notation/dotted-fourth.svg')).toBe(true);
  });

  it('keeps the selection and the other entries', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(4);
    const others = () => wrappers().flatMap((w, i) => (i === 4 ? [] : [w.innerHTML]));
    const before = others();
    await click(timeButton('half'));
    expect(wrappersWith('entry-selected')).toEqual([4]);
    expect(panelPosition()).toBe('Entry 5 / 6');
    expect(others()).toEqual(before);
  });
});

describe('notes: keys, store and Done', () => {
  beforeEach(() => setup());

  it('still steps with the arrow keys and closes with Escape after a tine click', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    await click(tine('e'));
    const event = await key('ArrowRight', tine('e'));
    expect(event.defaultPrevented).toBe(true);
    expect(panelPosition()).toBe('Entry 2 / 6');
    await key('Escape', timeButton('half'));
    expect($('app-editor-panel')).toBeNull();
  });

  it('writes nothing to the store, and Done then Edit starts from the stored song', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    await click(tine('e'));
    await click(timeButton('half'));
    expect(drawn(0).notes).toEqual(['c', 'e']);
    // Feature 6 asks before dropping unsaved changes; confirm it.
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    await done();
    expect(confirm).toHaveBeenCalledTimes(1);
    confirm.mockRestore();
    expect(drawn(0)).toMatchObject({ rest: false, notes: ['c'], images: ['notation/fourth.svg'] });
    await edit();
    await selectEntry(0);
    expect(activeTines()).toEqual(['c']);
    expect(activeTimes()).toEqual(['fourth']);
    expect(source.writes).toEqual([]);
    expect(source.songs[0].song).toEqual(fixtureOne);
    expect(source.songs[1].song).toEqual(fixtureTwo);
  });
});
