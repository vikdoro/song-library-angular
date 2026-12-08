// Milestone 1, feature 8 "Score page": framework-free logic of the old read-only score.
// Spec: docs/milestones/01-song-list-and-score-viewer/08-score-page.md
import type { Entry, Song } from '../music/types';
import { computeRows } from '../print/layout';
import type { PrintSize } from '../print/layout';
import { FIRST_PAGE_ROWS } from '../print/page-sizes';

/** One entry of a row, with the signs drawn around it. */
export interface ScoreEntryView {
  entry: Entry;
  /** The entry's position in `song.entries` (milestone 2, feature 3). */
  index: number;
  /** `.start-repeat-sign` before the entry. */
  startsRepeat: boolean;
  /** `.end-repeat-sign` after the entry (instead of a bar line). */
  endsRepeat: boolean;
  /** `.bar-divider-container` after the entry. */
  barDivider: boolean;
  /** `.second-bar-divider` inside that container: the final double bar. */
  finalDoubleBar: boolean;
}

export interface ScoreRowView {
  /** `.first-page-row`: the row index is below FIRST_PAGE_ROWS[size]. */
  firstPage: boolean;
  /** A `.first-page-break` goes right before this row: index === FIRST_PAGE_ROWS[size]. */
  pageBreakBefore: boolean;
  /** The `.time` signature is drawn in this row (the first one only). */
  showTime: boolean;
  entries: ScoreEntryView[];
}

/** `a5` when the `size` query parameter is `a5` in any case, otherwise `a4`. */
export function printSizeFromQuery(value: string | null | undefined): PrintSize {
  return value?.toLowerCase() === 'a5' ? 'a5' : 'a4';
}

/** The old beatMeasure / beatUnit: the parts of `time` around the first `/`, null when empty. */
export function timeSignature(time: string): { measure: string | null; unit: string | null } {
  const [measure, unit] = time.split('/');
  return { measure: measure || null, unit: unit || null };
}

/** The old verseGroups: verses grouped into blocks of about four lines. */
export function verseGroups(verses: readonly string[]): string[][] {
  const lineCount = (verse: string) => verse.split('\n').length;
  const groupLines = (group: string[]) => group.reduce((sum, verse) => sum + lineCount(verse), 0);
  const groups: string[][] = [];
  let current: string[] = [];
  let currentLines = 0;

  for (const verse of verses) {
    const lines = lineCount(verse);
    if (current.length > 0 && currentLines + lines > 8) {
      groups.push(current);
      current = [];
      currentLines = 0;
    }
    current.push(verse);
    currentLines += lines;
    if (currentLines >= 4) {
      groups.push(current);
      current = [];
      currentLines = 0;
    }
  }
  if (current.length > 0) groups.push(current);

  // If the trailing group is too small, move verses from the previous one to bring it up to 4 lines
  if (groups.length >= 2) {
    const last = groups[groups.length - 1];
    if (groupLines(last) < 4) {
      const prev = groups[groups.length - 2];
      while (prev.length > 1) {
        if (groupLines(last) + lineCount(prev[prev.length - 1]) > 4) break;
        last.unshift(prev.pop()!);
      }
    }
  }
  return groups;
}

/** The rows of the score at `size`, from computeRows. */
// `editing` (one bar per row) is milestone 2, feature 3.
// Spec: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
export function scoreRows(
  song: Song,
  size: PrintSize,
  options: { editing?: boolean } = {},
): ScoreRowView[] {
  const { rows, barEndIndices } = computeRows(song, { size, editing: options.editing });
  const firstPageRows = FIRST_PAGE_ROWS[size];
  let flatIndex = 0;

  return rows.map((row, rowIndex) => ({
    firstPage: rowIndex < firstPageRows,
    pageBreakBefore: rowIndex === firstPageRows,
    showTime: rowIndex === 0,
    entries: row.map((bar, barIndex): ScoreEntryView => {
      // Every bar of a row holds one entry.
      const entry = bar[0];
      const index = flatIndex++;
      const barEnd = barEndIndices.has(index);
      const endsRepeat = !!entry.endsRepeat;
      const barDivider = !endsRepeat && barEnd;
      const last = rowIndex === rows.length - 1 && barIndex === row.length - 1;
      return {
        entry,
        index,
        startsRepeat: !!entry.startsRepeat,
        endsRepeat,
        barDivider,
        finalDoubleBar: barDivider && last,
      };
    }),
  }));
}
