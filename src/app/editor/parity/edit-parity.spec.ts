// Milestone 2, feature 15 "Parity check and release": the same edits in the old and the new editor
// give the same saved document and the same score. Spec:
// docs/milestones/02-editor/15-parity-check-and-release.md
//
// Each scenario of edit-parity.scenarios.ts is done here through the page (clicks, field input and
// key events, as a person would), over the app's real song sources and an in-memory storage. Save
// is clicked, and the stored document is compared with the one the old editor posted
// (edit-parity.golden.ts). Then the edit-mode score, and the read-only score of the saved song
// opened again (as after a reload) at A4 and A5, are compared with the old ones.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { DemoSongSource } from '../../music/store/demo-song-source';
import {
  KeyValueStorage,
  LOCAL_EDIT_PREFIX,
  LocalEditsSongSource,
} from '../../music/store/local-edits-song-source';
import { LocalSongsSongSource } from '../../music/store/local-songs-song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import { TINE_NOTES } from '../../print/layout';
import { TIME_OPTIONS } from '../entry-edits';
import {
  canonicalEditingDom,
  canonicalJson,
  canonicalScoreDom,
  normalizeSaved,
} from './edit-parity.canonical';
import { OLD_EDITS } from './edit-parity.golden';
import { EDIT_SCENARIOS, EditScenario, EditStep } from './edit-parity.scenarios';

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

let harness: RouterTestingHarness;
let storage: MemoryStorage;

/** A new app (as after a reload) over `storage`, with the default sources. */
async function start() {
  TestBed.resetTestingModule();
  const source = new LocalSongsSongSource(
    new LocalEditsSongSource(new DemoSongSource(), storage),
    storage,
  );
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: source }],
  });
  harness = await RouterTestingHarness.create();
}

async function settle() {
  await harness.fixture.whenStable();
  harness.detectChanges();
  await harness.fixture.whenStable();
  harness.detectChanges();
}

async function open(url: string) {
  await harness.navigateByUrl(url);
  await settle();
}

const page = () => harness.routeNativeElement as HTMLElement;
const all = <T extends HTMLElement = HTMLElement>(sel: string) =>
  Array.from(page().querySelectorAll<T>(sel));

function the<T extends HTMLElement = HTMLElement>(
  step: EditStep,
  sel: string,
  index = 0,
  text?: string,
): T {
  let els = all<T>(sel);
  if (text !== undefined) els = els.filter((e) => (e.textContent ?? '').trim() === text);
  const el = els[index];
  if (!el)
    throw new Error(
      `${JSON.stringify(step)}: nothing at ${sel}[${index}]${text === undefined ? '' : ` "${text}"`}`,
    );
  return el;
}

