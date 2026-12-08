// Milestone 2, feature 6 "Unsaved changes guard": asks before a navigation drops unsaved changes.
// Spec: docs/milestones/02-editor/06-unsaved-changes-guard.md
import type { ActivatedRouteSnapshot, CanDeactivateFn } from '@angular/router';

/** A page that may hold unsaved changes. */
export interface LeaveGuarded {
  /** May the page be left for a route whose song key is `nextKey` (null: not a song page)? */
  canLeave(nextKey: string | null): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<LeaveGuarded> = (
  component,
  current,
  _state,
  next,
) => component.canLeave(nextSongKey(next.root, current));

/** The song key of the next state, or null when it is not on the current (song) route. */
function nextSongKey(root: ActivatedRouteSnapshot, current: ActivatedRouteSnapshot): string | null {
  // The app has only primary outlets, so the tree is a single chain.
  for (let route: ActivatedRouteSnapshot | null = root; route; route = route.firstChild) {
    if (route.routeConfig === current.routeConfig) return route.paramMap.get('key');
  }
  return null;
}
