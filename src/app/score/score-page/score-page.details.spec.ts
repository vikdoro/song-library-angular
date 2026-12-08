// Milestone 2, feature 9 "Song details": the Details block of the editor header, its fields, the
// score redrawing from them, saving them, and the song list following Published.
// Spec: docs/milestones/02-editor/09-song-details.md
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import type { Song } from '../../music/types';
import { computeRows } from '../../print/layout';
import { SCORE_FIXTURES } from './score-page.fixtures';

const [fixtureOne, fixtureTwo] = SCORE_FIXTURES;
// Fixture one: 3/4, row length 3, published, 24 entries. Rows at A4: [3 ×8], in edit mode too.
const KEY_ONE = encodeURIComponent(fixtureOne.key);
// Fixture two: 4/4, a draft, 6 entries; rows [3, 3] (edit mode and read-only).
const KEY_TWO = fixtureTwo.key;

/** Fixture two with every detail set, some of them in forms the chip lists do not know. */
const detailsFixture: Song = {
  ...structuredClone(fixtureTwo),
  title: 'Details Fixture',
  key: 'details-fixture',
  published: true,
  bpm: 80,
  breakAfterBar: true,
  parked: false,
  tags: ['Folk', 'easy', 'My tag'],
  origin: 'Japanese',
  locale: 'hu',
};
const KEY_DETAILS = detailsFixture.key;

const TAGS = [
  'Easy',
  'Intermediate',
  'Advanced',
  'Christmas',
  'Lullaby',
  'Folk',
  'Classical',
  'Traditional',
  'Children',
];
const ORIGINS = [
  'American',
  'Austrian',
  'English',
  'French',
  'German',
  'Hungarian',
  'International',
  'Irish',
  'Scottish',
  'Welsh',
];

