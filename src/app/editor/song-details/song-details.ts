// Milestone 2, feature 9 "Song details": the Details block of the editor header.
// Spec: docs/milestones/02-editor/09-song-details.md
// Milestone 2, feature 13 "Octave up and down": the Octave buttons.
// Spec: docs/milestones/02-editor/13-octave-up-and-down.md
import { Component, computed, inject, input, signal } from '@angular/core';
import { I18n } from '../../i18n/i18n';
import { LOCALES, ORIGINS, TAGS } from '../../music/song-choices';
import type { Song } from '../../music/types';
import { SongDraft } from '../song-draft';
import {
  chipList,
  ChoiceField,
  DefaultedFlag,
  hasChoice,
  hasTag,
  setBpm,
  setDefaultedFlag,
  setPublished,
  setRowLength,
  setTime,
  toggleChoice,
  toggleTag,
} from '../song-edits';
import { canShiftOctave, OctaveDirection, shiftOctave } from '../song-octave';

type TextField = 'time' | 'rowLength' | 'bpm';

const TEXT_EDITS: Record<TextField, (song: Song, value: string) => Song | null> = {
  time: setTime,
  rowLength: setRowLength,
  bpm: setBpm,
};

/** Edits the song-level fields of the draft, all but the title. */
@Component({
  selector: 'app-song-details',
  templateUrl: './song-details.html',
  styleUrl: './song-details.scss',
})
export class SongDetails {
  readonly draft = input.required<SongDraft>();

  protected readonly i18n = inject(I18n);
  protected readonly hasTag = hasTag;
  protected readonly hasChoice = hasChoice;
  protected readonly song = computed(() => this.draft().song());
  /** The fields holding a text the draft did not take. */
  protected readonly invalid = signal<Record<TextField, boolean>>({
    time: false,
    rowLength: false,
    bpm: false,
  });

  protected readonly canUp = computed(() => canShiftOctave(this.song(), 'up'));
  protected readonly canDown = computed(() => canShiftOctave(this.song(), 'down'));

  // The original and the saved song too, so an unticked own value keeps its chip.
  private readonly versions = computed(() => [
    this.draft().original,
    this.draft().saved(),
    this.song(),
  ]);
  protected readonly tagChips = computed(() =>
    chipList(
      TAGS,
      this.versions().flatMap((song) => song.tags ?? []),
    ),
  );
  protected readonly originChips = computed(() =>
    chipList(
      ORIGINS,
      this.versions().map((song) => song.origin),
    ),
  );
  protected readonly localeChips = computed(() =>
    chipList(
      LOCALES,
      this.versions().map((song) => song.locale),
    ),
  );

  protected onText(field: TextField, event: Event): void {
    const element = event.target as HTMLInputElement;
    // badInput: a number field holding text such as "1e" reports an empty value.
    const next = element.validity.badInput ? null : TEXT_EDITS[field](this.song(), element.value);
    this.invalid.update((invalid) => ({ ...invalid, [field]: next === null }));
    if (next) this.draft().update(() => next);
  }

  protected setPublished(event: Event): void {
    const { checked } = event.target as HTMLInputElement;
    this.draft().update((song) => setPublished(song, checked));
  }

  protected setFlag(field: DefaultedFlag, event: Event): void {
    const { checked } = event.target as HTMLInputElement;
    const saved = this.draft().saved();
    this.draft().update((song) => setDefaultedFlag(song, field, checked, saved));
  }

  protected shift(direction: OctaveDirection): void {
    this.draft().update((song) => shiftOctave(song, direction));
  }

  protected toggleTag(tag: string): void {
    this.draft().update((song) => toggleTag(song, tag));
  }

  protected toggleChoice(field: ChoiceField, value: string): void {
    this.draft().update((song) => toggleChoice(song, field, value));
  }
}
