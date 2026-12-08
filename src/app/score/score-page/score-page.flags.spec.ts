// Milestone 2, feature 8 "Bars, repeats, row breaks and sections": the panel's flags, the score
// redrawing from them, the list of forced row starts and the panel's height.
// Spec: docs/milestones/02-editor/08-bars-repeats-row-breaks-and-sections.md
// Milestone 2, feature 12 "Phrase editor" added "Phrase break before" to the flags row.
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
// Fixture one: 3/4, 24 entries; 3 starts a repeat, 8 ends it, 12 starts section 'B', 15 is a rest,
// 17 is hidden, 19 starts a row at A5. Rows at A4 [3 ×8], at A5 [3 3 3 3 3 3 1 2 3].
const KEY_ONE = encodeURIComponent(fixtureOne.key);
// Fixture two: 4/4, 0 c, 1 e, 2 [g a] (half), 3 d1, 4 e1, 5 c1 (ends a repeat); rows [3, 3].
const KEY_TWO = fixtureTwo.key;

const FLAGS = ['endsBar', 'rowStartA5', 'rowStartA4', 'startsRepeat', 'endsRepeat', 'hidden'];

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
const panel = () => $('app-editor-panel');
const panelPosition = () => squash($('.editor-panel-header > span')?.textContent);
const dirtyPill = () => $('app-save-controls .save-status--dirty');
const rowSizes = () => $$('.row').map((row) => row.querySelectorAll('app-kalimba-entry').length);
const rowStartList = () =>
  $$('.title-container > .forced-row-starts > span').map((s) => squash(s.textContent));

const flags = () => $('app-editor-panel app-entry-flags');
const box = (flag: string) =>
  $(`app-entry-flags input[type="checkbox"][data-flag="${flag}"]`) as HTMLInputElement | null;
const checkedFlags = () => [...FLAGS, 'sectionStart'].filter((flag) => box(flag)?.checked);
const labelInput = () => $('app-entry-flags input.editor-section-label') as HTMLInputElement | null;

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

async function type(input: HTMLInputElement | null, value: string) {
  expect(input).toBeTruthy();
  if (!input) return;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await settle();
}

const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const save = () => click($('app-save-controls > button.save-button'));
const selectEntry = (index: number) => click(wrappers()[index]);
const next = () => click($('.editor-panel-nav > .editor-next-btn'));

