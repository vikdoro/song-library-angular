// Milestone 2, feature 13 "Octave up and down": moving every note of a song by an octave.
// Spec: docs/milestones/02-editor/13-octave-up-and-down.md
import type { NoteName, Song } from '../music/types';

export type OctaveDirection = 'up' | 'down';

type OctaveMap = Partial<Record<NoteName, NoteName>>;

const up: OctaveMap = {
  c: 'c1',
  d: 'd1',
  e: 'e1',
  f: 'f1',
  g: 'g1',
  a: 'a1',
  b: 'b1',
  c1: 'c2',
  d1: 'd2',
  e1: 'e2',
};
const down: OctaveMap = Object.fromEntries(Object.entries(up).map(([from, to]) => [to, from]));
const MAPS: Record<OctaveDirection, OctaveMap> = { up, down };

/** Every non-rest note of `song` has a tine one octave `direction`, and there is at least one. */
export function canShiftOctave(song: Song, direction: OctaveDirection): boolean {
  const notes = song.entries.flatMap((entry) => entry.notes).filter((n) => n.note !== 'rest');
  return notes.length > 0 && notes.every((n) => n.note in MAPS[direction]);
}

/** `song` with every non-rest note moved one octave `direction`; `song` itself when it can't. */
export function shiftOctave(song: Song, direction: OctaveDirection): Song {
  if (!canShiftOctave(song, direction)) return song;
  const map = MAPS[direction];
  const entries = song.entries.map((entry) => ({
    ...entry,
    // Only rests are missing from the map here.
    notes: entry.notes.map((n) => (n.note === 'rest' ? n : { ...n, note: map[n.note]! })),
  }));
  return { ...song, entries };
}
