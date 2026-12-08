// Milestone 2, feature 14 "Create and delete songs": opens a new song straight in the editor.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import { Injectable } from '@angular/core';

/** Remembers which song the score page should open in edit mode, once. */
@Injectable({ providedIn: 'root' })
export class EditRequest {
  private requested: string | null = null;

  /** The score page for `key` opens in edit mode the next time it loads that song. */
  request(key: string): void {
    this.requested = key;
  }

  /** True when `key` was requested. Clears the request either way. */
  take(key: string): boolean {
    const requested = this.requested === key;
    this.requested = null;
    return requested;
  }
}
