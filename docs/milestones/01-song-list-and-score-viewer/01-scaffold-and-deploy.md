# Scaffold and deploy

Status: done

Milestone 1, feature 1. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md).

## Goal

An empty Angular 22 app in this repo with lint, Vitest unit tests and a production build that Cloudflare Pages can serve as a single-page app, so every later feature lands on a working pipeline. Reloading a deep link must serve the app, not a 404.

## Decisions already made by the user

- This run never pushes or deploys. The feature passes on local checks: build, lint and test from a clean copy, plus deep-link reloads against a local Pages preview (`wrangler pages dev`) of the production build. The live-URL check is a manual, non-blocking step the user does later.
- The user creates the GitHub repo and the Cloudflare Pages project.
- Project name: `song-library-angular`, for now.
- No component library in milestone 1: plain SCSS. No Angular Material and no CDK.
- Public repo: nothing private goes in. No private songs, no credentials, nothing from Beth's Notes, nothing copied from `~/dev/song-library` in this feature.
- Environment: Node v26.14.0, npm 11.21.3. The repo has no commits; only `docs/` existed before this feature (plus the tests this spec adds).

## Non-goals

- Routes under `/:lang`, the `/` → `/en` redirect, dictionaries (feature 2).
- Any song types, data, store or screens (features 3 onwards).
- Pushing, creating the Pages project, deploying, CI workflows (GitHub Actions), a custom domain.
- SSR, prerendering, service workers, a licence file (open question).
- Prettier or Stylelint setup beyond what `ng new` generates.

## Behavior

1. `npm ci && npm run build` produces a static site in `dist/song-library-angular/browser/` with `index.html`, hashed `main-*.js` and styles. No `404.html` in the output.
2. `npm run lint` lints `src/**/*.ts` and `src/**/*.html` with angular-eslint's recommended rules and exits 0 with **0 errors and 0 warnings** (`maxWarnings: 0`).
3. `npm test` runs the Vitest unit tests once (no watch) through `ng test` and exits 0.
4. `npm run preview` serves the existing build with `wrangler pages dev` (reads `wrangler.toml`), on wrangler's default port 8788.
5. `npm run test:scaffold` runs the repo checks and the deep-link checks in `tests/scaffold/`. The deep-link checks need a build first and fail with a clear message if there is none.
6. In the preview, every path that is not a file gets the app shell with status 200: `/`, `/en`, `/hu`, `/en/song/the%20water%20is%20wide`, `/hu/song/a/b/c`, `/does-not-exist`. Real files (the `main-*.js` bundle) are served as themselves with a JavaScript content type.
7. The app shows a single placeholder: an `<h1>` reading `Kalimba song library`, followed by `<router-outlet />`. The Angular CLI welcome page is gone. Navigating to any URL succeeds without a router error (a `**` route), so a deep-link reload shows the placeholder, not a blank page with an NG04002 error in the console.
8. `src/index.html`: `<html lang="en">`, `<title>Kalimba song library</title>`, `<app-root></app-root>`.

## Design

### Scaffold

Generate with the CLI pinned to 22.3.0, into the existing repo, without git (the repo already exists and nothing may be committed):

```
npx @angular/cli@22.3.0 new song-library-angular --directory . --skip-git \
  --style scss --routing --ssr=false --zoneless --test-runner vitest \
  --ai-config none --package-manager npm --skip-tests=false
```

Check the flag names with `npx @angular/cli@22.3.0 new --help` first and drop any that no longer exist (the defaults for zoneless and Vitest are already right in 22). `--skip-git` is required: without it `ng new` makes a commit. If `ng new` refuses to write into the non-empty folder (it contains `docs/`, `tests/` and `src/app/app.scaffold.spec.ts`), generate into a scratch folder and copy everything except `.git` into the repo, keeping the existing files.

Then add lint with `npx ng add angular-eslint@22 --skip-confirmation` (it writes `eslint.config.js` and the `lint` target), and install wrangler: `npm i -D wrangler@^4.171.1`.

### Files

| File | Content |
|---|---|
| `package.json` | `name: "song-library-angular"`, `private: true`. Scripts below. Angular packages on `^22.3.0`. |
| `package-lock.json` | Committed later by the user; must exist and match so `npm ci` works. |
| `.nvmrc` | `26`. Used locally and by the Pages build image to pick Node. |
| `angular.json` | One project `song-library-angular`. `build`: `@angular/build:application`, `outputPath: "dist/song-library-angular"`, `inlineStyleLanguage: "scss"`, no `server`/`ssr`/`prerender`. `test`: `@angular/build:unit-test` (Vitest). `lint`: `@angular-eslint/builder:lint` with `maxWarnings: 0`. Component schematic `style: "scss"`. Keep the CLI's default budgets. |
| `wrangler.toml` | `name = "song-library-angular"`, `pages_build_output_dir = "./dist/song-library-angular/browser"`, `compatibility_date = "2026-12-01"`. Nothing else. |
| `.gitignore` | The CLI's file plus `.wrangler`, `.env`, `.env.*`, `!.env.example`, `.dev.vars`. Must contain the lines `/node_modules`, `/dist`, `/.angular/cache`, `.wrangler`, `.env`, `.dev.vars` (exact spelling; the repo test matches them). |
| `src/index.html` | As in Behavior 8. |
| `src/styles.scss` | Minimal global reset: `box-sizing: border-box` on everything, `body { margin: 0; font-family: system-ui, sans-serif; }`. |
| `src/app/app.ts` | Standalone `App` component (selector `app-root`), imports `RouterOutlet`, template file `app.html`, style file `app.scss`. No `title` signal. |
| `src/app/app.html` | `<h1>Kalimba song library</h1>` and `<router-outlet />`. Nothing else. |
| `src/app/app.scss` | Empty or a small padding rule. |
| `src/app/app.routes.ts` | `export const routes: Routes = [{ path: '**', children: [] }];` with a comment that feature 2 replaces it. If Angular rejects a componentless `children: []` route, use a tiny empty standalone component instead; the unit test decides. |
| `src/app/app.config.ts` | As generated: `provideBrowserGlobalErrorListeners()`, `provideRouter(routes)`, zoneless. |
| `src/app/app.spec.ts` | Delete the generated one: it asserts the welcome text. `app.scaffold.spec.ts` replaces it. |
| `public/` | Only the CLI's `favicon.ico`. No `404.html`, no `_redirects`. |
| `README.md` | See below. |

