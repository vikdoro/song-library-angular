# Song list

Status: done

Milestone 1, feature 5. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Previous feature: [04-song-store.md](04-song-store.md).

## Goal

The page at `/:lang` lists the songs from the song store for that language: published songs first, then drafts under their own heading. Each row links to `/:lang/song/<key>`. The layout and styles follow the old app's former list page, `src/pages/Songs.vue` at commit `da96e70^` in `~/dev/song-library` (`git show da96e70^:src/pages/Songs.vue`). The list replaces feature 2's placeholder page. Until feature 8 builds the score page, `/:lang/song/:key` shows a small placeholder page, so the links already work on the live site.

## Decisions already made by the user

- No Parked group in milestone 1.
- Christmas songs show like any other song. The old list hid them; this one does not.
- The logo (`logo-web-horizontal.png`) and the old app's artwork may be published in this repo.
- No component library. Plain SCSS.
- No "Guide to the notation" link. It is in the backlog for milestone 5.

## Non-goals

- The score page (feature 8). This feature adds only a placeholder at `song/:key`.
- Source labels (`demo` and `private`) and the "edited" marker. They come in milestones 3 and 2.
- The Parked group and the `songs.parked-header` text.
- Hiding Christmas songs.
- The "Guide to the notation" link, the `.intro-link` styles and the old unused styles (`h1`, `hr`, `> h3`, `button.open-btn`).
- Preloading the note and duration images. The old list page preloaded them so the score opened without flicker. Those images arrive with entry rendering (feature 7). Whether to preload them from the list is decided there.
- An error or loading message. Milestone 1 has no texts for them (see Behavior 6).
- A language switcher.

## Behavior

1. **Route.** `/hu` and `/en` show the song list. `/` and unknown paths still redirect to `/en`, as in feature 2.
2. **Header.** At the top there is a centred logo image, `logo-web-horizontal.png`, 184px wide. Its `alt` is `t('app.title')` (`Kalimba kották` / `Kalimba music`). Under it is a line with `t('songs.subtitle')`. The old app had `alt="Logo"` in English on both languages. Using the title fixes that and keeps an accessible page name. There is no `<h1>`, as in the old app.
3. **Which songs.** The list shows `SongStore.list(lang)` for the language in the URL: that language's songs, then the shared ones, in store order. It is not re-sorted. Songs are grouped by `song.published`:
   - `published: true` → the published group, at the top.
   - `published: false` → the drafts group, below the drafts heading.
   - `parked` has no effect in milestone 1. A parked song is grouped by `published` like any other.
   - `isChristmas` has no effect. Christmas songs show normally.
   - Two songs with the same title, like the two demo "Tavaszi szél vizet áraszt" songs, are both listed. They are told apart by key, which is used both for tracking and for the link.
4. **Drafts heading.** It reads `t('songs.drafts-header')` (`Folyamatban` / `In Progress`). It is shown only when there is at least one draft. It sits after the last published row and before the first draft row.
5. **Rows.** Each song is one link, in this order:
   - the index in its group with a dot: `1.`, `2.`, …. Numbering starts again at `1.` for the drafts;
   - the title;
   - `(<subtitle>)` on its own line, only when the song has a non-empty `subtitle`;
   - an arrow image pointing right. It is decorative, with `alt=""`.

   Draft rows are dimmed (`opacity: 0.55`).

6. **Loading and errors.** The header and subtitle render at once. Song rows and the drafts heading appear when the store's promise resolves. If the store rejects, the page shows the header and subtitle with no rows and no drafts heading, and it does not throw. No message is shown, because milestone 1 has no texts for it. Database errors get proper handling in milestone 3.
7. **Language change.** Going from `/hu` to `/en`, or back, in the same session reloads the list for the new language and updates the subtitle, the logo `alt` and every link, without a page reload.
8. **Links.** A row links to `/<lang>/song/<key>`, built as router segments `['/', lang, 'song', key]`. Keys are encoded as one path segment. `the water is wide` becomes the href `/en/song/the%20water%20is%20wide`. A `/` inside a key becomes `%2F` and stays inside the segment. Clicking a row navigates inside the app, and the route parameter `key` is the original, decoded key.
9. **Song placeholder (until feature 8).** `/:lang/song/:key` shows:
   - an `<h1>` with the decoded key;
   - a link to `/<lang>` reading `t('song.back-to-list')`.

   It does not ask the store whether the key exists. The "not found" handling is feature 8's job. `/:lang/song` with no key, and deeper paths like `/hu/song/a/b`, still redirect to `/en`. This changes feature 2's rule that `/hu/song/<key>` redirects to `/en`. The routes test is updated to match.

10. **Page shell.** The `App` host loses its `padding: 1rem`, because the old app had no shell padding. Each page sets its own padding. The list uses `0 8px 8px`.

## Design

### Files

