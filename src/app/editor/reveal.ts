// Milestone 2, feature 11 "Apply, clear and shift lyrics": how far to scroll so the syllable field
// shows between the sticky header and the panel.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md

/** Space kept between the field and the header or the panel, in px. */
export const REVEAL_MARGIN = 8;

/** How far to scroll so `box` shows between `top` and `bottom` (viewport px); 0 when it does. */
export function revealOffset(
  box: { top: number; bottom: number },
  top: number,
  bottom: number,
): number {
  const toTop = box.top - top - REVEAL_MARGIN;
  if (toTop < 0) return toTop;
  const below = box.bottom - bottom + REVEAL_MARGIN;
  // Never so far that the top goes under the header.
  return below > 0 ? Math.min(below, toTop) : 0;
}
