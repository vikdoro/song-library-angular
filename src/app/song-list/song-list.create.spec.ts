// Milestone 2, feature 14 "Create and delete songs": the "New song" form on the song list, which
// creates a draft in this browser and opens it in the editor. Runs the real created-songs and
// local-edits sources over an in-memory storage.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { SongFolder } from '../music/demo/demo-songs';
import { KeyValueStorage, LocalEditsSongSource } from '../music/store/local-edits-song-source';
import {
  LOCAL_SONG_INDEX,
  LOCAL_SONG_PREFIX,
  LocalSongsSongSource,
} from '../music/store/local-songs-song-source';
import { NotSupportedError, SongSource, StoredSong } from '../music/store/song-source';
import { SONG_SOURCE } from '../music/store/song-store';
import { Song } from '../music/types';

const song = (key: string, title: string, published = true): Song => ({
  title,
  key,
  time: '4/4',
  isChristmas: false,
  published,
  entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
});

/** The shipped songs: one per language, plus a shared one. Read-only, like the demo source. */
class ShippedSource implements SongSource {
  readonly id = 'demo' as const;
  private readonly songs: [Song, SongFolder][] = [
    [song('ode-to-joy', 'Ode to Joy'), 'en'],
    [song('tavaszi-szel', 'Tavaszi szél'), 'hu'],
    [song('shared-tune', 'Shared Tune'), 'shared'],
  ];

