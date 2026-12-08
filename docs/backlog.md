# Backlog

Items found while planning that belong to later milestones, or to none yet. Things the plan already lists are not repeated.

## Milestone 3: Private songs

- Slow song source races in the score page (`score-page.ts`): clicking Edit right after Reset to original starts a draft from the removed edit, because `stored.reload()` keeps the old value while loading; and a save that finishes after Done leaves the old version on screen.

## Milestone 5: Print and booklets

- "Guide to the notation" link on the song list (it opens the intro page).
- "Debug print" checkbox in the editor's song details.

## Not in a milestone

- Audio in the score view: play button, tap an entry to set the start, highlight the entry being played. Decide together with the play-along player.
- Draw section labels (`sectionLabel`) above their rows in the score view; the old app never drew them.
