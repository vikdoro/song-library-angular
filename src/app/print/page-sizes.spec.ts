// Milestone 1, feature 6 "Row layout".
// The DEFAULT_ROW_LENGTH case of the old app's tests/pageSizes.test.ts. The rest of that
// file (page geometry, first-page rows, content box) belongs to milestone 5.
// Spec: docs/milestones/01-song-list-and-score-viewer/06-row-layout.md
import { DEFAULT_ROW_LENGTH } from './page-sizes';

describe('page sizes', () => {
  it('define default row lengths per size', () => {
    expect(DEFAULT_ROW_LENGTH).toEqual({ a4: 5, a5: 4 });
  });
});
