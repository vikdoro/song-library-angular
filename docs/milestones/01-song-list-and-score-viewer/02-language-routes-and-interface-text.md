# Language routes and interface text

Status: done

Milestone 1, feature 2. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Previous feature: [01-scaffold-and-deploy.md](01-scaffold-and-deploy.md).

## Goal

Every page lives under `/:lang`, where `lang` is `hu` or `en`, and `/` and any unknown path redirect to `/en`, as in the old app's router (`src/router/index.ts`). Interface text comes from one typed Hungarian and English dictionary, read through a small service that follows the language in the URL. A placeholder page at `/:lang` shows the dictionary at work until feature 5 replaces it with the song list.

## Decisions already made by the user

- No component library, plain SCSS.
- No "Parked" group in milestone 1, so the old `songs.parked-header` text is not ported.
- Public repo: nothing private. The old app's dictionary also holds booklet texts (`guide.*`, `cover.*`, `toc.*`, `copyright.*`); they belong to milestone 5 and are not copied now.
- Live Cloudflare checks are manual, for the user.

## Non-goals

- Song list, score page, `song/:key` route (features 5 and 8). Until feature 8, `/hu/song/<key>` redirects to `/en` like any unknown path.
- A language switcher in the UI.
- Angular's built-in i18n (`@angular/localize`, `$localize`, build-time locales) or any i18n library. The old app uses a plain key-value dictionary and one build serves both languages; keep that.
- Changing `<title>` per language (the repo test pins `<title>Kalimba song library</title>` in `src/index.html`).
- Lyrics language, number formats, date formats.

## Behavior

1. **Redirects.** `/` redirects to `/en`. Any URL whose first segment is not exactly `hu` or `en` redirects to `/en`: `/does-not-exist`, `/de`, `/EN`, `/any/deep/link`. A URL under a valid language that no child route matches also redirects to `/en`, as in the old app (its catch-all sits at the top level): `/hu/unknown`, `/hu/song/the water is wide` (until feature 8).
2. **Language routes.** `/hu` and `/en` render the placeholder page. `/en/` is the same as `/en` (Angular drops the trailing slash).
3. **Placeholder page** (`/:lang`, empty child path): an `<h1>` with `t('app.title')` and a `<p>` with `t('songs.subtitle')`. Under `/hu` it reads `Kalimba kották` / `Kalimba kották 17 hangos C kalimbára`; under `/en`, `Kalimba music` / `Kalimba scores for 17-key C kalimba`.
4. **App shell.** The `App` component's template is only `<router-outlet />`. The feature 1 English `<h1>Kalimba song library</h1>` goes, because it would show English text under `/hu`.
5. **Current language.** `I18n.lang()` is the first URL segment after every finished navigation (`NavigationEnd`, after redirects), or `en` when that segment is not a language. Before the first navigation it is `en`.
6. **Text follows the URL.** `I18n.t(key)` returns the current language's text. Going from `/hu` to `/en` in the same session updates text already on screen, even when the router reuses the placeholder component (same route, new param), with no reload.
7. **Document language.** `document.documentElement.lang` follows `I18n.lang()` (`hu` under `/hu`, `en` under `/en`), so screen readers and hyphenation use the right language. `src/index.html` keeps `lang="en"` as the starting value.
8. **Dictionary.** Both languages have exactly the same keys, every value is a non-empty string, and a key missing from one language is a compile error. Keys and text for milestone 1:

   | Key | `hu` | `en` | Used by | Origin |
   |---|---|---|---|---|
   | `app.title` | `Kalimba kották` | `Kalimba music` | placeholder (feature 2) | old `src/localize/localize.js` |
   | `songs.subtitle` | `Kalimba kották 17 hangos C kalimbára` | `Kalimba scores for 17-key C kalimba` | placeholder, song list (5) | old `translations.ts` |
   | `songs.drafts-header` | `Folyamatban` | `In Progress` | song list drafts heading (5) | old `translations.ts` |
   | `song.not-found` | `Ez a dal nem található.` | `This song could not be found.` | score page, unknown key (8) | new |
   | `song.back-to-list` | `Vissza a dalokhoz` | `Back to the song list` | score page, unknown key (8) | new |

   Old texts are copied character for character. Later features add keys here, in both languages at once.
9. **`translate(lang, key)`** (the pure function behind `t`): an unknown `lang` falls back to `en`, and an unknown key returns the key itself, as the old `t()` does. With typed keys the last case only happens through untyped callers, but it must not throw.

## Design

### Files

