// Milestone 2, feature 14 "Create and delete songs": a new song's document and its key.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import type { Song } from './types';

/** The old app's key style: accents dropped, lower case, runs of other characters as `-`. */
export function slugifyKey(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** `base` when it is free, else `base-2`, `base-3`, … the first one not in `taken`. */
export function uniqueKey(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const wanted = base || 'song';
  let key = wanted;
  for (let n = 2; used.has(key); n++) key = `${wanted}-${n}`;
  return key;
}

/** The document of a new song, as the old app's createSong wrote it. */
export function newSong(title: string): Song {
  const trimmed = title.trim();
  return {
    title: trimmed,
    key: slugifyKey(trimmed) || 'song',
    time: '4/4',
    isChristmas: false,
    published: false,
    entries: [{ notes: [{ note: 'c1', time: 'fourth' }] }],
  };
}