/** A source whose saves replace the stored song (marked edited) and are recorded. */
class FakeSource implements SongSource {
  readonly id = 'demo' as const;
  saved: Song[] = [];
  songs: StoredSong[] = [...SCORE_FIXTURES, detailsFixture].map((song) => ({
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
const rowSizes = () => $$('.row').map((row) => row.querySelectorAll('app-kalimba-entry').length);
const sizesOf = (song: Song, editing: boolean) =>
  computeRows(song, { size: 'a4', editing }).rows.map((row) => row.length);
const dirtyPill = () => $('app-save-controls .save-status--dirty');

const details = () => $('.title-container > app-song-details');
const detailsButton = () =>
  $('.title-controls > button.details-button') as HTMLButtonElement | null;
const titleInput = () => $('.title-container > h1 > input.edit-title-input') as HTMLInputElement;
const field = (name: 'time' | 'row-length' | 'bpm') =>
  $(`app-song-details input.song-details-${name}`) as HTMLInputElement;
const box = (name: string) =>
  $(`app-song-details input[type="checkbox"][data-field="${name}"]`) as HTMLInputElement;
const chips = (group: string) =>
  $$(`app-song-details .song-details-chips[data-group="${group}"] > button.tag-chip`);
const chip = (group: string, text: string) =>
  chips(group).find((c) => squash(c.textContent) === text) ?? null;
const activeChips = (group: string) =>
  chips(group)
    .filter((c) => c.classList.contains('tag-chip--active'))
    .map((c) => squash(c.textContent));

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
const toggleDetails = () => click(detailsButton());
async function editWithDetails(url: string) {
  await open(url);
  await edit();
  await toggleDetails();
}
const lastSaved = () => source.saved[source.saved.length - 1];

afterEach(() => vi.restoreAllMocks());

describe('details: the header', () => {
  beforeEach(() => setup());

  it.each([
    ['en', 'Details'],
    ['hu', 'Adatok'],
  ])('adds a closed Details button after Done (/%s)', async (lang, text) => {
    await open(`/${lang}/song/${KEY_TWO}`);
    await edit();
    expect(shape($('.title-container > .title-controls'))).toEqual([
      'button.done-button',
      'button.details-button',
      'button.lyrics-button', // feature 11
      'app-save-controls.',
    ]);
    expect(detailsButton()?.type).toBe('button');
    expect(squash(detailsButton()?.textContent)).toBe(`${text} ▾`);
    expect(detailsButton()?.getAttribute('aria-expanded')).toBe('false');
    expect(details()).toBeNull();
  });

  it('opens the details right after the controls, and closes them again', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await toggleDetails();
    expect(shape($('.title-container'))).toEqual([
      'h1.',
      'div.title-controls',
      'app-song-details.',
      'div.forced-row-starts',
    ]);
    expect(squash(detailsButton()?.textContent)).toBe('Details ▴');
    expect(detailsButton()?.getAttribute('aria-expanded')).toBe('true');
    await toggleDetails();
    expect(details()).toBeNull();
    expect(squash(detailsButton()?.textContent)).toBe('Details ▾');
    expect(detailsButton()?.getAttribute('aria-expanded')).toBe('false');
  });

  it('starts closed on every Edit', async () => {
    await editWithDetails(`/en/song/${KEY_TWO}`);
    expect(details()).toBeTruthy();
    await done();
    await edit();
    expect(details()).toBeNull();
  });

  it('does not make the draft dirty by opening and closing', async () => {
    await editWithDetails(`/en/song/${KEY_TWO}`);
    await toggleDetails();
    expect(dirtyPill()).toBeNull();
  });

  it('keeps the read-only header as it was', async () => {
    await open(`/en/song/${KEY_ONE}`);
    expect(detailsButton()).toBeNull();
    expect(details()).toBeNull();
    expect($('.edit-title-input')).toBeNull();
    expect(squash($('h1')?.textContent)).toBe('Fixture Song (Fixture subtitle)');
  });

  it.each([
    ['en', 'Title'],
    ['hu', 'Cím'],
  ])('turns the title into a text field in edit mode (/%s)', async (lang, label) => {
    await open(`/${lang}/song/${KEY_ONE}`);
    await edit();
    expect(shape($('.title-container > h1'))).toEqual(['input.edit-title-input']);
    expect(titleInput().type).toBe('text');
    expect(titleInput().value).toBe('Fixture Song');
    expect(titleInput().getAttribute('aria-label')).toBe(label);
    await done();
    expect(squash($('h1')?.textContent)).toBe('Fixture Song (Fixture subtitle)');
  });

  it('lets the edit-mode controls wrap', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    const style = getComputedStyle($('.title-controls') as HTMLElement);
    expect(style.flexWrap).toBe('wrap');
    expect(style.justifyContent).toBe('center');
  });

  it('caps the details at 30% of the viewport, with their own scroll', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    const style = getComputedStyle(details() as HTMLElement);
    expect(style.display).toBe('block');
    // jsdom resolves viewport units against innerHeight in computed styles.
    expect(parseFloat(style.maxHeight)).toBeCloseTo(window.innerHeight * 0.3, 3);
    expect(style.maxHeight.endsWith('px')).toBe(true);
    expect(style.overflowY).toBe('auto');
  });

  it('caps the details at 20% of the viewport only while the entry panel is open', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    const maxHeight = () => parseFloat(getComputedStyle(details() as HTMLElement).maxHeight);
    await click($('.entry-wrapper'));
    expect($('app-editor-panel')).toBeTruthy();
    expect(maxHeight()).toBeCloseTo(window.innerHeight * 0.2, 3);
    expect(getComputedStyle(details() as HTMLElement).overflowY).toBe('auto');
    harness.routeNativeElement?.ownerDocument.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape' }),
    );
    await settle();
    expect($('app-editor-panel')).toBeNull();
    expect(maxHeight()).toBeCloseTo(window.innerHeight * 0.3, 3);
  });
});

