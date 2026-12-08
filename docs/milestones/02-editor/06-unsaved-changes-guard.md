# Unsaved changes guard

Status: done

Milestone 2, feature 6. Feature list: [README.md](README.md). Plan: [../../plan.md](../../plan.md). Builds on [03-edit-mode-and-entry-selection.md](03-edit-mode-and-entry-selection.md) (Edit/Done, Escape, the draft reset on a new key) and [05-save-and-reset.md](05-save-and-reset.md) (`SongDraft.dirty`, Save, Reset to original). Behaviour reference: the old app's `src/pages/KalimbaPrintSong.vue` in `~/dev/song-library` (read-only): `goBack` (`if (isDirty.value && !window.confirm('Discard unsaved changes?')) return;`) and the Escape branch of `onKeydown`.

## Goal

Every way out of the editor that would drop unsaved changes asks first, with one `window.confirm` ("Discard unsaved changes?"); cancelling keeps the draft, edit mode and the selection exactly as they were. A reload or closing the tab gets the browser's own "Leave site?" warning. With no unsaved changes nothing asks.

"Unsaved changes" means `SongDraft.dirty()` (feature 5): the draft differs from the last saved version. So nothing asks in read-only mode, in edit mode before a change, after a change is undone, or after a save.

## Decisions

- **One question, the old app's text.** The old app asked only on its "← Back" button, with `'Discard unsaved changes?'`. The same question is now asked on every way out. New key `editor.discard-confirm`: en `Discard unsaved changes?`, hu `Elveted a nem mentett változásokat?`. It uses `window.confirm`, like Reset to original (feature 5), so the tests spy on it and no dialog component is needed.
- **The ways out, and how each is caught:**

  | Way out | What catches it |
  | --- | --- |
  | Done | `ScorePage.done()` asks itself (no navigation happens). |
  | Escape with no entry selected (goes to the list) | The router navigation it starts is caught by the guard: one question, not two. Escape with an entry selected only closes the panel, as before, and never asks. |
  | Any router navigation: in-app links (`routerLink`), `router.navigate*` | A `canDeactivate` guard on the `song/:key` route. |
  | Another song, `/en/song/a` → `/en/song/b`, including in the other language | The same guard. Angular reuses `ScorePage` here (same route config), but it still runs `canDeactivate` on a reused route when its params change (`runGuardsAndResolvers` default `paramsChange`). Confirming lets the key change reset the draft (feature 3's `linkedSignal`). |
  | Browser back and forward | The router turns `popstate` into a navigation, so the same guard runs. |
  | Reload, closing the tab, typing another URL, an external link | A `beforeunload` listener while dirty: the browser shows its own warning (its text cannot be set). |

- **Changing only the language keeps the draft and does not ask.** `/en/song/x` → `/hu/song/x` (reachable by browser back/forward; the app has no language switcher on this page) reuses `ScorePage` with the same key, so `draft` (keyed on the song key) and the loaded song are kept: nothing would be lost, so the guard lets it through and the editor simply switches its texts to Hungarian. The guard compares the song key of the next route with the current one. A different key in either language asks.
- **Query-only changes (`?size=a4|a5`) never ask.** The router does not run guards for them (`paramsChange`), and feature 3 keeps edit mode across a size change.
- **Cancelled browser back keeps the history in place**: the router is configured with `canceledNavigationResolution: 'computed'`. With the default `'replace'`, a cancelled back leaves the browser one entry back with the song URL replaced in, so the next back skips a page and forward is lost. `'computed'` moves the history back to where it was.
- **A save still pending counts as unsaved** (`dirty` only clears when the save succeeds), so Done and leaving ask while "Saving…" shows. If the user confirms, the save still finishes in the background (feature 5, Behavior 13).
- **Reset to original keeps its own question only.** It ends edit mode without a navigation and without `done()`, so the discard question is never asked in addition (its text already says the changes will be lost).
- **The `beforeunload` listener exists only while dirty**, added and removed by an `effect` in `ScorePage`. A permanent listener makes the page ineligible for the back/forward cache in some browsers (MDN's advice). The handler calls `event.preventDefault()` and, for older browsers, sets `event.returnValue = true` (the MDN pattern).
- **The guard lives in `src/app/editor/`** and knows only a small interface, so `ScorePage` stays the one place that knows about the draft.

## Non-goals

- A custom (styled) dialog instead of `window.confirm`, or a "Save and leave" choice: the old app had neither.
- Changing the browser's `beforeunload` dialog text (browsers ignore custom text).
- A language switcher on the score page.
- The two pending-save races noted in [../../backlog.md](../../backlog.md) under milestone 3.
- Any change to `SongDraft`, `SaveControls`, the editor panel, `src/app/music/`, the read-only DOM, or the styles.

## Behavior

`dirty` below is `draft()?.dirty() === true` on the score page (false in read-only mode).

1. **Done.** When not dirty, Done ends edit mode at once, without asking (as before). When dirty, it calls `window.confirm(t('editor.discard-confirm'))` once, in the page's language. On confirm, edit mode ends and nothing is written (the read-only score shows the stored song). On cancel, nothing changes: edit mode, the draft, the selection, the open panel and the "Unsaved changes" pill stay.
2. **Escape.** With an entry selected, Escape closes the panel and never asks. With no entry selected (edit mode or read-only), Escape navigates to `/:lang`, and that navigation is subject to Behavior 3; exactly one question is asked when dirty.
3. **Router navigation away from the song page** (to the list, or any other route): when dirty, the guard asks once. On cancel the navigation resolves `false`, the URL stays the song's, and the page is untouched (as in 1). On confirm the navigation goes ahead; opening the song again later shows the stored song read-only. When not dirty it never asks.
4. **Another song** (`/:lang/song/<other key>`, either language): as 3. On confirm the other song opens read-only (feature 3); on cancel the current song stays in edit mode with its draft.
5. **Same song, other language** (`/en/song/x` → `/hu/song/x` or back): never asks; the navigation goes ahead, the draft, edit mode and the pill stay, and the texts switch language. A later Done or leave asks in the new language.
6. **Query-only change** (`?size=`): never asks; the draft stays.
7. **Browser back/forward**: as 3. When cancelled, the URL and history position stay where they were, so a further back goes to the previous page, not the one before it.
8. **Reload, closing the tab, leaving the app**: while dirty, `beforeunload` is cancelled (`defaultPrevented`), so the browser shows its warning. When not dirty (read-only, no change, after an undo, after a successful save, after a confirmed Done) or after the page has been left, it is not. A cancelled leave keeps the warning on. `window.confirm` is never called from `beforeunload`.
9. **Pending save**: while a save is pending the draft is still dirty, so 1, 3, 4, 7 and 8 apply.
10. **Reset to original**: asks only `editor.reset-confirm` (feature 5), never the discard question as well.

## Design

### Files

| File | State | Content |
| --- | --- | --- |
| `src/app/editor/unsaved-changes.guard.ts` | new | `LeaveGuarded` and `unsavedChangesGuard`, below. |
| `src/app/app.routes.ts` | change | `{ path: 'song/:key', component: ScorePage, canDeactivate: [unsavedChangesGuard] }`. |
| `src/app/app.config.ts` | change | `provideRouter(routes, withRouterConfig({ canceledNavigationResolution: 'computed' }))`. |
| `src/app/score/score-page/score-page.ts` | change | Implements `LeaveGuarded`; `done()` asks; the `beforeunload` effect. |
| `src/app/i18n/translations.ts` | change | `editor.discard-confirm` in both languages. |
| tests | already written | See the test plan. |

`score-page.html`, `score-page.scss`, `SongDraft`, `SaveControls` and the editor panel do not change.

### Guard

```ts
/** A page that may hold unsaved changes. */
export interface LeaveGuarded {
  /** May the page be left for a route whose song key is `nextKey` (null: not a song page)? */
  canLeave(nextKey: string | null): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<LeaveGuarded> = (component, current, _state, next) =>
  component.canLeave(nextSongKey(next.root, current));
```

`nextSongKey` walks the next `RouterStateSnapshot` tree from `next.root` and returns `paramMap.get('key')` of the snapshot whose `routeConfig === current.routeConfig` (the song route), or `null` when the next state has none. Comparing route configs, not URL strings, keeps it free of encoding questions (keys may contain spaces).

### `ScorePage`

```ts
export class ScorePage implements LeaveGuarded {
  constructor() {
    // Only while dirty: see Decisions (back/forward cache).
    effect((onCleanup) => {
      if (!this.draft()?.dirty()) return;
      const warn = (event: BeforeUnloadEvent) => {
        event.preventDefault();
        event.returnValue = true; // older browsers
      };
      window.addEventListener('beforeunload', warn);
      onCleanup(() => window.removeEventListener('beforeunload', warn));
    });
  }

  canLeave(nextKey: string | null): boolean {
    return nextKey === this.key() || this.confirmDiscard();
  }

  protected done(): void {
    if (this.confirmDiscard()) this.draft.set(null);
  }

  /** True when there is nothing to lose or the user agrees to lose it. */
  private confirmDiscard(): boolean {
    return !this.draft()?.dirty() || window.confirm(this.i18n.t('editor.discard-confirm'));
  }
}
```

`canLeave` must be public (the guard calls it). The effect's cleanup also runs when the component is destroyed, so leaving the page removes the listener. `backToList()` (Escape) and `onRestored()` stay as they are.

A trial implementation of exactly this design (then removed) passed all 635 tests, lint, prettier and the build with no warning.

## Test plan

| File | Covers |
| --- | --- |
| `src/app/score/score-page/score-page.leave.spec.ts` (new) | Behavior 1–10, through `RouterTestingHarness` with the app's own `appConfig` providers, `provideLocationMocks()` (in-memory history; `router.initialNavigation()` makes the router listen to back/forward), local edits over the score fixtures in memory, and a gate to hold saves back. `window.confirm` is spied (returns `false` unless a test says otherwise). Done: no ask when clean / after an undo / after save; asks once in en and hu; cancel keeps draft, selection ("Entry 1 / 6") and pill; confirm drops without writing; asks while a save is pending. Escape: panel close never asks; one ask before going to the list; cancel stays; confirm leaves; clean leaves silently. Router navigation: cancel resolves `false` and keeps URL, location and draft; confirm leaves and the song reopens read-only and unchanged; hu text; no ask in read-only, clean edit mode or after save; another song (same and other language) asks, cancel keeps the draft, confirm opens it read-only; same key in the other language and `?size=a5` keep the draft without asking; Done after a language change asks in Hungarian. Browser back (history `/hu`, `/en`, song): asks, cancel keeps URL and draft; after a cancelled back, a confirmed back lands on `/en` (fails with `'replace'`); clean back is silent. Reset: only the reset question. `beforeunload`: prevented only while dirty, toggles with save, undo and a confirmed Done, off after leaving, on after a cancelled leave. |
| `src/app/i18n/translations.spec.ts` (row added) | `editor.discard-confirm` in both languages. |
| `src/app/score/score-page/score-page.save.spec.ts` (changed) | "drops unsaved changes on a confirmed Done without saving" now confirms and expects one question; "clears the messages when edit mode ends" confirms before Done. |
| `src/app/score/score-page/score-page.notes.spec.ts` (changed) | "writes nothing to the store, and Done then Edit starts from the stored song" confirms the question on Done. |

Before implementation: 19 of 635 tests fail, for the right reason (nothing asks or warns yet, and the text is missing): 16 in `score-page.leave.spec.ts`, the `editor.discard-confirm` row in `translations.spec.ts`, and the changed Done tests in `score-page.save.spec.ts` and `score-page.notes.spec.ts` (they expect one question). 616 pass. The other leave tests (clean cases, panel close, same-key language change, `?size=`) already pass and pin what must not change.

## Acceptance criteria

- [ ] `npm test` passes: 635 tests, with no spec file edited.
- [ ] `npm run lint` passes. `HEAD` lints clean ("All files pass linting."), so any error or warning is new.
- [ ] `npm run build` passes with no warning (as at `HEAD`).
- [ ] `npm run test:scaffold` passes.
- [ ] `npx prettier --check src` passes.
- [ ] `git status` shows only: `unsaved-changes.guard.ts` (new), `app.routes.ts`, `app.config.ts`, `score-page.ts`, `translations.ts`, the four test files in the test plan (already written), this spec, the status line in `README.md`, and `docs/backlog.md` (already written).
- [ ] Manual, `npm start`, desktop Chrome. Open `http://localhost:4200/en`, click Ode to Joy (`/en/song/ode-to-joy`), Edit, select the first entry, click another tine ("Unsaved changes" shows).
  - Done → the dialog "Discard unsaved changes?" → Cancel: still editing, panel open, chord still there. Done → OK: read-only, shipped song.
  - Make the change again, Close the panel, press Escape → dialog → Cancel: still on the song. Escape → OK: the list.
  - Back on the song, make the change, press the browser's back button → dialog → Cancel: the URL bar still shows `/en/song/ode-to-joy`, and the browser's forward button is still greyed out. Back again → OK: the list at `/en`.
  - Make the change, press reload (⌘R): the browser's own "Reload site?" warning shows; Cancel keeps the change. Try closing the tab: "Leave site?" shows; cancel.
  - Save, then reload and Done: no dialog anywhere.
- [ ] Manual, same song: Reset to original with an unsaved change → only "Reset this song to the original? …" is asked, once.
- [ ] Manual, another URL: with an unsaved change on `http://localhost:4200/en/song/ode-to-joy`, type `http://localhost:4200/hu/song/ode-to-joy` in the address bar and press Enter: the browser's "Leave site?" warning shows (typing a URL loads a new page, so the guard cannot keep the draft here; the same-song language case without a reload is covered by the tests only, as the app has no language switcher on this page).