  async list(): Promise<StoredSong[]> {
    return this.songs.map(([s, lang]) => ({ song: structuredClone(s), lang, source: 'demo' }));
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

/** Passes every call on, but can hold creates back until released. */
class GatedSource implements SongSource {
  creates: [string, SongFolder][] = [];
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
  async create(s: Song, lang: SongFolder): Promise<StoredSong> {
    this.creates.push([s.key, lang]);
    if (this.gate) await this.gate;
    return this.inner.create(s, lang);
  }
  delete(key: string) {
    return this.inner.delete(key);
  }
  reset(key: string) {
    return this.inner.reset(key);
  }
}

let harness: RouterTestingHarness;
let storage: MemoryStorage;
let source: GatedSource;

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

async function setup() {
  storage = new MemoryStorage();
  await start();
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

const newSongButton = () => $<HTMLButtonElement>('app-new-song > button.new-song-button');
const form = () => $<HTMLFormElement>('app-new-song > form.new-song-form');
const titleInput = () => $<HTMLInputElement>('form.new-song-form > input.new-song-title');
const langSelect = () => $<HTMLSelectElement>('form.new-song-form > select.new-song-lang');
const createButton = () => $<HTMLButtonElement>('form.new-song-form > button.new-song-create');
const cancelButton = () => $<HTMLButtonElement>('form.new-song-form > button.new-song-cancel');
const error = () => $('form.new-song-form > span.new-song-error');

async function typeTitle(text: string) {
  const input = titleInput()!;
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await settle();
}

async function chooseLang(lang: SongFolder) {
  const select = langSelect()!;
  select.value = lang;
  select.dispatchEvent(new Event('change'));
  await settle();
}

/** Opens the form, fills it in and clicks Create. */
async function createSong(title: string, lang?: SongFolder) {
  await click(newSongButton());
  await typeTitle(title);
  if (lang) await chooseLang(lang);
  await click(createButton());
}

const rowTitles = (sel: string) =>
  $$(sel).map((a) => squash(a.querySelector('.song-title')?.textContent));
const draftTitles = () => rowTitles('a.song.song-unpublished');
const index = () => JSON.parse(storage.items.get(LOCAL_SONG_INDEX) ?? 'null');

beforeEach(setup);

describe('the New song button', () => {
  it('sits right after the subtitle, closed, in both languages', async () => {
    await open('/en');
    const host = $('app-new-song');
    expect(host?.previousElementSibling?.classList.contains('subtitle')).toBe(true);
    expect(Array.from(host!.children).map((c) => c.tagName.toLowerCase())).toEqual(['button']);
    expect(newSongButton()?.type).toBe('button');
    expect(squash(newSongButton()?.textContent)).toBe('+ New song');
    expect(form()).toBeNull();

    await open('/hu');
    expect(squash(newSongButton()?.textContent)).toBe('+ Új dal');
  });

  it('opens the form in place of the button, with the title field focused', async () => {
    await open('/en');
    await click(newSongButton());
    expect(newSongButton()).toBeNull();
    expect(
      Array.from(form()!.children).map((c) => `${c.tagName.toLowerCase()}.${c.className}`),
    ).toEqual([
      'input.new-song-title',
      'select.new-song-lang',
      'button.new-song-create',
      'button.new-song-cancel',
    ]);
    expect(document.activeElement).toBe(titleInput());
  });

  it('labels the form in English', async () => {
    await open('/en');
    await click(newSongButton());
    expect(titleInput()?.type).toBe('text');
    expect(titleInput()?.placeholder).toBe('Title');
    expect(titleInput()?.getAttribute('aria-label')).toBe('Title');
    expect(langSelect()?.getAttribute('aria-label')).toBe('Language');
    expect(Array.from(langSelect()!.options).map((o) => [o.value, squash(o.textContent)])).toEqual([
      ['hu', 'Hungarian'],
      ['en', 'English'],
      ['shared', 'Both languages'],
    ]);
    expect(createButton()?.type).toBe('submit');
    expect(squash(createButton()?.textContent)).toBe('Create');
    expect(cancelButton()?.type).toBe('button');
    expect(squash(cancelButton()?.textContent)).toBe('Cancel');
  });

  it('labels the form in Hungarian', async () => {
    await open('/hu');
    await click(newSongButton());
    expect(titleInput()?.placeholder).toBe('Cím');
    expect(titleInput()?.getAttribute('aria-label')).toBe('Cím');
    expect(langSelect()?.getAttribute('aria-label')).toBe('Nyelv');
    expect(Array.from(langSelect()!.options).map((o) => squash(o.textContent))).toEqual([
      'Magyar',
      'Angol',
      'Mindkét nyelv',
    ]);
    expect(squash(createButton()?.textContent)).toBe('Létrehozás');
    expect(squash(cancelButton()?.textContent)).toBe('Mégse');
  });

  it.each(['en', 'hu'] as const)('picks the page language (%s) by default', async (lang) => {
    await open(`/${lang}`);
    await click(newSongButton());
    expect(langSelect()?.value).toBe(lang);
  });

  it('keeps Create disabled until the title has more than spaces', async () => {
    await open('/en');
    await click(newSongButton());
    expect(createButton()?.disabled).toBe(true);
    await typeTitle('   ');
    expect(createButton()?.disabled).toBe(true);
    await typeTitle(' Canon');
    expect(createButton()?.disabled).toBe(false);
    await typeTitle('');
    expect(createButton()?.disabled).toBe(true);
  });

  it('Cancel closes the form, and it opens again empty with the page language', async () => {
    await open('/en');
    await click(newSongButton());
    await typeTitle('Canon');
    await chooseLang('shared');
    await click(cancelButton());
    expect(form()).toBeNull();
    expect(newSongButton()).not.toBeNull();

    await click(newSongButton());
    expect(titleInput()?.value).toBe('');
    expect(langSelect()?.value).toBe('en');
    expect(source.creates).toEqual([]);
  });

  it('Escape in the form closes it without creating anything', async () => {
    await open('/en');
    await click(newSongButton());
    await typeTitle('Canon');
    titleInput()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    expect(form()).toBeNull();
    expect(newSongButton()).not.toBeNull();
    expect(source.creates).toEqual([]);
    expect(url()).toBe('/en');
  });
});

describe('creating a song', () => {
  it('stores a draft and opens it in the editor', async () => {
    await open('/en');
    await createSong('  Amazing Grace ');

    expect(source.creates).toEqual([['amazing-grace', 'en']]);
    expect(index()).toEqual([{ key: 'amazing-grace', lang: 'en' }]);
    expect(JSON.parse(storage.items.get(LOCAL_SONG_PREFIX + 'amazing-grace')!)).toEqual({
      title: 'Amazing Grace',
      key: 'amazing-grace',
      time: '4/4',
      isChristmas: false,
      published: false,
      entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
    });

    expect(url()).toBe('/en/song/amazing-grace');
    expect($('.title-controls > button.done-button')).not.toBeNull();
    expect($('.title-controls > button.edit-button')).toBeNull();
    expect($<HTMLInputElement>('h1 > input.edit-title-input')?.value).toBe('Amazing Grace');
    expect($$('.entry-wrapper')).toHaveLength(1);
    // A new song is saved already: nothing to save, nothing to reset, but it can be deleted.
    expect($('app-save-controls > span.save-status')).toBeNull();
    expect($<HTMLButtonElement>('app-save-controls > button.save-button')?.disabled).toBe(true);
    expect($('app-save-controls > button.reset-button')).toBeNull();
    expect($('app-save-controls > button.delete-button')).not.toBeNull();
  });

  it('prevents the browser from submitting the form', async () => {
    await open('/en');
    await click(newSongButton());
    await typeTitle('Canon');
    const submit = new Event('submit', { cancelable: true });
    form()!.dispatchEvent(submit);
    expect(submit.defaultPrevented).toBe(true);
    await settle();
    expect(url()).toBe('/en/song/canon');
  });

  it('opens a Hungarian song under /hu, even from the English list', async () => {
    await open('/en');
    await createSong('Tavaszi dal', 'hu');
    expect(index()).toEqual([{ key: 'tavaszi-dal', lang: 'hu' }]);
    expect(url()).toBe('/hu/song/tavaszi-dal');
    expect(squash($('.title-controls > button.done-button')?.textContent)).toBe('Kész');
  });

  it('opens a shared song in the page language', async () => {
    await open('/hu');
    await createSong('Közös dal', 'shared');
    expect(index()).toEqual([{ key: 'kozos-dal', lang: 'shared' }]);
    expect(url()).toBe('/hu/song/kozos-dal');
  });

  it('gives a new key when the title matches a shipped or a created song', async () => {
    await open('/en');
    await createSong('Ode to Joy');
    expect(url()).toBe('/en/song/ode-to-joy-2');

    await open('/en');
    await createSong('Ode to Joy');
    expect(url()).toBe('/en/song/ode-to-joy-3');

    // The shipped song is still there, unchanged and not deletable.
    await open('/en/song/ode-to-joy');
    await click($('.title-controls > button.edit-button'));
    expect($<HTMLInputElement>('h1 > input.edit-title-input')?.value).toBe('Ode to Joy');
    expect($('app-save-controls > button.delete-button')).toBeNull();
  });

  it('lists the new song as a draft marked as yours, and a reload keeps it', async () => {
    await open('/en');
    await createSong('Amazing Grace');
    await click($('.title-controls > button.done-button'));
    await open('/en');

    for (const reload of [false, true]) {
      if (reload) {
        await start();
        await open('/en');
      }
      expect(draftTitles()).toEqual(['Amazing Grace']);
      const row = $$('a.song.song-unpublished')[0];
      const group = row.querySelector('.song-title-group')!;
      expect(squash(group.lastElementChild?.textContent)).toBe('Yours');
      expect(group.lastElementChild?.className).toBe('song-local');
      expect(row.querySelector('.song-edited')).toBeNull();
      expect(row.getAttribute('href')).toBe('/en/song/amazing-grace');
    }
  });

  it('marks it in Hungarian, and lists it only in its own language', async () => {
    await open('/en');
    await createSong('Tavaszi dal', 'hu');
    await open('/hu');
    expect(draftTitles()).toEqual(['Tavaszi dal']);
    expect(squash($('a.song.song-unpublished .song-local')?.textContent)).toBe('Saját');
    await open('/en');
    expect(draftTitles()).toEqual([]);
  });

  it('lists a shared song in both languages', async () => {
    await open('/en');
    await createSong('Canon', 'shared');
    await open('/en');
    expect(draftTitles()).toEqual(['Canon']);
    await open('/hu');
    expect(draftTitles()).toEqual(['Canon']);
  });

  it('opens a created song read-only when it is visited by its URL', async () => {
    await open('/en');
    await createSong('Canon');
    await start();
    await open('/en/song/canon');
    expect($('.title-controls > button.edit-button')).not.toBeNull();
    expect($('.title-controls > button.done-button')).toBeNull();
  });

  it('disables Create while the song is being created', async () => {
    await open('/en');
    await click(newSongButton());
    await typeTitle('Canon');
    source.hold();
    await click(createButton());
    expect(url()).toBe('/en');
    expect(createButton()?.disabled).toBe(true);
    source.release();
    await settle();
    expect(url()).toBe('/en/song/canon');
    expect(source.creates).toEqual([['canon', 'en']]);
  });

  it('shows an error and keeps the form when the browser refuses to store the song', async () => {
    await open('/en');
    storage.failWrites = true;
    await createSong('Canon', 'shared');
    expect(url()).toBe('/en');
    expect(squash(error()?.textContent)).toBe('Couldn’t create the song ✗');
    expect(titleInput()?.value).toBe('Canon');
    expect(langSelect()?.value).toBe('shared');
    expect(createButton()?.disabled).toBe(false);
    expect(storage.items.size).toBe(0);

    storage.failWrites = false;
    await click(createButton());
    expect(url()).toBe('/en/song/canon');
  });

  it('shows the error in Hungarian, and clears it on Cancel', async () => {
    await open('/hu');
    storage.failWrites = true;
    await createSong('Canon');
    expect(squash(error()?.textContent)).toBe('Nem sikerült létrehozni a dalt ✗');
    await click(cancelButton());
    await click(newSongButton());
    expect(error()).toBeNull();
  });
});
