// Ported from the old app's src/print/layout.ts (milestone 1, feature 6).
// Spec: docs/milestones/01-song-list-and-score-viewer/06-row-layout.md
import type { Entry, Row, Song } from '../music/types';
import { DEFAULT_ROW_LENGTH } from './page-sizes';
import type { PrintSize } from './page-sizes';

export type { PrintSize } from './page-sizes';

// Tine layout: 17 notes ordered outward from middle C at index 8
export const TINE_NOTES: string[] = [
  'd2',
  'b1',
  'g1',
  'e1',
  'c1',
  'a',
  'f',
  'd',
  'c',
  'e',
  'g',
  'b',
  'd1',
  'f1',
  'a1',
  'c2',
  'e2',
];

function isLeftSide(noteName: string): boolean {
  const mid = TINE_NOTES.indexOf('c');
  const idx = TINE_NOTES.indexOf(noteName);
  return idx >= 0 && idx < mid;
}

const DURATIONS: Record<string, number> = {
  full: 4,
  half: 2,
  dottedHalf: 3,
  fourth: 1,
  dottedFourth: 1.5,
  eighth: 0.5,
  dottedEighth: 0.75,
  sixteenth: 0.25,
  halfRest: 2,
  dottedHalfRest: 3,
  fourthRest: 1,
  dottedFourthRest: 1.5,
  eighthRest: 0.5,
};

type MakeEntry = (idx: number) => Entry;

const isRest = (e: Entry) => e.notes.every((n) => n.note === 'rest');
const rowWeight = (row: Entry[][]) => row.reduce((s, g) => s + (g.every(isRest) ? 0.5 : 1), 0);

// Find bar boundary positions using time signature
function findBarEnds(song: Song): Set<number> {
  const [beatMeasureNum, beatUnitNum] = song.time.split('/').map(Number);
  const normalizationFactor = 4 / beatUnitNum;
  const barEndIndices = new Set<number>();
  let currentBeats = 0;

  for (let i = 0; i < song.entries.length; i++) {
    const rawDuration = DURATIONS[song.entries[i].notes[0].time] ?? 1;
    currentBeats += rawDuration / normalizationFactor;

    if (currentBeats >= beatMeasureNum || song.entries[i].endsBar) {
      barEndIndices.add(i);
      currentBeats = 0;
    }
  }
  return barEndIndices;
}

const playedNotes = (e: Entry) => e.notes.filter((n) => n.note !== 'rest');

// Side for a run of solo middle C entries, chosen from the first played note after the run
function middleCRunSide(
  entries: Entry[],
  start: number,
): { run: number[]; side: 'left' | 'right' } {
  const run = [start];
  let side: 'left' | 'right' = 'right';
  for (let j = start + 1; j < entries.length; j++) {
    const nextPlayed = playedNotes(entries[j]);
    if (nextPlayed.length === 1 && nextPlayed[0].note === 'c') {
      run.push(j);
    } else if (nextPlayed.length > 0) {
      side = isLeftSide(nextPlayed[0].note) ? 'right' : 'left';
      break;
    }
  }
  return { run, side };
}

// Pre-compute middleCSide for entries with solo middle C
function assignMiddleCSides(entries: Entry[]): Record<number, 'left' | 'right'> {
  const middleCSides: Record<number, 'left' | 'right'> = {};
  for (let i = 0; i < entries.length; i++) {
    if (middleCSides[i]) continue; // already assigned as part of a consecutive run
    const played = playedNotes(entries[i]);
    if (played.length === 1 && played[0].note === 'c') {
      const { run, side } = middleCRunSide(entries, i);
      for (const idx of run) middleCSides[idx] = side;
    }
  }
  return middleCSides;
}

// Editing mode: one bar per row
function editingRows(count: number, barEndIndices: Set<number>, makeEntry: MakeEntry): Row[] {
  const result: Row[] = [];
  let currentRow: Entry[][] = [];
  for (let i = 0; i < count; i++) {
    currentRow.push([makeEntry(i)]);
    if (barEndIndices.has(i)) {
      result.push(currentRow);
      currentRow = [];
    }
  }
  if (currentRow.length > 0) result.push(currentRow);
  return result;
}

// Split at forcedRowStart into sections of entry indices
function splitSections(entries: Entry[], size: PrintSize): number[][] {
  const sections: number[][] = [];
  let section: number[] = [];
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].forcedRowStart?.includes(size) && section.length > 0) {
      sections.push(section);
      section = [];
    }
    section.push(i);
  }
  if (section.length > 0) sections.push(section);
  return sections;
}

