// Milestone 2, feature 3 "Edit mode and entry selection": Edit and Done on the score page,
// selecting entries, the editor panel and its keys.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import type { Song } from '../../music/types';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES;
const KEY_ONE = encodeURIComponent(fixtureOne.key); // 24 entries, 3/4, one bar per row
const KEY_TWO = fixtureTwo.key; // 6 entries, rows [3, 3]

/** A source holding the fixtures that records every call. */
class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  getCalls: string[] = [];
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
    this.getCalls.push(key);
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
let router: Router;

async function setup() {
  source = new FakeSource();
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: source }],
  });
  harness = await RouterTestingHarness.create();
  router = TestBed.inject(Router);
  // jsdom has no layout; focusing the syllable field scrolls by measuring (feature 11).
  vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
}

afterEach(() => vi.restoreAllMocks());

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
const rowSizes = () => $$('.row').map((r) => r.querySelectorAll('.entry-wrapper').length);
const wrappers = () => $$('.entry-wrapper');
/** Indices of the entry wrappers that have `cls`. */
const wrappersWith = (cls: string) =>
  wrappers().flatMap((w, i) => (w.classList.contains(cls) ? [i] : []));
const panel = () => $('app-editor-panel');
const panelPosition = () => squash($('.editor-panel-header > span')?.textContent);

async function click(el: HTMLElement | null | undefined) {
  expect(el).toBeTruthy();
  el?.click();
  await settle();
}

const edit = () => click($('.title-controls > button.edit-button'));
const done = () => click($('.title-controls > button.done-button'));
const selectEntry = (index: number) => click(wrappers()[index]);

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

/** Element tree as tag, sorted classes and own text, ignoring comments and attributes. */
function shape(node: Element, depth = 0): string {
  const classes = Array.from(node.classList).sort().join('.');
  const text = Array.from(node.childNodes)
    .filter((c) => c.nodeType === Node.TEXT_NODE)
    .map((c) => squash(c.textContent))
    .join('');
  const own = `${'  '.repeat(depth)}${node.localName}${classes ? '.' + classes : ''} ${text}\n`;
  return (
    own +
    Array.from(node.children)
      .map((c) => shape(c, depth + 1))
      .join('')
  );
}

describe('editing: the Edit button', () => {
  beforeEach(() => setup());

  it.each([
    ['en', 'Edit'],
    ['hu', 'Szerkesztés'],
  ])('shows the Edit button in the read-only score (/%s)', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    const button = $('.title-controls > button.edit-button') as HTMLButtonElement;
    expect(button).not.toBeNull();
    expect(button.type).toBe('button');
    expect(squash(button.textContent)).toBe(text);
    expect($('.done-button')).toBeNull();
  });

  it('does nothing on entry clicks and arrow keys in the read-only score', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await selectEntry(2);
    expect(wrappersWith('entry-selected')).toEqual([]);
    expect(wrappersWith('entry-editable')).toEqual([]);
    expect(panel()).toBeNull();
    const event = await key('ArrowRight');
    expect(event.defaultPrevented).toBe(false);
    expect(panel()).toBeNull();
    expect(router.url).toBe(`/en/song/${KEY_TWO}`);
  });
});

describe('editing: edit mode', () => {
  beforeEach(() => setup());

  it.each([
    ['en', 'Done'],
    ['hu', 'Kész'],
  ])('switches the header to edit mode with a Done button (/%s)', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    expect($('.title-container')?.classList.contains('title-container--editing')).toBe(true);
    const controls = $('.title-container > .title-controls');
    expect(
      Array.from(controls?.children ?? []).map((c) => c.localName + '.' + c.className),
    ).toEqual([
      'button.done-button',
      'button.details-button', // feature 9
      'button.lyrics-button', // feature 11
      'app-save-controls.', // feature 5
    ]);
    expect((controls?.children[0] as HTMLButtonElement).type).toBe('button');
    expect(squash(controls?.children[0].textContent)).toBe(text);
  });

  it('makes every entry editable, with nothing selected and no panel', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    expect(wrappersWith('entry-editable')).toEqual([0, 1, 2, 3, 4, 5]);
    expect(wrappersWith('entry-selected')).toEqual([]);
    expect(panel()).toBeNull();
    const container = $('.song-container');
    expect(container?.classList.contains('song-container--editing')).toBe(true);
    expect(container?.classList.contains('song-container--panel-open')).toBe(false);
  });

  it('lays out one bar per row (fixture one at A5 ignores its forced row start)', async () => {
    await open(`/en/song/${KEY_ONE}?size=a5`);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 1, 2, 3]);
    await edit();
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    expect($$('app-kalimba-entry').length).toBe(24);
    // Everything else is drawn as before: time, repeats, bar lines, first-page rows.
    expect($$('.time').length).toBe(1);
    expect($$('.start-repeat-sign').length).toBe(1);
    expect($$('.end-repeat-sign').length).toBe(1);
    expect($$('.second-bar-divider').length).toBe(1);
    expect($$('.first-page-row').length).toBe(5);
    expect($$('.first-page-break').length).toBe(1);
  });

  it('neither reads the store again nor writes to it', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(1);
    await key('ArrowRight');
    await done();
    expect(source.getCalls).toEqual([KEY_TWO]);
    expect(source.writes).toEqual([]);
  });
});