| File                                           | Change                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/song-list/song-list.ts`               | New standalone component `SongList`, selector `app-song-list`, with `templateUrl` and `styleUrl`. Imports `RouterLink`. Injects `I18n` and `SongStore`.                                                                                                                                                                               |
| `src/app/song-list/song-list.html`             | Template (DOM contract below).                                                                                                                                                                                                                                                                                                        |
| `src/app/song-list/song-list.scss`             | Styles ported from `Songs.vue` (below).                                                                                                                                                                                                                                                                                               |
| `src/app/song-placeholder/song-placeholder.ts` | New standalone component `SongPlaceholder`, selector `app-song-placeholder`, with an inline template. Imports `RouterLink`. Reads `key` from `ActivatedRoute` (`toSignal(route.paramMap.pipe(map(p => p.get('key') ?? '')), …)`) and takes `lang` from `I18n`. A comment says feature 8 replaces it. No styles beyond what is needed. |
| `src/app/app.routes.ts`                        | The `:lang` children become `{ path: '', component: SongList }` and `{ path: 'song/:key', component: SongPlaceholder }`. Everything else stays the same.                                                                                                                                                                              |
| `src/app/home-placeholder/`                    | Delete.                                                                                                                                                                                                                                                                                                                               |
| `src/app/app.scss`                             | Remove the `padding: 1rem` (keep `display: block`).                                                                                                                                                                                                                                                                                   |
| `src/styles.scss`                              | Port the old global styles (below).                                                                                                                                                                                                                                                                                                   |
| `src/index.html`                               | Add the Google Fonts `preconnect` and stylesheet links from the old `src/index.html` (Quicksand 400;500;600 and Red Hat Display 400;600, `display=block`). Keep `<title>Kalimba song library</title>` and `lang="en"`, which are pinned by `tests/scaffold/repo.test.mjs`.                                                            |
| `public/logo-web-horizontal.png`               | Copy byte for byte from `~/dev/song-library/src/assets/logo-web-horizontal.png` (800×300 PNG).                                                                                                                                                                                                                                        |
| `public/arrow-left.svg`                        | Copy byte for byte from `~/dev/song-library/src/assets/arrow-left.svg`. The row rotates it 180° to point right, as in the old app.                                                                                                                                                                                                    |
| `src/app/song-list/song-list.spec.ts`          | Written by this spec. Do not edit.                                                                                                                                                                                                                                                                                                    |
| `src/app/app.routes.spec.ts`                   | Updated by this spec. Do not edit.                                                                                                                                                                                                                                                                                                    |
| `tests/scaffold/song-list-assets.test.mjs`     | Written by this spec. Do not edit.                                                                                                                                                                                                                                                                                                    |

Copy nothing else from the old repo. That means no note or notation SVGs yet, no other logos, and no `shared.scss`.

### Loading the songs

```ts
protected readonly i18n = inject(I18n);
private readonly store = inject(SongStore);

protected readonly songs = resource({
  params: () => this.i18n.lang(),
  loader: ({ params }) => this.store.list(params),
});

private readonly all = computed(() => (this.songs.hasValue() ? this.songs.value() : []));
protected readonly published = computed(() => this.all().filter((s) => s.song.published));
protected readonly drafts = computed(() => this.all().filter((s) => !s.song.published));
```

Why: the store returns promises, and `resource()` turns one into signals that follow the language. `hasValue()` matters because calling `value()` on a resource in the error state throws (Behavior 6). The resource also counts as pending work, so `fixture.whenStable()` in tests waits for it. The page takes the language from `I18n.lang()` rather than from the route parameter. That way the list and the dictionary cannot disagree, and the component is reused when the parameter changes.

### DOM contract (the tests select on these)

```angular-html
<div class="songs-container">
  <nav id="header-container">
    <div class="header-section">
      <img id="app-logo" src="logo-web-horizontal.png" [alt]="i18n.t('app.title')" />
    </div>
  </nav>
  <div class="subtitle">{{ i18n.t('songs.subtitle') }}</div>

  @for (stored of published(); track stored.song.key; let i = $index) {
    <a class="song" [routerLink]="['/', i18n.lang(), 'song', stored.song.key]">
      <span class="song-index">{{ i + 1 }}.</span>
      <div class="song-title-group">
        <span class="song-title">{{ stored.song.title }}</span>
        @if (stored.song.subtitle) {
          <span class="song-subtitle">({{ stored.song.subtitle }})</span>
        }
      </div>
      <img width="32" height="32" src="arrow-left.svg" alt="" />
    </a>
  }

  @if (drafts().length) {
    <div class="drafts-header">{{ i18n.t('songs.drafts-header') }}</div>
  }

  @for (stored of drafts(); track stored.song.key; let i = $index) {
    <a class="song song-unpublished" ...> same row markup </a>
  }
