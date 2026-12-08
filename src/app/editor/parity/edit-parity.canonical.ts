// Milestone 2, feature 15 "Parity check and release": the framework-neutral forms that the edit
// parity goldens are written in. Spec: docs/milestones/02-editor/15-parity-check-and-release.md
//
// No Angular imports: the golden capture script bundles this file with esbuild and runs the same
// functions inside the old app's page, so the old and the new side are serialized by one code.

/** A JSON value with object keys sorted and `undefined` properties left out, 2-space indented. */
export function canonicalJson(value: unknown): string {
  const sort = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map((x) => (x === undefined ? null : sort(x)));
    if (v && typeof v === 'object') {
      return Object.fromEntries(
        Object.keys(v as Record<string, unknown>)
          .filter((k) => (v as Record<string, unknown>)[k] !== undefined)
          .sort()
          .map((k) => [k, sort((v as Record<string, unknown>)[k])]),
      );
    }
    return v;
  };
  return JSON.stringify(sort(value), null, 2);
}

/**
 * A saved song with the one agreed difference in form removed, so old and new can be compared:
 * the old Save always wrote `breakAfterBar`, the new one writes the default (`true`) only when the
 * last saved version had it (feature 9). `breakAfterBar: true` and no key draw the same.
 */
export function normalizeSaved(song: Record<string, unknown>): Record<string, unknown> {
  const out = { ...song };
  if (out['breakAfterBar'] === true) delete out['breakAfterBar'];
  return out;
}

/** Same as canonicalEntryDom() in kalimba-entry.parity.spec.ts (milestone 1, feature 7). */
export function canonicalEntryDom(node: Node, depth = 0): string {
  const pad = '  '.repeat(depth);
  if (node.nodeType === 3) {
    const t = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
    return t ? `${pad}${t}\n` : '';
  }
  if (node.nodeType !== 1) return '';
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
export function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) + s.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}

/** Controls left out of the read-only form: the Edit button (new) and the play button (old). */
const READ_ONLY_CONTROLS = '.title-controls';
/** Editor controls inside the score, left out of the edit-mode form: they are not the score. */
const EDITOR_CONTROLS =
  '.insert-btn-wrap, .entry-delete-btn, .inline-lyrics-input, app-inline-lyrics';
/** State classes left out of the edit-mode form (selection and playback). */
const STATE_CLASSES = ['entry-selected', 'playing', 'is-playing'];

function scoreDom(node: Node, depth: number, editing: boolean): string {
  const pad = '  '.repeat(depth);
  if (node.nodeType === 3) {
    const t = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
    return t ? `${pad}${t}\n` : '';
  }
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  if (el.matches(editing ? EDITOR_CONTROLS : READ_ONLY_CONTROLS)) return '';
  if (el.localName === 'app-kalimba-entry')
    return Array.from(el.childNodes)
      .map((c) => scoreDom(c, depth, editing))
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
      a.name === 'class'
        ? a.value
            .split(/\s+/)
            .filter((c) => c && !(editing && STATE_CLASSES.includes(c)))
            .sort()
            .join(' ')
        : a.value,
    ])
    .filter(([name, v]) => !(name === 'class' && v === ''))
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([name, v]) => ` ${name}="${v}"`)
    .join('');
  const kids = Array.from(el.childNodes)
    .map((c) => scoreDom(c, depth + 1, editing))
    .join('');
  return `${pad}<${el.localName}${attrs}>\n${kids}${pad}</${el.localName}>\n`;
}

/**
 * The read-only score, from `.song-container` down (title, rows, verses), without
 * `.title-controls`. Otherwise as canonicalScoreDom() in score-page.parity.spec.ts (milestone 1,
 * feature 8): `style` and `data-*` dropped, `app-kalimba-entry` transparent, each `.entry`
 * collapsed to `<entry HASH "TEXT">`.
 */
export function canonicalScoreDom(node: Node): string {
  return scoreDom(node, 0, false);
}

/**
 * The edit-mode score, from `.note-container` down: as canonicalScoreDom, without the editor
 * controls ("+", "×", the syllable field) and the selection and playback classes.
 */
export function canonicalEditingDom(node: Node): string {
  return scoreDom(node, 0, true);
}