describe('details: the fields', () => {
  beforeEach(() => setup());

  it('has the fields, the checkboxes and three chip groups, in order', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    expect(shape(details())).toEqual([
      'div.song-details-fields',
      'div.song-details-flags',
      'div.song-details-octave', // feature 13: this fixture can move up an octave
      'div.song-details-chips',
      'div.song-details-chips',
      'div.song-details-chips',
    ]);
    expect($$('app-song-details .song-details-chips').map((g) => g.dataset['group'])).toEqual([
      'tags',
      'origin',
      'locale',
    ]);
    expect(field('time').type).toBe('text');
    expect(field('row-length').type).toBe('number');
    expect(field('bpm').type).toBe('number');
    expect($$('app-song-details input[type="checkbox"]').map((b) => b.dataset['field'])).toEqual([
      'breakAfterBar',
      'published',
      'parked',
    ]);
  });

  it.each([
    [
      'en',
      ['Time:', 'Row length:', 'BPM:'],
      ['Break after bar', 'Published', 'Parked'],
      ['Tags:', 'Origin:', 'Language:'],
    ],
    [
      'hu',
      ['Ütemmutató:', 'Sorhossz:', 'Tempó (BPM):'],
      ['Sortörés ütemvégen', 'Közzétéve', 'Félretéve'],
      ['Címkék:', 'Eredet:', 'Nyelv:'],
    ],
  ])('labels everything (/%s)', async (lang, fields, boxes, groups) => {
    await editWithDetails(`/${lang}/song/${KEY_DETAILS}`);
    expect(
      $$('app-song-details .song-details-fields > label.song-details-field > span').map((s) =>
        squash(s.textContent),
      ),
    ).toEqual(fields);
    expect(
      $$('app-song-details .song-details-flags > label.song-details-flag').map((l) =>
        squash(l.textContent),
      ),
    ).toEqual(boxes);
    expect(
      $$('app-song-details .song-details-chips > span.song-details-label').map((s) =>
        squash(s.textContent),
      ),
    ).toEqual(groups);
  });

  it('shows the values of the song', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    expect(field('time').value).toBe('4/4');
    expect(field('row-length').value).toBe('');
    expect(field('bpm').value).toBe('80');
    expect(box('breakAfterBar').checked).toBe(true);
    expect(box('published').checked).toBe(true);
    expect(box('parked').checked).toBe(false);
  });

  it('shows unset Break after bar and Parked as their defaults', async () => {
    await editWithDetails(`/en/song/${KEY_ONE}`);
    expect(field('row-length').value).toBe('3');
    expect(field('bpm').value).toBe('');
    expect(box('breakAfterBar').checked).toBe(true); // unset means on
    expect(box('parked').checked).toBe(false);
    expect(activeChips('tags')).toEqual([]);
    expect(activeChips('origin')).toEqual([]);
    expect(activeChips('locale')).toEqual([]);
  });

  it('lists the old tags, origins and locales, plus the values only the song has', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    // 'easy' matches 'Easy'; 'My tag' and 'Japanese' are not in the lists.
    expect(chips('tags').map((c) => squash(c.textContent))).toEqual([...TAGS, 'My tag']);
    expect(chips('origin').map((c) => squash(c.textContent))).toEqual([...ORIGINS, 'Japanese']);
    expect(chips('locale').map((c) => squash(c.textContent))).toEqual(['hu', 'en']);
    expect(activeChips('tags')).toEqual(['Easy', 'Folk', 'My tag']);
    expect(activeChips('origin')).toEqual(['Japanese']);
    expect(activeChips('locale')).toEqual(['hu']);
  });

  it('makes the chips toggle buttons with origin and locale variants', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    const easy = chip('tags', 'Easy') as HTMLButtonElement;
    expect(easy.type).toBe('button');
    expect(easy.className).toBe('tag-chip tag-chip--active');
    expect(easy.getAttribute('aria-pressed')).toBe('true');
    expect(chip('tags', 'Children')?.className).toBe('tag-chip');
    expect(chip('tags', 'Children')?.getAttribute('aria-pressed')).toBe('false');
    expect(chip('origin', 'Japanese')?.className).toBe(
      'tag-chip tag-chip--origin tag-chip--active',
    );
    expect(chip('origin', 'German')?.className).toBe('tag-chip tag-chip--origin');
    expect(chip('locale', 'hu')?.className).toBe('tag-chip tag-chip--locale tag-chip--active');
    expect(chip('locale', 'en')?.className).toBe('tag-chip tag-chip--locale');
  });
});

