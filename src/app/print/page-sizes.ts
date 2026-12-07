// Ported from the old app's src/print/pageSizes.js (milestone 1, feature 6).
// Spec: docs/milestones/01-song-list-and-score-viewer/06-row-layout.md

export type PrintSize = 'a4' | 'a5';

export const DEFAULT_ROW_LENGTH: Record<PrintSize, number> = { a4: 5, a5: 4 };

// Rows on the first page of a score, ported from the old pageSizes.js.
export const FIRST_PAGE_ROWS: Record<PrintSize, number> = { a4: 7, a5: 5 };
