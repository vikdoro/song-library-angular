// Milestone 2, feature 8 "Bars, repeats, row breaks and sections": the flags of the selected entry.
// Spec: docs/milestones/02-editor/08-bars-repeats-row-breaks-and-sections.md
import { Component, computed, inject, input } from '@angular/core';
import { I18n } from '../../i18n/i18n';
import type { TranslationKey } from '../../i18n/translations';
import type { Entry } from '../../music/types';
import type { PrintSize } from '../../print/page-sizes';
import {
  EntryFlag,
  hasForcedRowStart,
  replaceEntry,
  setSectionLabel,
  toggleFlag,
  toggleForcedRowStart,
  toggleSectionStart,
} from '../entry-edits';
import { SongDraft } from '../song-draft';

interface FlagBox {
  readonly id: string;
  readonly label: TranslationKey;
  checked(entry: Entry): boolean;
  toggle(entry: Entry): Entry;
}

function flagBox(flag: EntryFlag, label: TranslationKey): FlagBox {
  return {
    id: flag,
    label,
    checked: (entry) => !!entry[flag],
    toggle: (entry) => toggleFlag(entry, flag),
  };
}

function rowStartBox(id: string, size: PrintSize, label: TranslationKey): FlagBox {
  return {
    id,
    label,
    checked: (entry) => hasForcedRowStart(entry, size),
    toggle: (entry) => toggleForcedRowStart(entry, size),
  };
}

/** The old editor's flag checkboxes, in order. */
const FLAG_BOXES: readonly FlagBox[] = [
  flagBox('endsBar', 'editor.ends-bar'),
  rowStartBox('rowStartA5', 'a5', 'editor.row-start-a5'),
  rowStartBox('rowStartA4', 'a4', 'editor.row-start-a4'),
  flagBox('startsRepeat', 'editor.starts-repeat'),
  flagBox('endsRepeat', 'editor.ends-repeat'),
  flagBox('hidden', 'editor.hidden'),
];

/** Edits the flags and the section start of the selected entry. */
@Component({
  selector: 'app-entry-flags',
  templateUrl: './entry-flags.html',
  styleUrl: './entry-flags.scss',
})
export class EntryFlags {
  readonly draft = input.required<SongDraft>();

  protected readonly i18n = inject(I18n);
  protected readonly flags = FLAG_BOXES;
  protected readonly toggleSectionStart = toggleSectionStart;
  protected readonly entry = computed(() => this.draft().selectedEntry());

  protected checked(flag: FlagBox): boolean {
    const entry = this.entry();
    return !!entry && flag.checked(entry);
  }

  protected toggle(edit: (entry: Entry) => Entry): void {
    const index = this.draft().selectedIndex();
    if (index !== null) this.draft().update((song) => replaceEntry(song, index, edit));
  }

  protected setLabel(event: Event): void {
    const label = (event.target as HTMLInputElement).value;
    this.toggle((entry) => setSectionLabel(entry, label));
  }
}
