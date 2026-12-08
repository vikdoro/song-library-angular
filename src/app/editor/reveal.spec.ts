// Milestone 2, feature 11 "Apply, clear and shift lyrics": scrolling the syllable field between the
// sticky header and the panel. Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
import { REVEAL_MARGIN, revealOffset } from './reveal';

const box = (top: number, height = 18) => ({ top, bottom: top + height });

describe('revealOffset', () => {
  it('keeps 8 px to spare', () => {
    expect(REVEAL_MARGIN).toBe(8);
  });

  it('is 0 when the box is already between the header and the panel, with room to spare', () => {
    expect(revealOffset(box(208), 200, 400)).toBe(0);
    expect(revealOffset(box(374), 200, 400)).toBe(0);
    expect(revealOffset(box(300), 0, 667)).toBe(0);
  });

  it('scrolls up when the box is under or too close to the header', () => {
    expect(revealOffset(box(100), 200, 400)).toBe(-108);
    expect(revealOffset(box(205), 200, 400)).toBe(-3);
    expect(revealOffset(box(-50), 300, 600)).toBe(-358);
  });

  it('scrolls down when the box is behind or too close to the panel', () => {
    expect(revealOffset(box(500), 200, 400)).toBe(126);
    expect(revealOffset(box(380), 200, 400)).toBe(6);
    expect(revealOffset(box(900), 145, 333)).toBe(593);
  });

  it('puts the top of the box in view when the space is too small for all of it', () => {
    // 20 px between header and panel: aligning the bottom would hide the top under the header.
    expect(revealOffset(box(500, 18), 300, 320)).toBe(192);
    expect(revealOffset(box(100, 18), 300, 320)).toBe(-208);
  });
});
