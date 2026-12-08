// Milestone 2, feature 7 "Insert and delete entries": pure edits of a song's entry list.
// Spec: docs/milestones/02-editor/07-insert-and-delete-entries.md
import type { Entry, Song } from '../music/types';

/** The entry the old editor inserts: a quarter rest. A new object on every call. */
export function restEntry(): Entry {
  return { notes: [{ note: 'rest', time: 'fourthRest' }] };
}

/**
 * `song` with a quarter rest inserted before `entries[index]` (`index === entries.length`
 * appends), and its phrase ends moved with their entries. `song` itself for any other index.
 */
export function insertEntry(song: Song, index: number): Song {
  if (!Number.isInteger(index) || index < 0 || index > song.entries.length) return song;
  const entries = [...song.entries.slice(0, index), restEntry(), ...song.entries.slice(index)];
  return withPhrases({ ...song, entries }, (ends) => ends.map((p) => (p >= index ? p + 1 : p)));
}

/**
 * `song` without `entries[index]`, and its phrase ends moved with their entries. `song` itself
 * when there is no such entry or it is the only one.
 */
export function deleteEntry(song: Song, index: number): Song {
  const count = song.entries.length;
  if (!Number.isInteger(index) || index < 0 || index >= count || count === 1) return song;
  const entries = song.entries.filter((_, i) => i !== index);
  return withPhrases({ ...song, entries }, (ends) => {
    const moved = ends.map((p) => (p >= index ? p - 1 : p)).filter((p) => p >= 0);
    return [...new Set(moved)];
  });
}

// `phrases` holds the index of each phrase's last entry. Missing or empty ones stay as they are,
// and the key goes when the last end does.
function withPhrases(song: Song, move: (ends: number[]) => number[]): Song {
  if (!song.phrases?.length) return song;
  const phrases = move(song.phrases);
  if (phrases.length) return { ...song, phrases };
  const without = { ...song };
  delete without.phrases;
  return without;
}
