// Milestone 2, feature 11 "Apply, clear and shift lyrics": the syllabifier.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
// Splits lyrics into one sung syllable per note: rule-based for Hungarian, hyphen patterns for
// English. Ported from the old src/lyrics/syllabify.ts.
import hyphenEn from 'hyphen/en';

export type LyricsLang = 'hu' | 'en';

const HU_VOWELS = new Set('aáeéiíoóöőuúüű');
const HU_DIGRAPHS = ['cs', 'dz', 'gy', 'ly', 'ny', 'sz', 'ty', 'zs'];
const LETTER = /\p{L}/u;

interface Unit {
  text: string;
  vowel: boolean;
}

function nextUnitLength(text: string, i: number): number {
  const lower = text.slice(i, i + 3).toLowerCase();
  if (lower === 'dzs') return 3;
  if (HU_DIGRAPHS.includes(lower.slice(0, 2))) return 2;
  return 1;
}

function tokenizeHu(text: string): Unit[] {
  const units: Unit[] = [];
  let i = 0;
  while (i < text.length) {
    const len = nextUnitLength(text, i);
    const unit = text.slice(i, i + len);
    units.push({ text: unit, vowel: len === 1 && HU_VOWELS.has(unit.toLowerCase()) });
    i += len;
  }
  return units;
}

// Unit indices where a new syllable starts (after the first): between two vowels with
// consonants in between, the last consonant goes to the next syllable.
function syllableStarts(units: Unit[]): number[] {
  const nuclei = units.map((u, i) => (u.vowel ? i : -1)).filter((i) => i >= 0);
  const starts: number[] = [];
  for (let n = 1; n < nuclei.length; n++) {
    const gap = nuclei[n] - nuclei[n - 1] - 1;
    starts.push(gap === 0 ? nuclei[n] : nuclei[n] - 1);
  }
  return starts;
}

function syllabifySegment(segment: string): string[] {
  if (!segment) return [];
  const units = tokenizeHu(segment);
  const syllables: string[] = [];
  let from = 0;
  for (const start of [...syllableStarts(units), units.length]) {
    syllables.push(
      units
        .slice(from, start)
        .map((u) => u.text)
        .join(''),
    );
    from = start;
  }
  return syllables;
}

function splitEdges(word: string): [string, string, string] {
  const chars = Array.from(word);
  let first = 0;
  while (first < chars.length && !LETTER.test(chars[first])) first++;
  let last = chars.length;
  while (last > first && !LETTER.test(chars[last - 1])) last--;
  return [
    chars.slice(0, first).join(''),
    chars.slice(first, last).join(''),
    chars.slice(last).join(''),
  ];
}

export function syllabifyHuWord(word: string): string[] {
  if (!word) return [];
  const [prefix, core, suffix] = splitEdges(word);
  if (!core) return [word];
  const segments = core.split('-');
  const syllables: string[] = [];
  segments.forEach((segment, i) => {
    syllables.push(...syllabifySegment(segment));
    if (i < segments.length - 1) {
      if (syllables.length) syllables[syllables.length - 1] += '-';
      else syllables.push('-');
    }
  });
  syllables[0] = prefix + syllables[0];
  syllables[syllables.length - 1] += suffix;
  return syllables;
}

function markContinuations(parts: string[], hardHyphenStays: boolean): string[] {
  return parts.map((part, i) => {
    if (i === parts.length - 1) return part;
    return hardHyphenStays && part.endsWith('-') ? part : `${part} -`;
  });
}

export function lyricsLineToSyllables(line: string, lang: LyricsLang): string[] {
  if (lang === 'en') {
    const words = hyphenEn.hyphenateSync(line).split(/\s+/).filter(Boolean);
    return words.flatMap((word) => markContinuations(word.split('\u00AD'), false));
  }
  const words = line.split(/\s+/).filter(Boolean);
  return words.flatMap((word) => markContinuations(syllabifyHuWord(word), true));
}

function asLyricsLang(value: string | undefined): LyricsLang | undefined {
  return value === 'hu' || value === 'en' ? value : undefined;
}

export function lyricsLangFor(
  locale: string | undefined,
  fallback: string | undefined,
): LyricsLang {
  return asLyricsLang(locale) ?? asLyricsLang(fallback) ?? 'hu';
}