</div>
```

The image `src` values are relative, and `<base href="/">` resolves them to the files served from `public/`. The old markup differs in three ways: the rows get the class `song`, the title span gets the class `song-title` so the tests can find it, and the arrow gets `alt=""`. The layout is the same. A shared `<ng-template>` for the row is fine, as long as the output matches.

### Styles

Port these from `Songs.vue` into `song-list.scss`, with the same values:

- `#header-container`, `.header-section` and `#app-logo` (`width: 184px; margin: 12px 0 0`), including the `@media (max-width: 720px)` margin.
- `.subtitle`
- `.songs-container`, `.drafts-header`, `a`, `.song-index`, `.song-title-group`, `.song-subtitle`, the `img` rotation and size (24px), and `.song-unpublished` (`opacity: 0.55`).

Leave out `.song-parked` and the unused rules listed under Non-goals. `:host { display: block; }`.

Port into `src/styles.scss` the global rules from the old `src/index.html` `<style>`:

- `:root` with `--app-font: 'Quicksand', sans-serif`, `--display-font: 'Red Hat Display', sans-serif` and `--text-color: #222`.
- `* { font-family: var(--app-font); -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; font-weight: 400; }`
- The heading `letter-spacing`.
- `body { margin: 0; color: var(--text-color); }`

Keep the existing `box-sizing` rule. Drop the `#app` rules and the old `height` and `min-width` juggling, which cancelled each other out to `auto` and `0`. Replace the current `font-family: system-ui` with the ported font.

### Key decisions

- **Placeholder at `song/:key` instead of the old redirect.** Without it, every row click under `/hu` would land on the English list, which is a broken experience on the live site for three features. Feature 8 swaps the component and keeps the route.
- **The `parked` flag is ignored.** The user dropped the Parked group, and no demo song is parked. Ignoring the flag is the simplest rule that hides nothing. Milestone 4's admin table brings parking back.
- **Logo alt text from the dictionary.** The list has no visible heading, so the logo's alt text gives the page its accessible name. It also follows the language.

## Test plan

- `src/app/song-list/song-list.spec.ts` (Vitest, `RouterTestingHarness` on the real `routes`, with `SONG_SOURCE` replaced by a fake source):
  - published rows come before the drafts heading and draft rows after it, in store order, with per-group numbering starting at `1.`;
  - the drafts heading is hidden when there are no drafts, and when there are no songs at all;
  - a subtitle is shown in brackets only when present; drafts have `song-unpublished`;
  - a Christmas song and a parked song are listed normally;
  - shared songs come after the language's songs, and each language shows only its own songs plus the shared ones;
  - `href` encoding for keys with spaces and `/`, two songs with the same title, and clicking a row that lands on the placeholder with the decoded key and a back link;
  - the header, subtitle and logo alt follow the language, including a `/hu` → `/en` switch that reloads the songs;
  - before the store resolves there are no rows, and a rejected store leaves no rows and no heading without throwing;
  - the arrow and logo images.
- `src/app/app.routes.spec.ts`: the placeholder tests now check the list's subtitle and logo alt. `/hu/song/the water is wide` now stays on its URL. `/hu/song` and `/hu/song/a/b` redirect to `/en`. The demo `/hu` list shows "Mennyből az angyal" (a Christmas song) and the draft "Én elmentem a vásárba félpénzzel" under the drafts heading.
- `tests/scaffold/song-list-assets.test.mjs` (node:test): `public/logo-web-horizontal.png` is an 800×300 PNG, `public/arrow-left.svg` is an SVG, and the old feature 2 placeholder folder is gone.

## Acceptance criteria

All four commands below passed before this feature: 108 Vitest tests, 0 lint problems, all scaffold tests, and a clean build.

- [ ] `npm test` passes, including the new `song-list.spec.ts` and the updated `app.routes.spec.ts`. No existing test was edited apart from the files this spec lists.
- [ ] `npm run lint` reports `All files pass linting.`, as at `HEAD`. This feature adds no `eslint-disable` comments, and nothing in it needs one.
- [ ] `npm run build` succeeds with no new budget warnings.
- [ ] `npm run test:scaffold` passes. Run it after `npm run build`, because its SPA-fallback tests read `dist/`.
- [ ] `src/app/home-placeholder/` is deleted, and nothing refers to `HomePlaceholder`.
- [ ] Manual check, `npm start`:
  - `http://localhost:4200/hu` shows the logo, the subtitle `Kalimba kották 17 hangos C kalimbára`, three published rows (`1. Mennyből az angyal`, `2. Tavaszi szél vizet áraszt`, `3. Tavaszi szél vizet áraszt`), then the `FOLYAMATBAN` heading and one dimmed row, `1. Én elmentem a vásárba félpénzzel`.
  - `http://localhost:4200/en` shows `1. Ode to Joy` and `2. Twinkle, Twinkle, Little Star` with no drafts heading.
  - Clicking the second Tavaszi szél row opens `/hu/song/tavaszi-szel-vizet-araszt-ketszolamu`, with the key as the heading and `Vissza a dalokhoz` leading back to `/hu`.
  - At 375px wide and at desktop width, the layout matches the old app's list: rows at most 400px wide and centred, the right-pointing arrow, Quicksand font.