function groupBars(sec: number[], barEndIndices: Set<number>): number[][] {
  const bars: number[][] = [];
  let bar: number[] = [];
  for (const idx of sec) {
    bar.push(idx);
    if (barEndIndices.has(idx)) {
      bars.push(bar);
      bar = [];
    }
  }
  if (bar.length > 0) bars.push(bar);
  return bars;
}

interface PackContext {
  entries: Entry[];
  barEndIndices: Set<number>;
  rowLength: number;
  breakAfterBar: boolean;
  makeEntry: MakeEntry;
}

// Pack whole bars into rows, starting a new row when the next bar would overflow
function packByBar(sec: number[], ctx: PackContext): Row[] {
  const { entries, barEndIndices, rowLength, makeEntry } = ctx;
  const idxWeight = (indices: number[]) =>
    indices.reduce((s, i) => s + (isRest(entries[i]) ? 0.5 : 1), 0);
  const packed: Row[] = [];
  let currentRow: Entry[][] = [];
  for (const b of groupBars(sec, barEndIndices)) {
    if (currentRow.length > 0 && rowWeight(currentRow) + idxWeight(b) > rowLength) {
      packed.push(currentRow);
      currentRow = [];
    }
    for (const idx of b) currentRow.push([makeEntry(idx)]);
  }
  if (currentRow.length > 0) packed.push(currentRow);
  return packed;
}

// Pack entries into rows ignoring bar lines
function packByEntry(sec: number[], rowLength: number, makeEntry: MakeEntry): Row[] {
  const packed: Row[] = [];
  let currentRow: Entry[][] = [];
  for (const idx of sec) {
    if (rowWeight(currentRow) >= rowLength) {
      packed.push(currentRow);
      currentRow = [];
    }
    currentRow.push([makeEntry(idx)]);
  }
  if (currentRow.length > 0) packed.push(currentRow);
  return packed;
}

// Split any oversized rows evenly
function splitOversized(packed: Row[], rowLength: number): Row[] {
  const split: Row[] = [];
  for (const row of packed) {
    const weight = rowWeight(row);
    if (weight <= rowLength) {
      split.push(row);
      continue;
    }
    const numSplits = Math.ceil(weight / rowLength);
    const base = Math.floor(row.length / numSplits);
    const extra = row.length % numSplits;
    let pos = 0;
    for (let r = 0; r < numSplits; r++) {
      const chunk = base + (r < extra ? 1 : 0);
      split.push(row.slice(pos, pos + chunk));
      pos += chunk;
    }
  }
  return split;
}

// Pull short rows into the previous row when the combined weight still fits
function mergeShort(split: Row[], rowLength: number): Row[] {
  const merged: Row[] = [];
  for (const row of split) {
    const last = merged[merged.length - 1];
    if (last && rowWeight(last) + rowWeight(row) <= rowLength) {
      merged[merged.length - 1] = [...last, ...row];
    } else {
      merged.push(row);
    }
  }
  return merged;
}

// Steps 2–4 for one section: pack bars, split oversize rows, then merge.
// Confined to the section so we never merge across a forcedRowStart.
function packSection(sec: number[], ctx: PackContext): Row[] {
  const packed = ctx.breakAfterBar
    ? packByBar(sec, ctx)
    : packByEntry(sec, ctx.rowLength, ctx.makeEntry);
  return mergeShort(splitOversized(packed, ctx.rowLength), ctx.rowLength);
}

export function computeRows(
  song: Song,
  opts: { size: PrintSize; editing?: boolean },
): { rows: Row[]; barEndIndices: Set<number> } {
  const { size, editing = false } = opts;
  const rowLength = song.rowLength ?? DEFAULT_ROW_LENGTH[size];
  const barEndIndices = findBarEnds(song);
  const middleCSides = assignMiddleCSides(song.entries);

  const makeEntry = (idx: number): Entry => {
    const entry: Entry = { ...song.entries[idx] };
    if (middleCSides[idx]) entry.middleCSide = middleCSides[idx];
    return entry;
  };

  if (editing)
    return { rows: editingRows(song.entries.length, barEndIndices, makeEntry), barEndIndices };

  const ctx: PackContext = {
    entries: song.entries,
    barEndIndices,
    rowLength,
    breakAfterBar: song.breakAfterBar !== false,
    makeEntry,
  };
  const rows = splitSections(song.entries, size).flatMap((sec) => packSection(sec, ctx));
  return { rows, barEndIndices };
}