describe('flags: the panel rows', () => {
  beforeEach(() => setup());

  it('sits between the note editor and "Delete entry"', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    const frame = $('app-editor-panel > .editor-panel');
    expect(Array.from(frame?.children ?? []).map((c) => c.localName + '.' + c.className)).toEqual([
      'div.editor-panel-header',
      'app-note-editor.',
      'app-entry-flags.',
      'div.editor-delete-row',
    ]);
    expect(Array.from(flags()?.children ?? []).map((c) => c.localName + '.' + c.className)).toEqual(
      [
        'div.editor-row editor-flags',
        'div.editor-row editor-section',
        'div.editor-row editor-lyrics-shift', // feature 11
      ],
    );
  });

  it.each([
    [
      'en',
      'Flags:',
      [
        'Bar end',
        'New row (A5)',
        'New row (A4)',
        'Repeat start',
        'Repeat end',
        'Hidden',
        'Phrase break before', // feature 12
      ],
    ],
    [
      'hu',
      'Jelölők:',
      [
        'Ütem vége',
        'Új sor (A5)',
        'Új sor (A4)',
        'Ismétlés eleje',
        'Ismétlés vége',
        'Rejtett',
        'Frázishatár előtte', // feature 12
      ],
    ],
  ])('labels the flag checkboxes in the old order (/%s)', async (lang, title, labels) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    const row = $('app-entry-flags > .editor-flags');
    const children = Array.from(row?.children ?? []) as HTMLElement[];
    expect(children.map((c) => c.localName + '.' + c.className)).toEqual([
      'span.editor-label',
      ...Array(7).fill('label.editor-flag'),
    ]);
    expect(squash(children[0].textContent)).toBe(title);
    const checkboxes = children.slice(1).map((label) => label.querySelector('input'));
    expect(checkboxes.map((c) => c?.type)).toEqual(Array(7).fill('checkbox'));
    expect(checkboxes.map((c) => c?.dataset['flag'])).toEqual([...FLAGS, 'phraseBreak']);
    expect(children.slice(1).map((label) => squash(label.textContent))).toEqual(labels);
  });

  it.each([
    ['en', 'Section start', 'Section label'],
    ['hu', 'Szakasz eleje', 'Szakasz neve'],
  ])('has a section start checkbox and a label field (/%s)', async (lang, start, label) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    const row = $('app-entry-flags > .editor-section');
    const children = Array.from(row?.children ?? []) as HTMLElement[];
    expect(children.map((c) => c.localName + '.' + c.className)).toEqual([
      'label.editor-flag',
      'input.editor-section-label',
    ]);
    expect(children[0].querySelector('input')?.type).toBe('checkbox');
    expect(children[0].querySelector('input')?.dataset['flag']).toBe('sectionStart');
    expect(squash(children[0].textContent)).toBe(start);
    const input = children[1] as HTMLInputElement;
    expect(input.type).toBe('text');
    expect(input.getAttribute('aria-label')).toBe(label);
    expect(input.placeholder).toBe(label);
  });

  it('shows the selected entry’s flags and follows the selection', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(0);
    expect(checkedFlags()).toEqual([]);
    expect(labelInput()?.value).toBe('');
    expect(labelInput()?.disabled).toBe(true);
    await selectEntry(3);
    expect(checkedFlags()).toEqual(['startsRepeat']);
    await selectEntry(8);
    expect(checkedFlags()).toEqual(['endsRepeat']);
    await selectEntry(12);
    expect(checkedFlags()).toEqual(['sectionStart']);
    expect(labelInput()?.value).toBe('B');
    expect(labelInput()?.disabled).toBe(false);
    await next();
    expect(panelPosition()).toBe('Entry 14 / 24');
    expect(checkedFlags()).toEqual([]);
    expect(labelInput()?.value).toBe('');
    await selectEntry(17);
    expect(checkedFlags()).toEqual(['hidden']);
    await selectEntry(19);
    expect(checkedFlags()).toEqual(['rowStartA5']);
  });

  it('keeps the panel open on the same entry when a flag is clicked', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(1);
    await click(box('hidden'));
    expect(panel()).not.toBeNull();
    expect(panelPosition()).toBe('Entry 2 / 6');
  });
});

describe('flags: the score redraws at once', () => {
  beforeEach(() => setup());

  it('bar end splits the edit-mode row and draws a bar line; unticking undoes it', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    expect(rowSizes()).toEqual([3, 3]);
    expect($$('.bar-divider-container')).toHaveLength(1);
    await selectEntry(0);
    await click(box('endsBar'));
    expect(box('endsBar')?.checked).toBe(true);
    // The explicit bar end restarts the beat count: entries 1-3 fill the next 4/4 bar.
    expect(rowSizes()).toEqual([1, 3, 2]);
    expect($$('.bar-divider-container')).toHaveLength(2);
    expect($$('.bar')[0].querySelector('.bar-divider-container')).not.toBeNull();
    expect(dirtyPill()).not.toBeNull();
    await click(box('endsBar'));
    expect(box('endsBar')?.checked).toBe(false);
    expect(rowSizes()).toEqual([3, 3]);
    expect(dirtyPill()).toBeNull();
  });

  it('repeat start draws the start sign before the entry', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    expect($$('.start-repeat-sign')).toHaveLength(0);
    await selectEntry(1);
    await click(box('startsRepeat'));
    expect($$('.start-repeat-sign')).toHaveLength(1);
    const bar = $$('.bar')[1];
    expect(bar.querySelector('.start-repeat-sign')).not.toBeNull();
  });

  it('repeat end unticked removes the end sign', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    expect($$('.end-repeat-sign')).toHaveLength(1);
    await selectEntry(5);
    expect(box('endsRepeat')?.checked).toBe(true);
    await click(box('endsRepeat'));
    expect($$('.end-repeat-sign')).toHaveLength(0);
  });

  it('hidden hides the entry’s notes', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    expect(wrappers()[0].querySelector('.fixMeHidden')).toBeNull();
    await selectEntry(0);
    await click(box('hidden'));
    expect(wrappers()[0].querySelector('.thumb-columns.fixMeHidden')).not.toBeNull();
    expect(wrappers()[1].querySelector('.fixMeHidden')).toBeNull();
  });

  it('section start enables the label field; unticking clears the label', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    await click(box('sectionStart'));
    expect(labelInput()?.disabled).toBe(false);
    await type(labelInput(), 'Verse');
    expect(dirtyPill()).not.toBeNull();
    await click(box('sectionStart'));
    expect(labelInput()?.disabled).toBe(true);
    expect(labelInput()?.value).toBe('');
    expect(dirtyPill()).toBeNull();
  });
});

