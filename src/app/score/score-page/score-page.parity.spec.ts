// Milestone 1, feature 8 "Score page": DOM parity with the old read-only score
// (/:lang/kalimba-print/:key?size=a4|a5 in KalimbaPrintSong.vue).
// Spec: docs/milestones/01-song-list-and-score-viewer/08-score-page.md
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { DEMO_SONGS, SongFolder } from '../../music/demo/demo-songs';
import { SongSource, StoredSong } from '../../music/store/song-source';
import { SONG_SOURCE } from '../../music/store/song-store';
import { SCORE_FIXTURES } from './score-page.fixtures';
import { OLD_SCORE_DOM } from './score-page.golden';

/** Same as canonicalEntryDom() in kalimba-entry.parity.spec.ts (feature 7). */
function canonicalEntryDom(node: Node, depth = 0): string {
  const pad = '  '.repeat(depth);
  if (node.nodeType === Node.TEXT_NODE) {
    const t = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
    return t ? `${pad}${t}\n` : '';
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const el = node as Element;
  const attrs = Array.from(el.attributes)
    .filter(
      (a) =>
        !/^(data-v-|_ngcontent|_nghost|ng-reflect-)/.test(a.name) &&
        !['xmlns', 'ng-version', 'alt'].includes(a.name),
    )
    .map((a): [string, string] => {
      let v = a.value;
      if (a.name === 'class') v = v.split(/\s+/).filter(Boolean).sort().join(' ');
      if (a.name === 'src' && el.localName === 'img')
        v = v.replace(/^.*\/assets\/notation\//, 'notation/');
      return [a.name, v];
    })
    .filter(([name, v]) => !(name === 'class' && v === ''))
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([name, v]) => ` ${name}="${v}"`)
    .join('');
  const kids = Array.from(el.childNodes)
    .map((c) => canonicalEntryDom(c, depth + 1))
    .join('');
  return `${pad}<${el.localName}${attrs}>\n${kids}${pad}</${el.localName}>\n`;
}

/** djb2, as 8 hex digits. */
function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) + s.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}

/**
 * Canonical, framework-neutral form of the score. Must stay identical to the serializer that
 * produced score-page.golden.ts. As canonicalEntryDom, except: `style` and every `data-*`
 * attribute are dropped (print-preview plumbing, milestone 5); `app-kalimba-entry` is
 * transparent; each `.entry` (one KalimbaEntry) collapses to `<entry HASH "TEXT">`.
 */
function canonicalScoreDom(node: Node, depth = 0): string {
  const pad = '  '.repeat(depth);
  if (node.nodeType === Node.TEXT_NODE) {
    const t = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
    return t ? `${pad}${t}\n` : '';
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const el = node as Element;
  if (el.localName === 'app-kalimba-entry')
    return Array.from(el.childNodes)
      .map((c) => canonicalScoreDom(c, depth))
      .join('');
  if (el.classList.contains('entry')) {
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    return `${pad}<entry ${hash(canonicalEntryDom(el))} "${text}">\n`;
  }
  const attrs = Array.from(el.attributes)
    .filter(
      (a) =>
        !/^(data-|_ngcontent|_nghost|ng-reflect-)/.test(a.name) &&
        !['xmlns', 'ng-version', 'style'].includes(a.name),
    )
    .map((a): [string, string] => [
      a.name,
      a.name === 'class' ? a.value.split(/\s+/).filter(Boolean).sort().join(' ') : a.value,
    ])
    .filter(([name, v]) => !(name === 'class' && v === ''))
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([name, v]) => ` ${name}="${v}"`)
    .join('');
  const kids = Array.from(el.childNodes)
    .map((c) => canonicalScoreDom(c, depth + 1))
    .join('');
  return `${pad}<${el.localName}${attrs}>\n${kids}${pad}</${el.localName}>\n`;
}

const STORED: StoredSong[] = [
  ...Object.entries(DEMO_SONGS).flatMap(([lang, songs]) =>
    songs.map((song): StoredSong => ({ song, lang: lang as SongFolder, source: 'demo' })),
  ),
  ...SCORE_FIXTURES.map((song): StoredSong => ({ song, lang: 'en', source: 'demo' })),
];

const source: SongSource = {
  id: 'demo',
  list: async () => STORED,
  get: async (key) => STORED.find((s) => s.song.key === key),
  save: () => Promise.reject(new Error('not used')),
  create: () => Promise.reject(new Error('not used')),
  delete: () => Promise.reject(new Error('not used')),
  reset: () => Promise.reject(new Error('not used')),
};

const CASES = STORED.flatMap(({ song, lang }) =>
  (['a4', 'a5'] as const).map((size) => ({ song, lang: lang === 'hu' ? 'hu' : 'en', size })),
);

describe('score page: DOM parity with the old read-only score', () => {
  it('has a golden for every demo song and fixture at both sizes, and nothing else', () => {
    expect(Object.keys(OLD_SCORE_DOM).sort()).toEqual(
      CASES.map((c) => `${c.song.key}|${c.size}`).sort(),
    );
  });

  for (const { song, lang, size } of CASES) {
    it(`renders "${song.key}" at ${size} like the old app`, async () => {
      TestBed.configureTestingModule({
        providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: source }],
      });
      const harness = await RouterTestingHarness.create();
      // A4 is the default: the a4 case opens without a size parameter.
      const query = size === 'a5' ? '?size=a5' : '';
      await harness.navigateByUrl(`/${lang}/song/${encodeURIComponent(song.key)}${query}`);
      await harness.fixture.whenStable();
      harness.detectChanges();
      const host = harness.routeNativeElement as HTMLElement;
      const roots = Array.from(host.children);
      expect(roots.map((r) => r.className)).toEqual(['menu-container']);
      // Milestone 2, feature 3 added the Edit button, which the old read-only page did not have:
      // docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
      const root = roots[0].cloneNode(true) as HTMLElement;
      const editButtons = root.querySelectorAll('.title-controls > button.edit-button');
      expect(editButtons.length).toBe(1);
      editButtons[0].remove();
      expect(canonicalScoreDom(root).trim()).toBe(OLD_SCORE_DOM[`${song.key}|${size}`].trim());
    });
  }
});