describe('editing: selecting entries and the panel', () => {
  beforeEach(() => setup());

  it('selects the clicked entry and opens the panel with its position', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    expect(wrappersWith('entry-selected')).toEqual([2]);
    expect(panelPosition()).toBe('Entry 3 / 6');
    expect($('.song-container')?.classList.contains('song-container--panel-open')).toBe(true);
    await selectEntry(4);
    expect(wrappersWith('entry-selected')).toEqual([4]);
    expect(panelPosition()).toBe('Entry 5 / 6');
    await selectEntry(4);
    expect(wrappersWith('entry-selected')).toEqual([4]);
  });

  it('selects by position across rows (fixture one, entry 13 in the fifth row)', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await click($$('.row')[4].querySelectorAll<HTMLElement>('.entry-wrapper')[0]);
    expect(wrappersWith('entry-selected')).toEqual([12]);
    expect(panelPosition()).toBe('Entry 13 / 24');
  });

  it('puts the panel last in the menu container, with the old structure', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    const menu = $('.menu-container') as HTMLElement;
    expect(menu.lastElementChild?.localName).toBe('app-editor-panel');
    const inner = panel()?.querySelector('.editor-panel') as HTMLElement;
    expect(inner).not.toBeNull();
    const header = inner.querySelector('.editor-panel-header') as HTMLElement;
    expect(Array.from(header.children).map((c) => c.localName + '.' + c.className)).toEqual([
      'span.',
      'div.editor-panel-nav',
      'button.editor-close-btn',
    ]);
    const nav = Array.from(
      header.querySelectorAll<HTMLButtonElement>('.editor-panel-nav > button'),
    );
    expect(nav.map((b) => b.className)).toEqual(['editor-prev-btn', 'editor-next-btn']);
    expect(
      [...nav, header.querySelector('.editor-close-btn') as HTMLButtonElement].map((b) => b.type),
    ).toEqual(['button', 'button', 'button']);
  });

  it.each([
    ['en', ['Entry 1 / 6', '← prev', 'next →', '× Close']],
    ['hu', ['Elem 1 / 6', '← előző', 'következő →', '× Bezárás']],
  ])('labels the panel in the page language (/%s)', async (lang, texts) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    await selectEntry(0);
    expect([
      panelPosition(),
      squash($('.editor-prev-btn')?.textContent),
      squash($('.editor-next-btn')?.textContent),
      squash($('.editor-close-btn')?.textContent),
    ]).toEqual(texts);
  });

  // Feature 7 made "next →" on the last entry append one (score-page.entries.spec.ts).
  it('steps with prev and next, prev stopping at the first entry', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(1);
    await click($('.editor-prev-btn'));
    expect(panelPosition()).toBe('Entry 1 / 6');
    await click($('.editor-prev-btn'));
    expect(panelPosition()).toBe('Entry 1 / 6');
    expect(wrappersWith('entry-selected')).toEqual([0]);
    await selectEntry(4);
    await click($('.editor-next-btn'));
    expect(panelPosition()).toBe('Entry 6 / 6');
    expect(wrappersWith('entry-selected')).toEqual([5]);
    expect(wrappers().length).toBe(6);
  });

  it('closes the panel with Close and stays in edit mode', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(3);
    await click($('.editor-close-btn'));
    expect(panel()).toBeNull();
    expect(wrappersWith('entry-selected')).toEqual([]);
    expect(wrappersWith('entry-editable')).toEqual([0, 1, 2, 3, 4, 5]);
    expect($('.song-container')?.classList.contains('song-container--panel-open')).toBe(false);
    expect($('.done-button')).not.toBeNull();
  });
});