describe('flags: the saved document', () => {
  beforeEach(() => setup());

  it('saves set flags and leaves unset ones out', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(1);
    await click(box('endsBar'));
    await click(box('endsBar'));
    await selectEntry(2);
    await click(box('hidden'));
    await click(box('rowStartA4'));
    await click(box('rowStartA5'));
    await selectEntry(5);
    await click(box('endsRepeat'));
    await selectEntry(0);
    await click(box('sectionStart'));
    await type(labelInput(), "A'");
    await save();
    expect(source.saved).toHaveLength(1);
    const entries = source.saved[0].entries;
    expect(entries[0]).toEqual({
      notes: [{ note: 'c', time: 'fourth' }],
      sectionStart: true,
      sectionLabel: "A'",
    });
    expect(Object.keys(entries[1])).toEqual(['notes']);
    expect(entries[2].hidden).toBe(true);
    expect(entries[2].forcedRowStart).toEqual(['a4', 'a5']);
    expect(Object.keys(entries[5])).toEqual(['notes']);
  });

  it('removes the label key when the field is emptied', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(12);
    await type(labelInput(), '');
    await save();
    expect(source.saved[0].entries[12].sectionStart).toBe(true);
    expect('sectionLabel' in source.saved[0].entries[12]).toBe(false);
  });
});

describe('flags: forced row starts', () => {
  beforeEach(() => setup());

  it('lists the entries that start a row, 1-based, in edit mode only', async () => {
    await open(`/en/song/${KEY_ONE}`);
    expect($('.forced-row-starts')).toBeNull();
    await edit();
    expect(rowStartList()).toEqual(['New rows (A5): 20']);
    await selectEntry(4);
    await click(box('rowStartA4'));
    await selectEntry(10);
    await click(box('rowStartA4'));
    expect(rowStartList()).toEqual(['New rows (A4): 5, 11', 'New rows (A5): 20']);
    await selectEntry(19);
    await click(box('rowStartA5'));
    expect(rowStartList()).toEqual(['New rows (A4): 5, 11']);
  });

  it('shows no list when no entry starts a row', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    expect($('.forced-row-starts')).toBeNull();
  });

  it('is the last child of the title block, in Hungarian too', async () => {
    await open(`/hu/song/${KEY_ONE}`);
    await edit();
    const title = $('.title-container');
    expect(title?.lastElementChild?.className).toBe('forced-row-starts');
    expect(rowStartList()).toEqual(['Új sorok (A5): 20']);
  });

  it('keeps one bar per row in edit mode, and changes the rows of its size once saved', async () => {
    await open(`/en/song/${KEY_ONE}`);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    await edit();
    await selectEntry(4);
    await click(box('rowStartA4'));
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    await save();
    expect(source.saved[0].entries[4].forcedRowStart).toEqual(['a4']);
    await done();
    expect($('.done-button')).toBeNull();
    expect(rowSizes()).toEqual([3, 1, 2, 3, 3, 3, 3, 3, 3]);
    await open(`/en/song/${KEY_ONE}?size=a5`);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 1, 2, 3]);
  });
});

describe('flags: the panel fits the screen', () => {
  beforeEach(() => setup());

  it('caps the panel at half the viewport with its own scroll, and pads the score as much', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    const frame = $('app-editor-panel > .editor-panel') as HTMLElement;
    const style = getComputedStyle(frame);
    // jsdom resolves viewport units against innerHeight in computed styles.
    const halfViewport = `${window.innerHeight / 2}px`;
    expect(style.maxHeight).toBe(halfViewport);
    expect(style.overflowY).toBe('auto');
    // Its rows keep their height and the panel scrolls instead.
    for (const child of Array.from(frame.children)) {
      expect(getComputedStyle(child).flexShrink, child.localName).toBe('0');
    }
    const container = $('.song-container--panel-open') as HTMLElement;
    expect(getComputedStyle(container).paddingBottom).toBe(halfViewport);
  });

  it('spaces the flag rows with its own flex gap', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    const style = getComputedStyle(flags() as HTMLElement);
    expect(style.display).toBe('flex');
    expect(style.flexDirection).toBe('column');
    expect(style.gap).toBe('10px');
  });
});