describe('details: title and time signature', () => {
  beforeEach(() => setup());

  it('edits the title, dirty until typed back', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await type(titleInput(), 'Renamed');
    expect(dirtyPill()).toBeTruthy();
    await type(titleInput(), 'Fixture Song');
    expect(dirtyPill()).toBeNull();
  });

  it('saves the title; the page and the list show it', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await type(titleInput(), 'Renamed song');
    await save();
    expect(lastSaved().title).toBe('Renamed song');
    await done();
    expect(squash($('h1')?.textContent)).toBe('Renamed song (Fixture subtitle)');
    await open('/en');
    expect($$('.song-title').map((t) => squash(t.textContent))).toContain('Renamed song');
  });

  it('keeps the title as typed, so the validator blocks an empty one', async () => {
    await open(`/en/song/${KEY_ONE}`);
    await edit();
    await type(titleInput(), '');
    await save();
    expect(source.saved).toEqual([]);
    expect(squash($('app-save-controls .save-errors')?.textContent)).toContain('title');
  });

  it('redraws the rows and the time signature as the time changes', async () => {
    await editWithDetails(`/en/song/${KEY_TWO}`);
    expect(rowSizes()).toEqual([3, 3]);
    await type(field('time'), '2/4');
    expect(rowSizes()).toEqual(sizesOf({ ...fixtureTwo, time: '2/4' }, true));
    expect(rowSizes()).toEqual([2, 1, 2, 1]);
    expect($$('.time > div').map((d) => squash(d.textContent))).toEqual(['2', '', '4']);
    expect(dirtyPill()).toBeTruthy();
  });

  it('ignores a time that is not N/N, marks the field, and recovers', async () => {
    await editWithDetails(`/en/song/${KEY_ONE}`);
    await type(field('time'), '4/4');
    expect(rowSizes()).toEqual(sizesOf({ ...fixtureOne, time: '4/4' }, true));
    expect(rowSizes()).toEqual([4, 4, 4, 4, 4, 4]);
    for (const bad of ['4/', '', '0/4', 'x']) {
      await type(field('time'), bad);
      expect(rowSizes(), bad).toEqual([4, 4, 4, 4, 4, 4]);
      expect(field('time').classList.contains('song-details-input--invalid'), bad).toBe(true);
      expect(field('time').getAttribute('aria-invalid'), bad).toBe('true');
    }
    await type(field('time'), '3/4');
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    expect(field('time').classList.contains('song-details-input--invalid')).toBe(false);
    expect(field('time').hasAttribute('aria-invalid')).toBe(false);
    expect(dirtyPill()).toBeNull();
  });

  it('saves the last valid time', async () => {
    await editWithDetails(`/en/song/${KEY_ONE}`);
    await type(field('time'), '6/8');
    await type(field('time'), '6/');
    await save();
    expect(lastSaved().time).toBe('6/8');
  });
});

