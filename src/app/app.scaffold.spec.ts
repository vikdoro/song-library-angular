// Milestone 1, feature 1 "Scaffold and deploy".
// Spec: docs/milestones/01-song-list-and-score-viewer/01-scaffold-and-deploy.md
// Feature 2 removed the English heading test: the shell is only <router-outlet />
// (docs/milestones/01-song-list-and-score-viewer/02-language-routes-and-interface-text.md).
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App scaffold', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('has a router outlet for later features', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('router-outlet')).not.toBeNull();
  });

  it('does not ship the Angular CLI welcome page', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).not.toMatch(/Hello, |Congratulations|Explore the Docs/);
  });

  it.each(['/', '/en', '/hu/song/the water is wide', '/any/deep/link'])(
    'navigating to %s succeeds without a router error',
    async (url) => {
      TestBed.createComponent(App);
      const router = TestBed.inject(Router);
      await expect(router.navigateByUrl(url)).resolves.toBe(true);
    },
  );
});
