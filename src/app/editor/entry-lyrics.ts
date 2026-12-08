// Milestone 2, feature 10 "Inline lyrics": reading and writing an entry's syllable, as the old
// getEditLyrics and setEditLyrics. Spec: docs/milestones/02-editor/10-inline-lyrics.md
import type { Entry } from '../music/types';

/** The entry's syllable: the lyrics of its first note that has any, or `''`. */
export function entrySyllable(entry: Entry): string {
  return entry.notes.find((n) => n.lyrics)?.lyrics ?? '';
}

/** Sets `syllable` on every note of the entry; `undefined` or `''` removes the `lyrics` key. */
export function setEntrySyllable(entry: Entry, syllable: string | undefined): Entry {
  const notes = entry.notes.map((n) => {
    if (syllable) return { ...n, lyrics: syllable };
    const copy = { ...n };
    delete copy.lyrics;
    return copy;
  });
  return { ...entry, notes };
}
