// Milestone 1, feature 7 "Entry rendering": the framework-free logic of the old
// KalimbaEntry.vue. Spec: docs/milestones/01-song-list-and-score-viewer/07-entry-rendering.md
import { Entry, NoteTime, ThumbNote } from '../../music/types';
import { TINE_NOTES } from '../../print/layout';

/** Notation image per note time, relative to the app base (files in public/notation/). */
export const NOTATION_SRC: Record<NoteTime, string> = {
  full: 'notation/full.svg',
  half: 'notation/half.svg',
  dottedHalf: 'notation/dotted-half.svg',
  fourth: 'notation/fourth.svg',
  dottedFourth: 'notation/dotted-fourth.svg',
  eighth: 'notation/eighth.svg',
  dottedEighth: 'notation/dotted-eighth.svg',
  sixteenth: 'notation/sixteenth.svg',
  halfRest: 'notation/half-rest.svg',
  dottedHalfRest: 'notation/dotted-half-rest.svg',
  fourthRest: 'notation/fourth-rest.svg',
  dottedFourthRest: 'notation/dotted-fourth-rest.svg',
  eighthRest: 'notation/eighth-rest.svg',
};

/** Index of middle C in TINE_NOTES. */
export const MIDDLE_C_INDEX = 8;

const REST_TIME_MAP: Partial<Record<NoteTime, NoteTime>> = {
  half: 'halfRest',
  dottedHalf: 'dottedHalfRest',
  fourth: 'fourthRest',
  dottedFourth: 'dottedFourthRest',
  eighth: 'eighthRest',
  halfRest: 'halfRest',
  dottedHalfRest: 'dottedHalfRest',
  fourthRest: 'fourthRest',
  dottedFourthRest: 'dottedFourthRest',
  eighthRest: 'eighthRest',
};

const NUMBERS: Record<string, string> = {
  c: '1',
  d: '2',
  e: '3',
  f: '4',
  g: '5',
  a: '6',
  b: '7',
};

export function isRest(entry: Entry): boolean {
  return entry.notes.length === 0 || entry.notes[0].note === 'rest';
}

export function activeNotes(entry: Entry): string[] {
  return entry.notes.map((n) => n.note).filter((n) => n !== 'rest');
}

function isLeftSide(note: string): boolean {
  const idx = TINE_NOTES.indexOf(note);
  return idx >= 0 && idx < MIDDLE_C_INDEX;
}

export function leftThumbs(entry: Entry): ThumbNote[] {
  const played = entry.notes.filter((n) => n.note !== 'rest');
  if (played.length === 0) return [];
  if (played.length === 1 && played[0].note === 'c') {
    return entry.middleCSide === 'left' ? played : [];
  }
  return played.filter((n) => {
    if (n.note === 'c') {
      const others = played.filter((p) => p.note !== 'c');
      return others.some((p) => !isLeftSide(p.note));
    }
    return isLeftSide(n.note);
  });
}

export function rightThumbs(entry: Entry): ThumbNote[] {
  const played = entry.notes.filter((n) => n.note !== 'rest');
  if (played.length === 0) return [];
  if (played.length === 1 && played[0].note === 'c') {
    return entry.middleCSide !== 'left' ? played : [];
  }
  return played.filter((n) => {
    if (n.note === 'c') {
      const others = played.filter((p) => p.note !== 'c');
      return others.some((p) => isLeftSide(p.note));
    }
    return !isLeftSide(n.note);
  });
}

export function isGlissando(thumbNotes: ThumbNote[]): boolean {
  if (thumbNotes.length < 2) return false;
  const indices = thumbNotes
    .map((n) => TINE_NOTES.indexOf(n.note))
    .filter((i) => i >= 0)
    .sort((a, b) => a - b);
  for (let i = 1; i < indices.length; i++) {
    if (indices[i] - indices[i - 1] > 1) return false;
  }
  return true;
}

/** The lowest and highest tine of a glissando, by TINE_NOTES order: [first, last]. */
export function glissandoEnds(thumbNotes: ThumbNote[]): [ThumbNote, ThumbNote] {
  const sorted = [...thumbNotes].sort(
    (a, b) => TINE_NOTES.indexOf(a.note) - TINE_NOTES.indexOf(b.note),
  );
  return [sorted[0], sorted[sorted.length - 1]];
}

export function entryLyrics(thumbNotes: ThumbNote[]): string | undefined {
  return thumbNotes.find((n) => n.lyrics)?.lyrics;
}

export function isInRulerSegment(tineIndex: number, active: string[]): boolean {
  return active.some((note) => {
    const activeIdx = TINE_NOTES.indexOf(note);
    if (activeIdx < 0) return false;
    const lo = Math.min(activeIdx, MIDDLE_C_INDEX);
    const hi = Math.max(activeIdx, MIDDLE_C_INDEX);
    return tineIndex >= lo && tineIndex <= hi;
  });
}

export function displayNote(note: string): string {
  return note.replace(/[0-9]/g, '').toUpperCase();
}

export function dotCount(note: string): number {
  const n = parseInt(note[note.length - 1], 10);
  return Number.isNaN(n) ? 0 : n;
}

export function displayNumber(note: string): string {
  const letter = note.replace(/[0-9]/g, '').toLowerCase();
  return NUMBERS[letter] ?? '';
}

/** Image for a note column: NOTATION_SRC[time]. */
export function notationSrc(time: string): string | null {
  return NOTATION_SRC[time as NoteTime] ?? null;
}

/** Image for a rest entry, after the old restTimeMap; null when the entry has no notes. */
export function restNotationSrc(entry: Entry): string | null {
  const time = entry.notes[0]?.time;
  return time ? notationSrc(REST_TIME_MAP[time] ?? time) : null;
}

let preloaded: readonly HTMLImageElement[] | undefined;

/** Starts loading every notation image once per page load; returns the cached images. */
export function preloadNotation(): readonly HTMLImageElement[] {
  preloaded ??= Object.values(NOTATION_SRC).map((src) => {
    const image = new Image();
    image.src = src;
    return image;
  });
  return preloaded;
}