| File | Content |
|---|---|
| `src/app/i18n/lang.ts` | `export const LANGS = ['hu', 'en'] as const;` `export type Lang = (typeof LANGS)[number];` `export const DEFAULT_LANG: Lang = 'en';` `export function isLang(value: unknown): value is Lang` (exact, case-sensitive match). `export function langFromUrl(url: string): Lang`: first path segment of `url` (ignore query and fragment, decode nothing) if it is a language, else `DEFAULT_LANG`. `export const langCanMatch: CanMatchFn = (_route, segments) => isLang(segments[0]?.path);` |
| `src/app/i18n/translations.ts` | `const en = { ... } as const satisfies Record<string, string>;` `export type TranslationKey = keyof typeof en;` `const hu: Record<TranslationKey, string> = { ... };` `export const translations: Record<Lang, Record<TranslationKey, string>> = { hu, en };` `export function translate(lang: string, key: string): string`. Texts from Behavior 8. |
| `src/app/i18n/i18n.ts` | `@Injectable({ providedIn: 'root' }) export class I18n`. `readonly lang: Signal<Lang>`, built with `toSignal` over `router.events` filtered to `NavigationEnd`, mapped through `langFromUrl(event.urlAfterRedirects)`, `initialValue: langFromUrl(router.url)`, `requireSync: false`. `t(key: TranslationKey): string { return translate(this.lang(), key); }`. In the constructor, an `effect` sets `inject(DOCUMENT).documentElement.lang = this.lang()`. |
| `src/app/home-placeholder/home-placeholder.ts` | Standalone `HomePlaceholder`, selector `app-home-placeholder`, inline template `<h1>{{ i18n.t('app.title') }}</h1><p>{{ i18n.t('songs.subtitle') }}</p>`, `protected readonly i18n = inject(I18n);`. No styles. A comment says feature 5 replaces it with the song list. |
| `src/app/app.routes.ts` | Below. |
| `src/app/app.ts`, `app.html` | Template becomes `<router-outlet />` only. `App` injects `I18n` (`private readonly i18n = inject(I18n);`) so the document-language effect starts with the app, not only when a page needs text. |
| `src/app/app.scaffold.spec.ts` | Already updated by this spec (heading test removed). Do not edit. |

Stub versions of `lang.ts`, `translations.ts`, `i18n.ts` and `home-placeholder.ts` exist so the tests compile. Replace their bodies; keep the exported names.

### Routes

```ts
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/en' },
  {
    path: ':lang',
    canMatch: [langCanMatch],
    children: [{ path: '', component: HomePlaceholder }],
  },
  { path: '**', redirectTo: '/en' },
];
```

Why: Angular route paths have no regex, so `canMatch` stands in for the old `/:lang(hu|en)`. A `canMatch` that returns `false` lets matching fall through to `**`, which gives the redirect; a `canActivate` would block the navigation instead. Children get no `**` of their own, so `/hu/unknown` falls through to the top-level `**` like the old app. Later features add children (`song/:key`) to the `:lang` route.

### Key decisions

- **Service reads the URL, not `ActivatedRoute`.** Text is needed in the shell and in components at any depth; a root service with one signal is simpler than passing params down, and signals drive zoneless change detection.
- **Method, not pipe.** `i18n.t('key')` in templates is a signal read, so it re-renders on language change. A pure pipe would not; an impure pipe gains nothing.
- **`en` source of truth for keys.** `TranslationKey` comes from the `en` object and `hu` must satisfy `Record<TranslationKey, string>`, so a key added to one language without the other fails the build.

## Test plan

All run with `npm test` (Vitest through `ng test`).

| File | Covers |
|---|---|
| `src/app/i18n/lang.spec.ts` | `LANGS`, `isLang` (exact and case-sensitive, non-strings), `langFromUrl` (root, deep paths, query, fragment, unknown and missing first segment). |
| `src/app/i18n/translations.spec.ts` | Same keys in both languages, non-empty values, the exact texts in Behavior 8, no `parked` or booklet keys, `translate` fallbacks. |
| `src/app/app.routes.spec.ts` | With `RouterTestingHarness`: Behavior 1 redirects (`/`, unknown, `/de`, `/EN`, deep, `/hu/unknown`, `/hu/song/...`); `/hu` and `/en` show the right placeholder text; `/hu` → `/en` updates the reused component's text; `I18n.lang()` and `t()` follow the URL; `document.documentElement.lang` follows it; the default before navigation is `en`. |
| `src/app/app.scaffold.spec.ts` (feature 1, edited by this spec) | The heading test is removed (Behavior 4); the shell still has an outlet and no CLI welcome text, and deep links still navigate without error. |

Run before implementation (`npm test`): the build compiles against the stubs; 51 of 65 tests fail on the stubs (throws, empty dictionaries, missing redirects, empty placeholder) and 14 pass (the scaffold spec, the `LANGS` constant, the dictionary-shape checks that an empty dictionary satisfies, and `/hu` and `/en` staying put). A reference implementation following this Design was checked in a scratch copy: 65 of 65 pass, lint clean, build without warnings.

## Acceptance criteria

- [ ] `npm test` passes, every case in the four files above included.
- [ ] `npm run lint` exits 0 with 0 errors and 0 warnings (the `HEAD` baseline is zero for every rule; no new disables).
- [ ] `npm run build` exits 0 with no warnings (budgets included).
- [ ] `npm run build && npm run test:scaffold` still passes 19 of 19.
- [ ] Manual, local: `npm start`, then open each and check:
  - `http://localhost:4200/` ends at `/en` and shows `Kalimba music` and `Kalimba scores for 17-key C kalimba`.
  - `http://localhost:4200/hu` shows `Kalimba kották` and `Kalimba kották 17 hangos C kalimbára`; in DevTools, `<html lang="hu">`.
  - `http://localhost:4200/de`, `http://localhost:4200/hu/unknown` and `http://localhost:4200/en/song/the%20water%20is%20wide` all end at `/en`.
  - The browser console shows no errors on any of these.
- [ ] No text from the old app's `guide.*`, `cover.*`, `toc.*` or `copyright.*` keys and no `Parked` / `Félretéve` text in `src/`.
- [ ] `git status`: only the files in Design and their specs changed or added; nothing staged, no commits.
- [ ] Manual, **for the user later**: after deploying, open `https://<project>.pages.dev/hu` and reload; it shows the Hungarian placeholder.
