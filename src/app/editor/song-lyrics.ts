// Milestone 2, feature 11 "Apply, clear and shift lyrics": the song-wide lyric edits.
// Spec: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
import { LyricsLang, lyricsLineToSyllables } from '../lyrics/syllabify';
import type { ThumbNote, Song } from '../music/types';

/** The note with that lyric, or without the `lyrics` key when there is none. */
function withLyrics(note: ThumbNote, lyrics: string | undefined): ThumbNote {
  const next = { ...note };
  if (lyrics === undefined) delete next.lyrics;
  else next.lyrics = lyrics;
  return next;
}

/** A new song with every note replaced by `edit(note)`. */
function mapNotes(song: Song, edit: (note: ThumbNote) => ThumbNote): Song {
  return {
    ...song,
    entries: song.entries.map((entry) => ({ ...entry, notes: entry.notes.map(edit) })),
  };
}

/** Puts `lyrics[i]` on the i-th non-rest note; rests are left as they are. */
function setNoteLyrics(song: Song, lyrics: readonly (string | undefined)[]): Song {
  let i = 0;
  return mapNotes(song, (note) => (note.note === 'rest' ? note : withLyrics(note, lyrics[i++])));
}

function nonRestNotes(notes: readonly ThumbNote[]): ThumbNote[] {
  return notes.filter((note) => note.note !== 'rest');
}

/** One syllable per non-rest note, in order; the notes left over lose theirs. */
export function applyLyrics(song: Song, text: string, lang: LyricsLang): Song {
  if (!text.trim()) return song;
  const syllables = text
    .split(/\n/)
    .filter((line) => line.trim())
    .flatMap((line) => lyricsLineToSyllables(line, lang));
  return setNoteLyrics(song, syllables);
}

/** Removes the lyric of every note, rests included. */
export function clearLyrics(song: Song): Song {
  return mapNotes(song, (note) => withLyrics(note, undefined));
}

/**
 * Moves the lyrics of the non-rest notes, from the first one of entry `index` onwards, as `move`
 * says. The same song when that entry has no such note.
 */
function shiftFrom(
  song: Song,
  index: number,
  move: (lyrics: (string | undefined)[]) => (string | undefined)[],
): Song {
  const entry = song.entries[index];
  if (!entry || !nonRestNotes(entry.notes).length) return song;
  const start = nonRestNotes(song.entries.slice(0, index).flatMap((e) => e.notes)).length;
  const lyrics = nonRestNotes(song.entries.flatMap((e) => e.notes)).map((note) => note.lyrics);
  return setNoteLyrics(song, [...lyrics.slice(0, start), ...move(lyrics.slice(start))]);
}

/** Each note takes the previous one's lyric; the first is left without, the last lyric is lost. */
export function shiftLyricsForward(song: Song, index: number): Song {
  return shiftFrom(song, index, (lyrics) => [undefined, ...lyrics.slice(0, -1)]);
}

/** Each note takes the next one's lyric; the last note is left without. */
export function shiftLyricsBackward(song: Song, index: number): Song {
  return shiftFrom(song, index, (lyrics) => [...lyrics.slice(1), undefined]);
}
