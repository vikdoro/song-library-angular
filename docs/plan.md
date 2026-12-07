# Project plan: kalimba song library in Angular

A port of the private Vue app in `~/dev/song-library` to Angular, in a new public repo. The old repo stays private and keeps working until milestone 6 replaces it. It is the reference for behaviour: when this plan says "as in the old app", the Vue code and its `docs/` specs decide the details.

## What the app is

A tool for authoring kalimba songs: a song list, a score editor, an admin table, playlists and printable booklets. It is also a public portfolio piece, so a visitor can open it and try everything on a few demo songs without an account.

The owner's own songs are private. They live in a database behind a login and never enter this repo.

## Principles

- **Two song sources, one store.** Demo songs ship with the app as files. Private songs come from the database. Every screen reads and writes through one song store and never asks where a song lives.
- **Nothing private in the repo.** No private songs, playlists or booklet pages, no credentials, and nothing from Beth's Notes. This applies to git history too, which is why the repo starts empty.
- **Fully usable signed out.** A visitor can view, edit, print and build a booklet from demo songs. Their changes are kept in their own browser.
- **No backend of our own.** The app is static files plus Supabase. Anything the old app did through Vite dev-server endpoints is done in the browser or by a command-line script. This is where we start, not a rule for good: the scripts keep their logic in plain functions that take input and return output, so the same code can later run as a server job (for example PDF generation) without a rewrite.
- **Port, don't redesign.** Behaviour and layout follow the old app. Changes are limited to what the new storage and the public demo require.
- **Carry the tests.** The old app's Vitest tests for framework-free logic move over with the code they cover and must pass unchanged in meaning.
- **The published JSON does not change.** The iOS and web client apps keep reading the same files from the public distribution repo.

## Stack

- Angular (current major, 22 at the time of writing): standalone components, signals, typed reactive forms, the router with guards.
- TypeScript throughout, including song data and the command-line scripts.
- Vitest for unit tests.
- Supabase for the database, login and access rules.
- Static hosting on Cloudflare Pages.

## Words used in this plan

| Term | Meaning |
|---|---|
| Song | One kalimba arrangement: title, time signature, tempo, tags, entries and layout hints. The `Song` type in the old `src/music/types.ts`. |
| Entry | One step in a song: the notes played together, with timing, lyrics and layout flags. |
| Song key | The song's identifier, used in routes (`/en/song/the water is wide`). It is the old `key` field and may contain spaces. |
| Demo song | A public-domain song stored in this repo and shipped with the app. |
| Private song | A song stored in the database, visible only to its owner when signed in. |
| Source | Where a song lives: `demo` or `private`. Shown as a small label in lists. |
| Local edit | A visitor's change to a demo song, saved in their browser only. It can be reset to the shipped version. |
| Draft | A song with `published: false`. Listed separately and left out of exports and booklets by default. |
| Playlist | An ordered list of song keys, optionally with a booklet definition. |
| Booklet | A printable document made of ordered items: cover, copyright, table of contents, intro, songs, custom pages. |

## Data model the plan assumes

Specs give the exact fields.

- **Song document**: the existing `Song` shape, unchanged, so old song files import without conversion.
- **`songs` table**: `id`, `owner`, `key`, `lang` (`hu`, `en` or `shared`), `published`, `data` (the song document as JSON), `updated_at`. `key` is unique per owner. `lang` and `published` are copied out of the document so lists can filter without loading every song.
- **`playlists` table**: `id`, `owner`, `name`, `song_keys`, `booklet` (optional JSON), `updated_at`.
- **Access rules**: a row can be read and written only by its owner. Signed-out visitors can read nothing from the database.
- **Demo songs and the demo playlist**: TypeScript files in the repo, in the same shapes.
- **Local edits**: stored in the browser per song key, as a whole song document that replaces the shipped one.
- **Key clashes**: if a private song has the same key as a demo song, the private one wins and the demo one is hidden for that user.

## What exists today (in the old repo)

| Area | State | Plan |
|---|---|---|
| Song types, song index, song store logic (`src/music/`) | Built, tested | Ported in milestone 1 |
| Score renderer and editor (`KalimbaPrintSong.vue`, 2,500 lines) | Built | Viewer in milestone 1, editing in milestone 2, print preview in milestone 5; split into smaller components |
| Lyrics syllabifier and syllable finalising (`src/lyrics/`) | Built, tested | Milestone 2 |
| Song admin page, filters, row sync (`SongAdmin.vue`, `src/admin/`) | Built, tested | Milestone 4 |
| Playlists (`src/data/playlists.json`, `src/admin/playlists.ts`) | Built, tested | Milestone 4 |
| Print layout, pagination, page sizes (`src/print/`) | Built, tested | Milestone 5 |
| Booklet builder, built-in booklet pages, custom HTML pages | Built, tested | Milestone 5 |
| PDF generation with Puppeteer (`generate-booklet.mjs`) | Built; needs the dev server | Milestone 5 uses browser print; the script returns in milestone 6 |
| Converters, validator, add-song, export (`*.mjs`, `scripts/`) | Built, tested | Milestone 6, reading and writing the database |
| Vite dev-server endpoints (`/api/save-song` and others) | Built | Dropped; replaced by the song store and scripts |
| About 90 songs in `src/music/{hu,en,shared}` | Private | Imported into the database in milestone 3 |
| Beth's Notes fetch pipeline and page | Built | Not ported; stays in the old repo |
| Play-along player (`MobilePlayer.vue`, `src/audio/`) | Built | Not in any milestone yet; see open questions |