describe('editing: keys', () => {
  beforeEach(() => setup());

  it('steps with the arrow keys, stopping at both ends, and prevents the default', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(1);
    let event = await key('ArrowLeft');
    expect(event.defaultPrevented).toBe(true);
    expect(panelPosition()).toBe('Entry 1 / 6');
    await key('ArrowLeft');
    expect(panelPosition()).toBe('Entry 1 / 6');
    event = await key('ArrowRight');
    expect(event.defaultPrevented).toBe(true);
    expect(panelPosition()).toBe('Entry 2 / 6');
    await selectEntry(5);
    await key('ArrowRight');
    expect(panelPosition()).toBe('Entry 6 / 6');
    expect(wrappers().length).toBe(6);
  });

  it('ignores the arrow keys in edit mode with nothing selected', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    const event = await key('ArrowRight');
    expect(event.defaultPrevented).toBe(false);
    expect(panel()).toBeNull();
  });

  // Shift+arrows shift the lyrics instead (feature 11, score-page.apply-lyrics.spec.ts).
  it.each([{ altKey: true }, { ctrlKey: true }, { metaKey: true }])(
    'ignores the arrow keys with a modifier (%o)',
    async (modifier) => {
      await open(`/en/song/${KEY_TWO}`);
      await edit();
      await selectEntry(2);
      const right = await key('ArrowRight', modifier);
      const left = await key('ArrowLeft', modifier);
      expect(right.defaultPrevented).toBe(false);
      expect(left.defaultPrevented).toBe(false);
      expect(panelPosition()).toBe('Entry 3 / 6');
    },
  );

  it.each(['input', 'textarea', 'select'])('ignores the arrow keys typed in a %s', async (tag) => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    const field = document.createElement(tag);
    document.body.appendChild(field);
    try {
      const event = await key('ArrowRight', {}, field);
      expect(event.defaultPrevented).toBe(false);
      expect(panelPosition()).toBe('Entry 3 / 6');
    } finally {
      field.remove();
    }
  });

  it('closes the panel with Escape and stays on the page in edit mode', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    await key('Escape');
    expect(router.url).toBe(`/en/song/${KEY_TWO}`);
    expect(panel()).toBeNull();
    expect(wrappersWith('entry-selected')).toEqual([]);
    expect($('.done-button')).not.toBeNull();
  });

  it('closes the panel with Escape pressed in a field too, as in the old app', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    const field = document.createElement('input');
    document.body.appendChild(field);
    try {
      await key('Escape', {}, field);
      expect(panel()).toBeNull();
      expect(router.url).toBe(`/en/song/${KEY_TWO}`);
    } finally {
      field.remove();
    }
  });

  it.each(['en', 'hu'])(
    'goes back to the list on Escape in edit mode with nothing selected (/%s)',
    async (lang) => {
      await open(`/${lang}/song/${KEY_TWO}`);
      await edit();
      await selectEntry(2);
      await key('Escape');
      await key('Escape');
      expect(router.url).toBe(`/${lang}`);
    },
  );

  it('ignores Enter and Space in edit mode', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(2);
    await key('Enter');
    await key(' ');
    expect(panelPosition()).toBe('Entry 3 / 6');
    expect(router.url).toBe(`/en/song/${KEY_TWO}`);
  });
});

describe('editing: Done and leaving edit mode', () => {
  beforeEach(() => setup());

  it('shows the read-only score again on Done, exactly as before Edit', async () => {
    await open(`/en/song/${KEY_ONE}?size=a5`);
    const before = shape(page());
    await edit();
    await selectEntry(7);
    expect(panel()).not.toBeNull();
    await done();
    expect(shape(page())).toBe(before);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 1, 2, 3]);
    expect(panel()).toBeNull();
    expect($('.edit-button')).not.toBeNull();
    expect($('.done-button')).toBeNull();
    expect($('.title-container--editing')).toBeNull();
    expect($('.song-container--editing')).toBeNull();
    expect(wrappersWith('entry-editable')).toEqual([]);
    expect(wrappersWith('entry-selected')).toEqual([]);
    expect($$('[style]')).toEqual([]);
  });

  it('starts again with nothing selected after Done and Edit', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(3);
    await done();
    await edit();
    expect(panel()).toBeNull();
    expect(wrappersWith('entry-selected')).toEqual([]);
  });

  it('keeps edit mode and the selection when the size changes', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(10);
    expect($$('.first-page-row').length).toBe(7);
    await open(`/en/song/${KEY_ONE}?size=a5`);
    expect($('.done-button')).not.toBeNull();
    expect(panelPosition()).toBe('Entry 11 / 24');
    expect(wrappersWith('entry-selected')).toEqual([10]);
    expect($$('.first-page-row').length).toBe(5);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
  });

  it('leaves edit mode when another song is opened', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await selectEntry(10);
    await open(`/en/song/${KEY_TWO}`);
    expect(squash($('h1')?.textContent)).toBe('Second Fixture');
    expect($('.edit-button')).not.toBeNull();
    expect($('.done-button')).toBeNull();
    expect(panel()).toBeNull();
    expect(wrappersWith('entry-editable')).toEqual([]);
    expect(rowSizes()).toEqual([3, 3]);
  });

  it('opens read-only again after leaving the page in edit mode', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(1);
    await open('/en');
    await open(`/en/song/${KEY_TWO}`);
    expect($('.edit-button')).not.toBeNull();
    expect(panel()).toBeNull();
    expect(wrappersWith('entry-editable')).toEqual([]);
  });

  it('stops listening for arrow keys after leaving the page', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await selectEntry(1);
    await open('/en');
    const event = await key('ArrowRight');
    expect(event.defaultPrevented).toBe(false);
    expect(router.url).toBe('/en');
  });
});
