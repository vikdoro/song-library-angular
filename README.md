# Kalimba song library

A song library for the kalimba: an Angular port of an existing app. This repository contains demo songs only.

## Using the app

The song list shows the demo songs in the page's language (`/en` or `/hu`): published songs first, then drafts under "In Progress". Open a song to read its score. A4 is the default layout; add `?size=a5` to the address for A5.

**Editing.** Edit opens the editor on a copy of the song, and Done goes back to the score. Click an entry (a note, a chord or a rest) to open its panel: the tine keyboard adds and removes notes, the time buttons set its length, and the checkboxes set bar ends, repeats, hidden entries, row breaks, sections and phrase breaks. The field under the selected entry edits its syllable. The title is edited in place; Details holds the time signature, row length, BPM, Published and the other song settings, tags and octave buttons; Lyrics lays pasted lyrics onto the notes and splits and joins the phrases.

**Saving.** A change shows "Unsaved changes". Save keeps the song in this browser, and the list marks it "Edited". "Reset to original" in the editor brings back the shipped demo song. Done, Escape, the browser's back button, reloading and closing the tab all ask before unsaved changes are lost.

**Your own songs.** "+ New song" on the list creates a song and opens it in the editor. It is marked "Yours", and "Delete song" in the editor removes it.

Edits and new songs are not sent to any server: they stay in this browser, and clearing the site's data removes them.

## Requirements

- Node 26 (see `.nvmrc`)
- npm

## Commands

| Command | What it does |
|---|---|
| `npm ci` | Install dependencies from the lockfile |
| `npm start` | Development server on http://localhost:4200 |
| `npm run build` | Production build into `dist/song-library-angular/browser` |
| `npm run lint` | Lint with angular-eslint; warnings fail |
| `npm test` | Run the unit tests once |
| `npm run preview` | Serve the existing build with `wrangler pages dev` on http://localhost:8788 |
| `npm run deploy` | Build and upload to Cloudflare Pages |
| `npm run test:scaffold` | Repository and deep link checks (needs `npm run build` first) |

## Checks

CI (`.github/workflows/ci.yml`) runs on every push to `main` and every pull request: lint, unit tests, build, the repository checks, gitleaks over the full history and Semgrep.

A pre-commit hook runs gitleaks on the staged changes. It needs [gitleaks](https://github.com/gitleaks/gitleaks) installed (`brew install gitleaks`); `npm ci` sets up the hook.

## Cloudflare Pages

Live at https://song-library-angular.pages.dev.

The project is a direct upload, so pushing to GitHub does not redeploy it. Run `npm run deploy` (it needs `npx wrangler login` once). The project name and output directory are in `wrangler.toml`.

The build output has no `404.html`, so Pages serves `index.html` for every unmatched path (its single-page app fallback). Do not add one.

### Check after the first deploy

Open the deep link `https://<project>.pages.dev/en/song/the%20water%20is%20wide` directly and reload. It must show the app, not a 404.