## Milestone 1: Song list and score viewer

**Goal.** A deployed Angular app where anyone can browse the demo songs and read a score.

**In scope**

- Project scaffold: Angular app, lint, Vitest, a build that deploys to Cloudflare Pages.
- The song types, and the song store with one source: demo songs. The store's interface already covers listing, reading, saving, creating and deleting, so later sources fit without changing screens.
- Four to six public-domain demo songs, covering Hungarian and English, with and without lyrics, and at least one with repeats and sections.
- Routes under `/:lang(hu|en)`, with `/` redirecting to `/en`, and the interface text in both languages.
- Song list: published songs, then drafts under their own heading.
- Score viewer: the tine layout, notes, lyrics, repeat signs, time signature and row layout, as in the old app, read-only.

**Out of scope.** Editing, login, admin table, printing.

**Done when.** The demo songs render the same as in the old app at phone and desktop width, the ported tests pass, and the app is live.

## Milestone 2: Editor

**Goal.** A visitor can edit a demo song and keep the result in their browser.

**In scope**

- Editing mode in the score view, as in the old app: notes and timing, lyrics, bar ends, repeats, sections, row breaks, song details and the Published checkbox.
- Manual save with the "Unsaved changes" pill, and a prompt before leaving with unsaved changes, on Done and on any navigation away.
- Lyrics entry with the Hungarian syllabifier and the trailing-space rule.
- Saving a demo song stores a local edit. A "Reset to original" action removes it. Edited demo songs are marked in the list.
- Creating and deleting songs, stored locally when signed out.
- Song validation on save, using the old validator's rules.

**Out of scope.** Database, admin table, printing.

**Done when.** An edit to a demo song survives a reload, can be reset, and an attempt to leave with unsaved changes is caught every way out.

## Milestone 3: Private songs

**Goal.** The owner signs in and works on their own songs, which no visitor can reach.

**In scope**

- Supabase project, the `songs` table and its access rules, kept as migration files in the repo.
- Sign-in and sign-out. Sign-up stays closed.
- A database source in the song store. Signed in, the list shows private and demo songs together with source labels. Saving a private song writes to the database.
- Creating a song when signed in creates a private song. A demo song can be copied into the private library.
- A one-time import script that loads the old repo's song files into the database.
- A backup script that writes every private song to JSON files in a folder outside this repo.
- Clear behaviour when the database is unreachable: demo songs still work, private ones show an error.

**Out of scope.** Other users, sharing, playlists.

**Done when.** All old songs are in the database and open correctly, a signed-out browser gets no private data from the database even when asked directly, and a backup followed by an import into an empty database gives the same songs.

## Milestone 4: Song admin and playlists

**Goal.** Manage the whole library from one table.

**In scope**

- The song admin table as in the old app: filters, tags, published and parked flags, inline changes, links into the editor.
- Playlists: create, rename, reorder, add and remove songs. Private playlists in the `playlists` table, one demo playlist in the repo, local changes for visitors.
- The admin table becomes the landing page, as in the old app.

**Out of scope.** Booklets.

**Done when.** Every task the old admin page handles can be done here against the full private library, and the ported filter, row-sync and playlist tests pass.

## Milestone 5: Print and booklets

**Goal.** Print a song and build a booklet, without a server.

**In scope**

- Print preview in the editor with A4 and A5 page sizes, pagination and the first-page rule, as in the old app.
- The built-in booklet pages: cover, copyright, table of contents, intro.
- The booklet builder: add and reorder items, toggle page numbering, live preview, page labels and table-of-contents numbers.
- PDF output through the browser's print dialog, with print styles that give the same pages as the preview.
- Custom booklet pages: the format carries over, with one demo page in the repo. Where private custom pages are stored is decided in the spec.

**Out of scope.** Server-made PDFs.

**Done when.** A demo playlist prints as a booklet with correct page numbers and table of contents at both page sizes, and the ported layout and pagination tests pass.

## Milestone 6: Pipeline and cut-over

**Goal.** The old repo is no longer needed for day-to-day work.

**In scope**

- Command-line scripts in this repo, working against the database with the owner's credentials from a local file that is never committed: MIDI conversion, number-notation conversion, add-song, validate.
- Export to the same JSON files as today, published songs only, feeding the public distribution repo.
- Booklet PDF generation from the command line with Puppeteer, against a locally served build.
- A check that the export from the database matches the old repo's export for the same songs.
- Retire the old repo's editor; it keeps only the Beth's Notes pipeline.

**Out of scope.** Beth's Notes in this repo.

**Done when.** A new song goes from a MIDI file to the published JSON without touching the old repo, and the client apps show no difference.

## Open questions

- **Name.** The folder is `song-library-angular` for now. The product name and repo name are undecided.
- **Play-along player.** `MobilePlayer.vue` and the audio code are not in any milestone. It would make the demo livelier; it needs a decision on whether and where it goes.
- **Component library.** Angular CDK alone with our own styles, or Angular Material. The old app has its own SCSS, which argues for CDK only.
- **Which demo songs.** They must be public domain in both tune and arrangement.
- **Beth's Notes imports after cut-over.** The old pipeline writes song files; it will need a small step that sends its drafts to the database.
