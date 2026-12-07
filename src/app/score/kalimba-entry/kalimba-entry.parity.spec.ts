// Milestone 1, feature 7 "Entry rendering": DOM parity with the old app's KalimbaEntry.vue.
// Spec: docs/milestones/01-song-list-and-score-viewer/07-entry-rendering.md
import { TestBed } from '@angular/core/testing';
import { KalimbaEntry } from './kalimba-entry';
import { ENTRY_FIXTURES } from './kalimba-entry.fixtures';
import { OLD_KALIMBA_ENTRY_DOM } from './kalimba-entry.golden';

/**
 * Canonical, framework-neutral form of a rendered entry. Must stay identical to the
 * serializer that produced kalimba-entry.golden.ts: comments dropped; Vue/Angular
 * attributes (data-v-*, _ngcontent*, _nghost*, ng-reflect-*, ng-version), xmlns and alt
 * dropped; class names sorted and an empty class dropped; attributes sorted by name;
 * whitespace in text collapsed and trimmed, empty text dropped; old notation image URLs
 * rewritten from .../assets/notation/<file> to notation/<file>.
 */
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

describe('kalimba entry: DOM parity with the old KalimbaEntry', () => {
  it('has a golden for every fixture and a fixture for every golden', () => {
    expect(Object.keys(OLD_KALIMBA_ENTRY_DOM).sort()).toEqual(
      ENTRY_FIXTURES.map((f) => f.name).sort(),
    );
  });

  for (const f of ENTRY_FIXTURES) {
    it(`renders "${f.name}" with the same DOM as the old app`, () => {
      const fixture = TestBed.createComponent(KalimbaEntry);
      fixture.componentRef.setInput('entry', f.entry);
      if (f.noLyrics) fixture.componentRef.setInput('noLyrics', true);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      const roots = Array.from(host.children);
      expect(roots.map((r) => r.className)).toEqual(['entry']);
      expect(canonicalEntryDom(roots[0]).trim()).toBe(OLD_KALIMBA_ENTRY_DOM[f.name].trim());
    });
  }
});
