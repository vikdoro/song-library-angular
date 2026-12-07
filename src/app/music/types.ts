// Ported unchanged from the old app's src/music/types.ts (milestone 1, feature 3).
// Spec: docs/milestones/01-song-list-and-score-viewer/03-song-types-and-demo-songs.md

export type NoteName =
  | 'c'
  | 'd'
  | 'e'
  | 'f'
  | 'g'
  | 'a'
  | 'b'
  | 'c1'
  | 'd1'
  | 'e1'
  | 'f1'
  | 'g1'
  | 'a1'
  | 'b1'
  | 'c2'
  | 'd2'
  | 'e2'
  | 'rest';

export type NoteTime =
  | 'full'
  | 'half'
  | 'dottedHalf'
  | 'fourth'
  | 'dottedFourth'
  | 'eighth'
  | 'dottedEighth'
  | 'sixteenth'
  | 'halfRest'
  | 'dottedHalfRest'
  | 'fourthRest'
  | 'dottedFourthRest'
  | 'eighthRest';

export interface ThumbNote {
  note: NoteName;
  time: NoteTime;
  lyrics?: string;
}

export interface Entry {
  notes: ThumbNote[];
  hidden?: boolean;
  endsBar?: boolean;
  startsRepeat?: boolean;
  endsRepeat?: boolean;
  extraBottomMargin?: number;
  middleCSide?: 'left' | 'right';
  forcedRowStart?: string[];
  sectionStart?: boolean;
  sectionLabel?: string;
}

export type Bar = Entry[];
export type Row = Bar[];

export interface Song {
  title: string;
  subtitle?: string;
  key: string;
  time: string;
  bpm?: number;
  isChristmas: boolean;
  published: boolean;
  parked?: boolean;
  bookletExclude?: boolean;
  tags?: string[];
  origin?: string;
  locale?: string;
  artist?: string;
  phrases?: number[];
  entries: Entry[];
  rowLength?: number;
  breakAfterBar?: boolean;
  debugPrint?: boolean;
  verses?: string[];
}
