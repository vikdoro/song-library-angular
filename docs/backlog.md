# Backlog

Items found while planning that belong to later milestones, or to none yet. Things the plan already lists are not repeated.

## Milestone 3: Private songs

- Slow song source races in the score page (`score-page.ts`): clicking Edit right after Reset to original starts a draft from the removed edit, because `stored.reload()` keeps the old value while loading; and a save that finishes after Done leaves the old version on screen.
- Pending create on the song list (`new-song.ts`): Cancel, Escape and leaving the list stay possible while a create is pending, and the create still finishes and navigates to the new song in the editor; a slow database source needs a defined behaviour (block, ignore the result, or open the song anyway).

## Milestone 5: Print and booklets

- "Guide to the notation" link on the song list (it opens the intro page).
- "Debug print" checkbox in the editor's song details.

## Not in a milestone

- Audio in the score view: play button, tap an entry to set the start, highlight the entry being played. Decide together with the play-along player.
- Draw section labels (`sectionLabel`) above their rows in the score view; the old app never drew them.
- Time button labels for whole and half notes (`𝅝`, `𝅗𝅥`, `𝅗𝅥.`, `𝅗𝅥r`, `𝅗𝅥.r`; `TIME_OPTIONS` in `src/app/editor/entry-edits.ts`) are Musical Symbols characters that common fonts lack, so they show as empty boxes (seen in Chrome on macOS; the old app's labels, same result). Fix with a font that has them on `.editor-time-btn` (for example Noto Music, subset with Google Fonts' `text=`) or with other labels.
