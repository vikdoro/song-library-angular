// Milestone 2, feature 9 "Song details": pure edits of the song-level fields.
// Spec: docs/milestones/02-editor/09-song-details.md
import type { Song } from '../music/types';

/** The boolean song fields that have a default and may be left out. */
export type DefaultedFlag = 'breakAfterBar' | 'parked';

/** The single-choice song fields picked from chips. */
export type ChoiceField = 'origin' | 'locale';

const FLAG_DEFAULTS: Record<DefaultedFlag, boolean> = { breakAfterBar: true, parked: false };

/** `title` set to `title` as typed. */
export function setTitle(song: Song, title: string): Song {
  return { ...song, title };
}

/** `N/N` with both numbers above zero, ignoring surrounding spaces. */
export function isTimeSignature(value: string): boolean {
  const match = /^(\d+)\/(\d+)$/.exec(value.trim());
  return !!match && Number(match[1]) > 0 && Number(match[2]) > 0;
}

/** `time` set to the trimmed value, or `null` when it is not a time signature. */
export function setTime(song: Song, value: string): Song | null {
  return isTimeSignature(value) ? { ...song, time: value.trim() } : null;
}

/** `rowLength` from a field value: blank removes it, a positive integer sets it, else `null`. */
export function setRowLength(song: Song, value: string): Song | null {
  const text = value.trim();
  if (text === '') return omit(song, 'rowLength');
  return /^\d+$/.test(text) && Number(text) > 0 ? { ...song, rowLength: Number(text) } : null;
}

/** `bpm` from a field value: blank removes it, a positive number sets it, else `null`. */
export function setBpm(song: Song, value: string): Song | null {
  const text = value.trim();
  if (text === '') return omit(song, 'bpm');
  const bpm = Number(text);
  return Number.isFinite(bpm) && bpm > 0 ? { ...song, bpm } : null;
}

/** `published` set to `value`. */
export function setPublished(song: Song, value: boolean): Song {
  return { ...song, published: value };
}

/**
 * `breakAfterBar` (default `true`) or `parked` (default `false`) set to `value`. The default is
 * written only when `saved` has it written; otherwise the key is left out.
 */
export function setDefaultedFlag(
  song: Song,
  field: DefaultedFlag,
  value: boolean,
  saved: Song,
): Song {
  if (value !== FLAG_DEFAULTS[field] || saved[field] === value) return { ...song, [field]: value };
  return omit(song, field);
}

/** The song has `tag`, ignoring case. */
export function hasTag(song: Song, tag: string): boolean {
  return !!song.tags?.some((own) => sameText(own, tag));
}

/** Removes every tag equal to `tag` ignoring case, or appends `tag`. An empty list is left out. */
export function toggleTag(song: Song, tag: string): Song {
  const tags = song.tags ?? [];
  const next = hasTag(song, tag) ? tags.filter((own) => !sameText(own, tag)) : [...tags, tag];
  return next.length ? { ...song, tags: next } : omit(song, 'tags');
}

/** `song[field]` equals `value`, ignoring case. */
export function hasChoice(song: Song, field: ChoiceField, value: string): boolean {
  const own = song[field];
  return own !== undefined && sameText(own, value);
}

/** Removes `field` when it equals `value` ignoring case, otherwise sets it to `value`. */
export function toggleChoice(song: Song, field: ChoiceField, value: string): Song {
  return hasChoice(song, field, value) ? omit(song, field) : { ...song, [field]: value };
}

/**
 * The chips to show: `known` in order, then each value of `extras` that is not blank and not
 * already listed (ignoring case), in order of first appearance.
 */
export function chipList(
  known: readonly string[],
  extras: readonly (string | undefined)[],
): string[] {
  const chips = [...known];
  for (const extra of extras) {
    if (extra?.trim() && !chips.some((chip) => sameText(chip, extra))) chips.push(extra);
  }
  return chips;
}

function sameText(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

/** A copy of `song` without `key`. */
function omit(song: Song, key: keyof Song): Song {
  return Object.fromEntries(
    Object.entries(song).filter(([name]) => name !== key),
  ) as unknown as Song;
}