describe('details: row length, BPM and Break after bar', () => {
  beforeEach(() => setup());

  it('keeps one bar per row in edit mode, and saves the row length for the score', async () => {
    await editWithDetails(`/en/song/${KEY_ONE}`);
    await type(field('row-length'), '6');
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    expect(dirtyPill()).toBeTruthy();
    await save();
    expect(lastSaved().rowLength).toBe(6);
    await done();
    expect(rowSizes()).toEqual(sizesOf({ ...fixtureOne, rowLength: 6 }, false));
    expect(rowSizes()).toEqual([6, 6, 6, 6]);
  });

  it('removes the row length when the field is emptied', async () => {
    await editWithDetails(`/en/song/${KEY_ONE}`);
    await type(field('row-length'), '');
    await save();
    expect('rowLength' in lastSaved()).toBe(false);
  });

  it.each(['0', '-2', '2.5'])('ignores row length %j and marks the field', async (bad) => {
    await editWithDetails(`/en/song/${KEY_ONE}`);
    await type(field('row-length'), bad);
    expect(dirtyPill()).toBeNull();
    expect(field('row-length').classList.contains('song-details-input--invalid')).toBe(true);
    await type(field('row-length'), '3');
    expect(field('row-length').classList.contains('song-details-input--invalid')).toBe(false);
  });

  it('saves the BPM, and removes it when emptied', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    await type(field('bpm'), '120');
    await save();
    expect(lastSaved().bpm).toBe(120);
    await type(field('bpm'), '');
    await save();
    expect('bpm' in lastSaved()).toBe(false);
  });

  it('ignores a BPM that is not positive and marks the field', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    await type(field('bpm'), '-1');
    expect(dirtyPill()).toBeNull();
    expect(field('bpm').getAttribute('aria-invalid')).toBe('true');
  });

  it('saves Break after bar off, and the score packs by entry', async () => {
    await editWithDetails(`/en/song/${KEY_ONE}`);
    await click(box('breakAfterBar'));
    expect(box('breakAfterBar').checked).toBe(false);
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 3, 3, 3]);
    await save();
    expect(lastSaved().breakAfterBar).toBe(false);
    await done();
    expect(rowSizes()).toEqual(sizesOf({ ...fixtureOne, breakAfterBar: false }, false));
    expect(rowSizes()).toEqual([3, 3, 3, 3, 3, 2, 2, 3, 2]);
  });

  it.each([
    [fixtureOne.key, 'unset'],
    [KEY_DETAILS, 'true'],
  ])('gives back the same song when Break after bar is turned off and on (%s, %s)', async (key) => {
    await editWithDetails(`/en/song/${encodeURIComponent(key)}`);
    await click(box('breakAfterBar'));
    expect(dirtyPill()).toBeTruthy();
    await click(box('breakAfterBar'));
    expect(dirtyPill()).toBeNull();
  });
});

describe('details: Published and Parked', () => {
  beforeEach(() => setup());

  const listed = () => ({
    published: $$('a.song:not(.song-unpublished) .song-title').map((t) => squash(t.textContent)),
    drafts: $$('a.song.song-unpublished .song-title').map((t) => squash(t.textContent)),
  });

  it('moves the song under Drafts once Published is unticked and saved', async () => {
    await open('/en');
    expect(listed().published).toContain('Fixture Song');
    await editWithDetails(`/en/song/${KEY_ONE}`);
    await click(box('published'));
    expect(dirtyPill()).toBeTruthy();
    await save();
    expect(lastSaved().published).toBe(false);
    await done();
    await open('/en');
    expect(listed().published).not.toContain('Fixture Song');
    expect(listed().drafts).toContain('Fixture Song');
  });

  it('moves a draft up once Published is ticked and saved', async () => {
    await editWithDetails(`/en/song/${KEY_TWO}`);
    expect(box('published').checked).toBe(false);
    await click(box('published'));
    await save();
    expect(lastSaved().published).toBe(true);
    await done();
    await open('/en');
    expect(listed().published).toContain('Second Fixture');
    expect(listed().drafts).not.toContain('Second Fixture');
  });

  it('leaves the list alone when the change is dropped', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await editWithDetails(`/en/song/${KEY_ONE}`);
    await click(box('published'));
    await done();
    await open('/en');
    expect(listed().published).toContain('Fixture Song');
    expect(source.saved).toEqual([]);
  });

  it('saves Parked as true, and leaves it out again when unticked', async () => {
    await editWithDetails(`/en/song/${KEY_ONE}`);
    await click(box('parked'));
    await save();
    expect(lastSaved().parked).toBe(true);
    await click(box('parked'));
    await save();
    expect('parked' in lastSaved()).toBe(false);
  });

  it('keeps a written parked: false when ticked and unticked', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    await click(box('parked'));
    expect(dirtyPill()).toBeTruthy();
    await click(box('parked'));
    expect(dirtyPill()).toBeNull();
  });
});

