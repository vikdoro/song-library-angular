// Milestone 1, feature 7 "Entry rendering": port of the old KalimbaEntry.vue, read-only.
// Spec: docs/milestones/01-song-list-and-score-viewer/07-entry-rendering.md
import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Entry, ThumbNote } from '../../music/types';
import { TINE_NOTES } from '../../print/layout';
import {
  activeNotes,
  displayNote,
  displayNumber,
  dotCount,
  entryLyrics,
  glissandoEnds,
  isGlissando,
  isInRulerSegment,
  isRest,
  leftThumbs,
  MIDDLE_C_INDEX,
  notationSrc,
  restNotationSrc,
  rightThumbs,
} from './entry-view';

interface Tine {
  note: string;
  middleC: boolean;
  played: boolean;
  inSegment: boolean;
  letter: string;
}

interface NoteLabel {
  letter: string;
  dots: number[];
  number: string;
}

interface ColumnContent {
  glissando: boolean;
  /** The two ends of a glissando, otherwise the one note shown. */
  labels: NoteLabel[];
  src: string | null;
  full: boolean;
  lyrics: string | undefined;
}

function noteLabel({ note }: ThumbNote): NoteLabel {
  return {
    letter: displayNote(note),
    dots: Array.from({ length: dotCount(note) }, (_, i) => i),
    number: displayNumber(note),
  };
}

/** What a thumb column shows; null for an empty side. */
function columnContent(thumbNotes: ThumbNote[]): ColumnContent | null {
  if (thumbNotes.length === 0) return null;
  const glissando = isGlissando(thumbNotes);
  const { time } = thumbNotes[0];
  return {
    glissando,
    labels: (glissando ? glissandoEnds(thumbNotes) : [thumbNotes[0]]).map(noteLabel),
    src: notationSrc(time),
    full: time === 'full',
    lyrics: entryLyrics(thumbNotes),
  };
}

/** Draws one entry: tine layout, thumb columns, duration signs, lyrics, or a rest. */
@Component({
  selector: 'app-kalimba-entry',
  imports: [NgTemplateOutlet],
  templateUrl: './kalimba-entry.html',
  styleUrl: './kalimba-entry.scss',
})
export class KalimbaEntry {
  readonly entry = input.required<Entry>();
  readonly noLyrics = input(false, { transform: booleanAttribute });

  protected readonly rest = computed(() => isRest(this.entry()));
  protected readonly restSrc = computed(() => restNotationSrc(this.entry()));

  protected readonly tines = computed<Tine[]>(() => {
    const active = activeNotes(this.entry());
    return TINE_NOTES.map((note, i) => ({
      note,
      middleC: i === MIDDLE_C_INDEX,
      played: active.includes(note),
      inSegment: isInRulerSegment(i, active),
      letter: displayNote(note),
    }));
  });

  protected readonly columns = computed(() => [
    { side: 'left', content: columnContent(leftThumbs(this.entry())) },
    { side: 'right', content: columnContent(rightThumbs(this.entry())) },
  ]);
}