Scripts:

```json
"build": "ng build",
"lint": "ng lint",
"test": "ng test --watch=false",
"preview": "wrangler pages dev",
"test:scaffold": "node --test tests/scaffold/"
```

Keep the CLI's `start` and `watch` scripts.

### SPA fallback: why no `_redirects`

Cloudflare Pages serves `index.html` for unmatched paths when the output has **no top-level `404.html`**. That is the whole fallback. A `_redirects` rule `/* /index.html 200` is not needed, and Pages flags it as an infinite loop and ignores it, so do not add one. Verified before writing this spec: `wrangler pages dev` 4.171.1 on a folder with only `index.html` and `assets/main.js` returned 200 with `index.html` for `/en/song/the%20water%20is%20wide` and `/hu/a/b/c`, and served `assets/main.js` as `application/javascript`. A side effect: a missing asset also gets `index.html` with 200. That is fine for now.

### README.md (repo root)

Short, public-facing:
- One paragraph: what the app is (kalimba song library, Angular port, demo songs only in this repo).
- Requirements: Node 26 (`.nvmrc`), npm.
- Commands: `npm ci`, `npm start`, `npm run build`, `npm run lint`, `npm test`, `npm run preview`, `npm run test:scaffold` (needs a build first).
- Cloudflare Pages settings: framework preset none, build command `npm run build`, build output directory `dist/song-library-angular/browser`, Node from `.nvmrc` (or `NODE_VERSION=26` if the build image ignores it), production branch `main`. No `404.html` so Pages uses its SPA fallback.
- Manual check after the first deploy: open `https://<project>.pages.dev/en/song/the%20water%20is%20wide` directly and reload; it must show the app, not a 404.

No personal details, no private paths (`~/dev/song-library` must not appear).

## Test plan

| File | Runner | Covers |
|---|---|---|
| `tests/scaffold/repo.test.mjs` | `node --test` | package name, private flag and scripts; Angular 22, Vitest, angular-eslint, wrangler present; no component library, Karma or SSR; lockfile; `.nvmrc`; `angular.json` builders, output path, SCSS, `maxWarnings: 0`; `wrangler.toml`; no `404.html` or catch-all `_redirects`; `.gitignore` entries; `src/index.html`; README content; no env files, Supabase credentials or Beth's Notes text outside `docs/` and `tests/`. |
| `tests/scaffold/spa-fallback.test.mjs` | `node --test` | Starts `wrangler pages dev` on the built output on a free port; checks Behavior 6 paths return the shell with 200 and `text/html`; the main bundle comes back as JavaScript; no `404.html` in the output. |
| `src/app/app.scaffold.spec.ts` | Vitest via `ng test` | Placeholder `<h1>`, `<router-outlet>`, no CLI welcome text, `router.navigateByUrl` resolves `true` for `/`, `/en`, `/hu/song/the water is wide`, `/any/deep/link`. |

The node tests are plain `.mjs` and live outside `src/`, so `ng test` and `ng lint` don't pick them up. Before the scaffold, 17 of the 19 node tests fail on missing files; the two guard tests (no `404.html`/`_redirects`, nothing private) pass and must stay passing. The Vitest spec can't run until the scaffold exists.

## Acceptance criteria

- [ ] Clean-copy run passes. There are no commits yet, so a clean checkout is simulated by copying the working tree without generated folders:
  ```
  C=$(mktemp -d) && rsync -a --exclude node_modules --exclude dist --exclude .angular --exclude .wrangler --exclude .git ./ "$C/" && cd "$C" && npm ci && npm run build && npm run lint && npm test && npm run test:scaffold
  ```
  All five commands exit 0. Lint reports 0 errors and 0 warnings (there is no `HEAD` baseline; the bar is zero).
- [ ] `npm run test:scaffold`: 19 of 19 pass. `npm test`: every spec passes, including the 7 cases in `app.scaffold.spec.ts`.
- [ ] `npm run build` prints no warnings (budgets included).
- [ ] Manual, local: `npm run build && npm run preview`, open `http://localhost:8788/en/song/the%20water%20is%20wide` and reload. It shows "Kalimba song library", and the browser console has no errors.
- [ ] `git status` shows only new untracked files; nothing staged, no commits.
- [ ] No file outside `docs/` mentions `~/dev/song-library`, a personal name or email, or contains song data.
- [ ] Manual, **non-blocking, for the user later**: after creating the GitHub repo and the Pages project with the README settings and pushing, open `https://<project>.pages.dev/en/song/the%20water%20is%20wide`, reload, and confirm the app shows instead of a 404. Record the URL in this spec.
