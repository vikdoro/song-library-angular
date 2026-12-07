// Milestone 1, feature 2 "Language routes and interface text".
// Spec: docs/milestones/01-song-list-and-score-viewer/02-language-routes-and-interface-text.md
// Feature 5 replaced the placeholder page with the song list and added the song placeholder
// at song/:key (docs/milestones/01-song-list-and-score-viewer/05-song-list.md). Feature 8
// replaced that placeholder with the score page (08-score-page.md).
import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { I18n } from './i18n/i18n';

const HU_TITLE = 'Kalimba kották';
const HU_SUBTITLE = 'Kalimba kották 17 hangos C kalimbára';
const EN_TITLE = 'Kalimba music';
const EN_SUBTITLE = 'Kalimba scores for 17-key C kalimba';

describe('language routes', () => {
  let harness: RouterTestingHarness;
  let router: Router;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
  });

  const text = () => (harness.routeNativeElement?.textContent ?? '').replace(/\s+/g, ' ').trim();

  it.each([
    '/',
    '/does-not-exist',
    '/de',
    '/EN',
    '/Hu',
    '/any/deep/link',
    '/hu/unknown',
    '/en/unknown/deeper',
    '/hu/song',
    '/hu/song/a/b',
  ])('%s redirects to /en', async (url) => {
    await harness.navigateByUrl(url);
    expect(router.url).toBe('/en');
  });

  it.each(['/hu', '/en'])('%s stays on its own URL', async (url) => {
    await harness.navigateByUrl(url);
    expect(router.url).toBe(url);
  });

  it.each([
    ['/hu/song/the water is wide', '/hu/song/the%20water%20is%20wide'],
    ['/en/song/ode-to-joy', '/en/song/ode-to-joy'],
  ])('%s stays on its own URL (score page)', async (url, encoded) => {
    await harness.navigateByUrl(url);
    expect(router.url).toBe(encoded);
  });

  const subtitle = () =>
    (harness.routeNativeElement?.querySelector('.subtitle')?.textContent ?? '').trim();
  const logoAlt = () =>
    harness.routeNativeElement?.querySelector('img#app-logo')?.getAttribute('alt');

  it('shows the Hungarian song list header under /hu', async () => {
    await harness.navigateByUrl('/hu');
    expect(logoAlt()).toBe(HU_TITLE);
    expect(subtitle()).toBe(HU_SUBTITLE);
    expect(text()).not.toContain(EN_SUBTITLE);
  });

  it('shows the English song list header under /en', async () => {
    await harness.navigateByUrl('/en');
    expect(logoAlt()).toBe(EN_TITLE);
    expect(subtitle()).toBe(EN_SUBTITLE);
    expect(text()).not.toContain(HU_SUBTITLE);
  });

  it('shows the English song list after the / redirect', async () => {
    await harness.navigateByUrl('/');
    expect(subtitle()).toBe(EN_SUBTITLE);
  });

  it('updates text on screen when going from /hu to /en and back', async () => {
    await harness.navigateByUrl('/hu');
    expect(subtitle()).toBe(HU_SUBTITLE);
    await harness.navigateByUrl('/en');
    harness.detectChanges();
    expect(subtitle()).toBe(EN_SUBTITLE);
    expect(logoAlt()).toBe(EN_TITLE);
    await harness.navigateByUrl('/hu');
    harness.detectChanges();
    expect(subtitle()).toBe(HU_SUBTITLE);
    expect(logoAlt()).toBe(HU_TITLE);
  });

  it('lists the demo songs under /hu, Christmas song included, draft under the heading', async () => {
    await harness.navigateByUrl('/hu');
    await harness.fixture.whenStable();
    harness.detectChanges();
    const items = Array.from(
      (harness.routeNativeElement as HTMLElement).querySelectorAll('a.song, .drafts-header'),
    ).map((el) =>
      el.classList.contains('drafts-header')
        ? `## ${el.textContent?.trim()}`
        : (el.querySelector('.song-title')?.textContent?.trim() ?? ''),
    );
    expect(items).toEqual([
      'Mennyből az angyal',
      'Tavaszi szél vizet áraszt',
      'Tavaszi szél vizet áraszt',
      '## Folyamatban',
      'Én elmentem a vásárba félpénzzel',
    ]);
  });
});

describe('I18n service', () => {
  let harness: RouterTestingHarness;
  let i18n: I18n;
  let doc: Document;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    i18n = TestBed.inject(I18n);
    doc = TestBed.inject(DOCUMENT);
    harness = await RouterTestingHarness.create();
  });

  it('is en before any navigation', () => {
    expect(i18n.lang()).toBe('en');
    expect(i18n.t('app.title')).toBe(EN_TITLE);
  });

  it('follows the language in the URL', async () => {
    await harness.navigateByUrl('/hu');
    expect(i18n.lang()).toBe('hu');
    expect(i18n.t('songs.drafts-header')).toBe('Folyamatban');
    await harness.navigateByUrl('/en');
    expect(i18n.lang()).toBe('en');
    expect(i18n.t('songs.drafts-header')).toBe('In Progress');
  });

  it('uses the URL after redirects', async () => {
    await harness.navigateByUrl('/hu');
    await harness.navigateByUrl('/hu/unknown');
    expect(i18n.lang()).toBe('en');
  });

  it('sets the document language to the current language', async () => {
    await harness.navigateByUrl('/hu');
    await harness.fixture.whenStable();
    expect(doc.documentElement.lang).toBe('hu');
    await harness.navigateByUrl('/en');
    await harness.fixture.whenStable();
    expect(doc.documentElement.lang).toBe('en');
  });
});
