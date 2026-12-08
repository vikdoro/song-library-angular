# Milestone 2: Editor

Features in build order. The plan is in [../../plan.md](../../plan.md). "Old app" means `~/dev/song-library`; its editor is `src/pages/KalimbaPrintSong.vue`. Editor text is in Hungarian and English, like the rest of the app.

## 1. Local edits in the song store

Status: done

Saving a song through the store keeps the whole document in the browser, where it replaces the shipped demo song until it is reset.

**Done when**

- After a save, a new store instance returns the saved version from `get` and `list`, marked as edited.
- Reset removes the local edit, and the shipped song comes back unmarked.
- Unreadable or unavailable browser storage leaves the demo songs working, and a failed save reports an error.

**Depends on:** milestone 1

## 2. Song validation

Status: done

The old validator's rules (`scripts/lib/validate-song.mjs`) are ported as a plain function that returns errors and warnings.

**Done when**

- The old `validateSong.test.ts` cases pass, unchanged in meaning.
- Every demo song validates with no errors.

**Depends on:** milestone 1

## 3. Edit mode and entry selection

Status: done

An Edit button turns the score into an editor on a draft copy of the song, where an entry can be selected and stepped through, and Done goes back to the read-only score.

**Done when**

- Clicking an entry in edit mode opens the panel with its position ("Entry 3 / 40"), and prev, next, the arrow keys, Close and Escape work as in the old app.
- Done shows the read-only score again, and the read-only score looks as it did before.

**Depends on:** milestone 1

## 4. Note and timing editing

Status: done

The panel's tine keyboard adds and removes notes on the selected entry, and the time buttons set its duration.

**Done when**

- Toggling tines builds a note or a chord, and removing the last note leaves a rest of the matching length.
- A time button changes the duration of every note in the entry, and the score redraws at once.

**Depends on:** 3

## 5. Save and reset

Status: done

A Save button with the "Unsaved changes" pill stores the draft as a local edit after validating it, "Reset to original" removes the edit, and the song list marks edited songs.

**Done when**

- A change shows the pill and enables Save; after saving and reloading, the change is still there.
- A draft with validation errors is not saved, and the errors are shown.
- Reset to original restores the shipped song and removes the mark in the list.

**Depends on:** 1, 2, 4

## 6. Unsaved changes guard

Status: done

Every way out of the editor with unsaved changes asks before discarding them.

**Done when**

- Done, in-app links, Escape and the browser's back button each prompt, and cancelling keeps the draft.
- Reloading or closing the tab triggers the browser's own warning.
- With no unsaved changes, none of these prompt.

**Depends on:** 5

## 7. Insert and delete entries

Status: done

Entries can be inserted before any entry or at the end, and deleted, as in the old app.

**Done when**

- The "+" controls insert a quarter rest at that place and select it, and "next" on the last entry appends one.
- Deleting an entry (its "×" or the panel button) removes it and keeps the selection valid.

**Depends on:** 3, 5

## 8. Bars, repeats, row breaks and sections

Status: done

The panel sets the selected entry's flags: bar end, repeat start and end, hidden, forced row start for A4 and A5, and section start and label.

**Done when**

- Each flag toggles on the selected entry, an unset flag is left out of the saved document, and the score shows bar lines, repeat signs and hidden entries at once.
- Forced row starts change the rows for their page size, and the editor lists which entries have them.

**Depends on:** 3, 5

## 9. Song details

Status: done

The editor header edits title, time signature, row length, BPM, "Break after bar", tags, origin, locale, and the Published and Parked checkboxes.

**Done when**

- Title and time signature redraw the score as they change, row length and "Break after bar" show in the read-only score after Save and Done (as in the old app), and every field survives save and reload.
- Unticking Published moves the song under Drafts in the list.

**Depends on:** 5

## 10. Inline lyrics

Status: done

An input under the selected entry edits its syllable, with the trailing-space rule, the double-space shortcut and keyboard moves between entries.

**Done when**

- The old `finalizeSyllable.test.ts` cases pass.
- Leaving the field or pressing Shift+arrow turns `far ` into `far -`, and Enter in the score focuses the input.

**Depends on:** 3, 5

## 11. Apply, clear and shift lyrics

Status: done

Pasted lyrics are split into syllables (Hungarian rules or English patterns) and laid onto the notes, and lyrics can be cleared or shifted forward and back.

**Done when**

- The old `syllabify.test.ts` cases pass.
- Applying a line to a fixture song puts one syllable on each non-rest note and clears the rest.
- Shifting moves the lyrics from the selected entry onwards, and Clear removes them all.

**Depends on:** 10

## 12. Phrase editor

Status: done

The song's phrases are shown as numbered lines with character counts and can be split and joined, as in the old app.

**Done when**

- Enter and Backspace in the phrase box move the phrase breaks, and typing does not change the text.
- "Phrase break before" on an entry matches the lines, and applying lyrics to a song without phrases detects them.

**Depends on:** 11

## 13. Octave up and down

Status: done

Two buttons move every note in the song by an octave.

**Done when**

- Each button moves all notes and leaves rests alone.
- A button is hidden when any note would fall outside the kalimba's range.

**Depends on:** 4, 5

## 14. Create and delete songs

Status: done

A visitor can create a song from the list, which opens in the editor and lives only in their browser, and can delete the songs they created.

**Done when**

- A new song gets a unique key made from its title, is listed as a draft in the chosen language and survives a reload.
- Deleting it asks first and removes it; demo songs offer Reset but no Delete.

**Depends on:** 1, 5, 9

## 15. Parity check and release

Status: built

The editor is compared with the old app, differences are fixed, and the result is deployed.

**Done when**

- On the live site, an edit to a demo song survives a reload and can be reset, and leaving with unsaved changes is caught every way out.
- The same edits made in the old and new editor give the same song document and the same rendering.

**Depends on:** 6, 7, 8, 9, 11, 12, 13, 14