function setText(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  el.focus();
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function key(el: Element, init: KeyboardEventInit) {
  el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
}

async function ensureOpen(button: string, block: string) {
  if (!page().querySelector(block)) {
    page().querySelector<HTMLElement>(`.title-controls > button.${button}`)?.click();
    await settle();
  }
}

/** Does one step through the page, as edit-parity.scenarios.ts describes it. */
async function run(step: EditStep) {
  switch (step.do) {
    case 'select':
      the(step, '.entry-wrapper', step.index).click();
      break;
    case 'tine':
      the(step, 'app-note-editor button.editor-tine', TINE_NOTES.indexOf(step.note)).click();
      break;
    case 'time':
      the(
        step,
        'app-note-editor button.editor-time-btn',
        TIME_OPTIONS.findIndex((t) => t.value === step.time),
      ).click();
      break;
    case 'insert':
      the(step, 'button.insert-btn-wrap', step.index).click();
      break;
    case 'next':
      the(step, 'app-editor-panel button.editor-next-btn').click();
      break;
    case 'delete':
      the(step, 'button.entry-delete-btn', step.index).click();
      break;
    case 'delete-selected':
      the(step, 'app-editor-panel button.editor-delete-btn').click();
      break;
    case 'flag':
      the(step, `app-entry-flags input[data-flag="${step.flag}"]`).click();
      break;
    case 'field':
      if (step.field === 'title') {
        setText(the<HTMLInputElement>(step, 'input.edit-title-input'), step.value);
      } else {
        await ensureOpen('details-button', 'app-song-details');
        const cls = {
          time: 'song-details-time',
          rowLength: 'song-details-row-length',
          bpm: 'song-details-bpm',
        };
        setText(
          the<HTMLInputElement>(step, `app-song-details input.${cls[step.field]}`),
          step.value,
        );
      }
      break;
    case 'check':
      await ensureOpen('details-button', 'app-song-details');
      the(step, `app-song-details input[data-field="${step.field}"]`).click();
      break;
    case 'chip':
      await ensureOpen('details-button', 'app-song-details');
      the(
        step,
        `app-song-details [data-group="${step.group}"] button.tag-chip`,
        0,
        step.value,
      ).click();
      break;
    case 'syllable':
      setText(
        the<HTMLInputElement>(step, 'app-inline-lyrics input.inline-lyrics-input'),
        step.text,
      );
      break;
    case 'syllable-key': {
      const field = document.activeElement;
      if (!field?.classList.contains('inline-lyrics-input'))
        throw new Error(`${JSON.stringify(step)}: the syllable field has no focus`);
      if (step.key === 'Enter') key(field, { key: 'Enter' });
      else
        key(field, { key: step.key === 'ShiftRight' ? 'ArrowRight' : 'ArrowLeft', shiftKey: true });
      break;
    }
    case 'apply-lyrics':
      await ensureOpen('lyrics-button', 'app-lyrics-input');
      setText(
        the<HTMLTextAreaElement>(step, 'app-lyrics-input textarea.lyrics-textarea'),
        step.text,
      );
      await settle();
      the(step, 'app-lyrics-input button.apply-lyrics-btn:not(.clear-lyrics-btn)').click();
      break;
    case 'clear-lyrics':
      await ensureOpen('lyrics-button', 'app-lyrics-input');
      the(step, 'app-lyrics-input button.clear-lyrics-btn').click();
      break;
    case 'shift-lyrics':
      the(step, `app-entry-flags button.lyrics-shift-${step.direction}`).click();
      break;
    case 'phrase-key': {
      await ensureOpen('lyrics-button', 'app-lyrics-input');
      const box = the<HTMLTextAreaElement>(
        step,
        'app-phrase-editor textarea.phrase-editor-textarea',
      );
      box.focus();
      await settle();
      const lines = box.value.split('\n');
      if (step.line >= lines.length || step.column > lines[step.line].length)
        throw new Error(`${JSON.stringify(step)}: no such place in "${box.value}"`);
      const pos = lines.slice(0, step.line).reduce((n, l) => n + l.length + 1, 0) + step.column;
      box.setSelectionRange(pos, pos);
      key(box, { key: step.key });
      break;
    }
    case 'octave':
      await ensureOpen('details-button', 'app-song-details');
      the(
        step,
        `app-song-details button.octave-button[data-direction="${step.direction}"]`,
      ).click();
      break;
  }
  await settle();
}

/**
 * Opens the scenario's song, clicks Edit, runs its steps and Save; returns the stored document.
 * Opened at `?size=a5`: the old editor only ran without `?size`, which it treated as A5, so its
 * edit-mode score has A5's first-page rows. Here no `?size` means A4 (milestone 1, feature 8).
 */
async function edit(sc: EditScenario): Promise<Record<string, unknown>> {
  await open(`/${sc.lang}/song/${encodeURIComponent(sc.song)}?size=a5`);
  the({ do: 'next' }, '.title-controls > button.edit-button').click();
  await settle();
  for (const step of sc.steps) await run(step);
  (document.activeElement as HTMLElement | null)?.blur?.();
  await settle();
  const save = page().querySelector<HTMLButtonElement>('app-save-controls button.save-button');
  expect(save?.disabled, 'Save is enabled after the edits').toBe(false);
  save?.click();
  await settle();
  const raw = storage.items.get(LOCAL_EDIT_PREFIX + sc.song);
  expect(raw, 'a local edit was stored').toBeDefined();
  return JSON.parse(raw ?? '{}');
}

beforeEach(() => {
  // focusLyrics() scrolls the syllable field into view; jsdom has no scrolling.
  vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe('edit parity with the old editor', () => {
  it('has a golden for every scenario and nothing else', () => {
    expect(Object.keys(OLD_EDITS).sort()).toEqual(EDIT_SCENARIOS.map((s) => s.name).sort());
  });

  it('uses each scenario name once and only demo songs', async () => {
    expect(new Set(EDIT_SCENARIOS.map((s) => s.name)).size).toBe(EDIT_SCENARIOS.length);
    for (const sc of EDIT_SCENARIOS) {
      const stored = await new DemoSongSource().get(sc.song);
      expect(stored?.lang, sc.song).toBe(sc.lang);
    }
  });

  for (const sc of EDIT_SCENARIOS) {
    describe(sc.name, () => {
      beforeEach(async () => {
        storage = new MemoryStorage();
        await start();
      });

      it('saves the same document, and draws the same edit-mode score', async () => {
        const saved = await edit(sc);
        const old = OLD_EDITS[sc.name];
        expect(canonicalJson(normalizeSaved(saved))).toBe(
          canonicalJson(normalizeSaved(JSON.parse(old.document))),
        );
        expect(canonicalEditingDom(page().querySelector('.note-container') as Node)).toBe(
          old.editing,
        );
      });

      it('draws the saved song read-only, after a reload, as the old app at A4 and A5', async () => {
        await edit(sc);
        for (const size of ['a4', 'a5'] as const) {
          await start();
          await open(`/${sc.lang}/song/${encodeURIComponent(sc.song)}?size=${size}`);
          expect(canonicalScoreDom(page().querySelector('.song-container') as Node)).toBe(
            OLD_EDITS[sc.name][size],
          );
        }
      });
    });
  }
});
