// Milestone 2, feature 12 "Phrase editor": the song's phrases as text, and the edits on them.
// Spec: docs/milestones/02-editor/12-phrase-editor.md
import { LyricsLang, lyricsLineToSyllables } from '../lyrics/syllabify';
import type { Song, ThumbNote } from '../music/types';
import { applyLyrics } from './song-lyrics';

/** A text edit of the phrase box: the new text and where the cursor goes. */
export interface PhraseTextEdit {
  readonly text: string;
  readonly cursor: number;
}

interface PlayedNote {
  readonly note: ThumbNote;
  readonly entryIndex: number;
}

/** Every note but the rests, in order, with the index of its entry. */
function nonRestNotes(song: Song): PlayedNote[] {
  return song.entries.flatMap((entry, entryIndex) =>
    entry.notes.filter((note) => note.note !== 'rest').map((note) => ({ note, entryIndex })),
  );
}

/** The note's syllable; none for a missing one, `''` or `'_'`. */
function syllableOf({ note }: PlayedNote): string | undefined {
  return note.lyrics && note.lyrics !== '_' ? note.lyrics : undefined;
}

/** Records a phrase end, unless it is the one just recorded. */
function addEnd(ends: number[], end: number): void {
  if (ends[ends.length - 1] !== end) ends.push(end);
}

/** The song with those phrases; without the key when there are none. */
function withPhrases(song: Song, phrases: number[]): Song {
  const next = { ...song, phrases };
  if (!phrases.length) delete (next as Song).phrases;
  return next;
}

/** The syllable does not end its word (`'Dash -'`, `'to - '`, `'one-'`). */
export function isSyllableContinuation(syllable: string): boolean {
  const trimmed = syllable.trimEnd();
  return trimmed.endsWith(' -') || (trimmed.length > 1 && trimmed.endsWith('-'));
}

/** The continuation's part of the word: without the `' -'` marker, but with a real hyphen. */
function continuationText(syllable: string): string {
  const trimmed = syllable.trimEnd();
  return trimmed.endsWith(' -') ? trimmed.slice(0, -2) : trimmed;
}

/** One line per phrase: the words built from the non-rest notes' syllables. */
export function phraseText(song: Song): string {
  const notes = nonRestNotes(song);
  const ends = new Set(song.phrases);
  const lines: string[] = [];
  let words: string[] = [];
  let word = '';
  const endWord = () => {
    if (word) words.push(word);
    word = '';
  };

  notes.forEach((played, i) => {
    const syllable = syllableOf(played);
    if (syllable !== undefined) {
      if (isSyllableContinuation(syllable)) {
        word += continuationText(syllable);
      } else {
        word += syllable;
        endWord();
      }
    }
    // A chord's phrase ends after its last note.
    if (ends.has(played.entryIndex) && notes[i + 1]?.entryIndex !== played.entryIndex) {
      endWord();
      lines.push(words.join(' '));
      words = [];
    }
  });

  endWord();
  if (words.length) lines.push(words.join(' '));
  return lines.join('\n');
}

/** The entries a phrase starts on, the first phrase's (entry 0) left out. */
export function phraseStarts(phrases: readonly number[] | undefined): Set<number> {
  return new Set(phrases?.slice(0, -1).map((end) => end + 1));
}

/** "Phrase break before" can change for entry `index`. */
export function canTogglePhraseBreak(song: Song, index: number): boolean {
  if (phraseStarts(song.phrases).has(index)) return true;
  const phrases = song.phrases ?? [];
  return (
    Number.isInteger(index) &&
    index > 0 &&
    index < song.entries.length &&
    !phrases.includes(index - 1) &&
    phrases.some((end) => end >= index - 1)
  );
}

/** Removes the phrase break before entry `index`, or adds one; the same song when it cannot. */
export function togglePhraseBreak(song: Song, index: number): Song {
  if (!canTogglePhraseBreak(song, index)) return song;
  const phrases = [...(song.phrases ?? [])];
  const end = index - 1;
  if (phraseStarts(phrases).has(index)) {
    phrases.splice(phrases.indexOf(end), 1);
  } else {
    const before = phrases.findIndex((other) => other >= end);
    phrases.splice(before, 0, end);
  }
  return withPhrases(song, phrases);
}

/** The phrases that give these lines of the phrase box. */
export function setPhraseLines(song: Song, lines: readonly string[]): Song {
  const notes = nonRestNotes(song);
  if (!notes.length) return song;
  const wordCounts = lines.map((line) => line.trim().split(/\s+/).filter(Boolean).length);
  const ends: number[] = [];
  let line = 0;
  let words = 0;

  for (const played of notes) {
    const syllable = syllableOf(played);
    if (syllable === undefined) continue;
    if (!isSyllableContinuation(syllable)) words++;
    if (line < wordCounts.length - 1 && words >= wordCounts[line]) {
      addEnd(ends, played.entryIndex);
      line++;
      words = 0;
    }
  }
  addEnd(ends, notes[notes.length - 1].entryIndex);

  const same =
    ends.length === song.phrases?.length && ends.every((end, i) => end === song.phrases?.[i]);
  return same ? song : withPhrases(song, ends);
}

/** The old `detectPhrases`: a phrase per lyrics line, long lines split after punctuation. */
export function detectPhrases(song: Song, lineSyllables: readonly (readonly string[])[]): number[] {
  const MIN_CHARS = 20;
  const notes = nonRestNotes(song);
  const ends: number[] = [];
  let lineStart = 0;

  for (const syllables of lineSyllables) {
    if (!syllables.length) continue;
    if (lineStart + syllables.length > notes.length) break;
    let chars = 0;
    syllables.forEach((raw, i) => {
      const syllable = raw.replace(/ -$/, '');
      chars += syllable.length;
      const lineLast = i === syllables.length - 1;
      if (lineLast || (chars >= MIN_CHARS && /[.?!,;]$/.test(syllable))) {
        addEnd(ends, notes[lineStart + i].entryIndex);
        chars = 0;
      }
    });
    lineStart += syllables.length;
  }
  return ends;
}

/** `applyLyrics`, then phrases detected from the lines when the song has none. */
export function applyLyricsAndPhrases(song: Song, text: string, lang: LyricsLang): Song {
  if (!text.trim()) return song;
  const applied = applyLyrics(song, text, lang);
  if (song.phrases?.length) return applied;
  const lines = text
    .split(/\n/)
    .filter((line) => line.trim())
    .map((line) => lyricsLineToSyllables(line, lang));
  return withPhrases(applied, detectPhrases(applied, lines));
}

/** Enter in the phrase box; `null` when nothing changes. */
export function splitPhraseLine(text: string, pos: number): PhraseTextEdit | null {
  const before = text.slice(0, pos);
  if (before.endsWith('\n') || text.slice(pos).startsWith('\n')) return null;

  const lineStart = before.lastIndexOf('\n') + 1;
  const newline = text.indexOf('\n', pos);
  const lineEnd = newline < 0 ? text.length : newline;
  let split = before.lastIndexOf(' ');
  if (split < lineStart) {
    split = text.indexOf(' ', pos);
    if (split < 0 || split >= lineEnd) return null;
  }
  return { text: text.slice(0, split) + '\n' + text.slice(split + 1), cursor: split + 1 };
}

/** Backspace in the phrase box; `null` when nothing changes. */
export function joinPhraseLine(text: string, pos: number): PhraseTextEdit | null {
  const newline = text.slice(0, pos).lastIndexOf('\n');
  if (newline < 0) return null;
  return { text: text.slice(0, newline) + ' ' + text.slice(newline + 1), cursor: newline };
}