describe('details: tags, origin and locale', () => {
  beforeEach(() => setup());

  it('toggles tags, matching case-insensitively and keeping the order', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    await click(chip('tags', 'Easy'));
    expect(activeChips('tags')).toEqual(['Folk', 'My tag']);
    expect(chip('tags', 'Easy')?.getAttribute('aria-pressed')).toBe('false');
    await click(chip('tags', 'Children'));
    expect(activeChips('tags')).toEqual(['Folk', 'Children', 'My tag']);
    await save();
    expect(lastSaved().tags).toEqual(['Folk', 'My tag', 'Children']);
  });

  it('keeps an unticked own tag as a chip, and leaves out an emptied list', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    for (const tag of ['Folk', 'Easy', 'My tag']) await click(chip('tags', tag));
    expect(chips('tags').map((c) => squash(c.textContent))).toEqual([...TAGS, 'My tag']);
    expect(activeChips('tags')).toEqual([]);
    await save();
    expect('tags' in lastSaved()).toBe(false);
    await click(chip('tags', 'My tag'));
    expect(activeChips('tags')).toEqual(['My tag']);
  });

  it('picks one origin, and removes it when picked again', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    await click(chip('origin', 'German'));
    expect(activeChips('origin')).toEqual(['German']);
    expect(chips('origin').map((c) => squash(c.textContent))).toEqual([...ORIGINS, 'Japanese']);
    await save();
    expect(lastSaved().origin).toBe('German');
    await click(chip('origin', 'German'));
    expect(activeChips('origin')).toEqual([]);
    await save();
    expect('origin' in lastSaved()).toBe(false);
  });

  it('picks one locale, and removes it when picked again', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    await click(chip('locale', 'en'));
    expect(activeChips('locale')).toEqual(['en']);
    await save();
    expect(lastSaved().locale).toBe('en');
    await click(chip('locale', 'en'));
    await save();
    expect('locale' in lastSaved()).toBe(false);
  });

  it('is dirty after a chip and clean after undoing it', async () => {
    await editWithDetails(`/en/song/${KEY_DETAILS}`);
    await click(chip('origin', 'Irish'));
    expect(dirtyPill()).toBeTruthy();
    await click(chip('origin', 'Japanese'));
    expect(dirtyPill()).toBeNull();
  });
});

describe('details: saving every field', () => {
  beforeEach(() => setup());

  it('writes exactly the edited fields and shows them when the song is opened again', async () => {
    await open(`/en/song/${KEY_TWO}`);
    await edit();
    await type(titleInput(), 'All details');
    await toggleDetails();
    await type(field('time'), '3/4');
    await type(field('row-length'), '5');
    await type(field('bpm'), '96');
    await click(box('breakAfterBar'));
    await click(box('published'));
    await click(box('parked'));
    await click(chip('tags', 'Lullaby'));
    await click(chip('origin', 'Welsh'));
    await click(chip('locale', 'en'));
    await save();
    expect(lastSaved()).toEqual({
      ...fixtureTwo,
      title: 'All details',
      time: '3/4',
      rowLength: 5,
      bpm: 96,
      breakAfterBar: false,
      published: true,
      parked: true,
      tags: ['Lullaby'],
      origin: 'Welsh',
      locale: 'en',
    });

    await done();
    await open('/en');
    await open(`/en/song/${KEY_TWO}`);
    expect(squash($('h1')?.textContent)).toBe('All details');
    await editWithDetails(`/en/song/${KEY_TWO}`);
    expect(titleInput().value).toBe('All details');
    expect(field('time').value).toBe('3/4');
    expect(field('row-length').value).toBe('5');
    expect(field('bpm').value).toBe('96');
    expect(box('breakAfterBar').checked).toBe(false);
    expect(box('published').checked).toBe(true);
    expect(box('parked').checked).toBe(true);
    expect(activeChips('tags')).toEqual(['Lullaby']);
    expect(activeChips('origin')).toEqual(['Welsh']);
    expect(activeChips('locale')).toEqual(['en']);
    expect(dirtyPill()).toBeNull();
  });
});
