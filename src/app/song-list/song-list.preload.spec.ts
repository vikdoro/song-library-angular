// Milestone 1, feature 7 "Entry rendering": the song list preloads the notation images,
// as the old Songs.vue did, so a score opens without the duration signs popping in.
// Spec: docs/milestones/01-song-list-and-score-viewer/07-entry-rendering.md
//
// Own file on purpose: preloadNotation() caches per page load, and each spec file gets
// fresh module state, so the count below starts from zero.
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { SongSource, StoredSong } from '../music/store/song-source';
import { SONG_SOURCE } from '../music/store/song-store';

class EmptySource implements SongSource {
  readonly id = 'demo' as const;
  async list(): Promise<StoredSong[]> {
    return [];
  }
  async get() {
    return undefined;
  }
  save(): Promise<void> {
    return Promise.reject(new Error('not used'));
  }
  create(): Promise<StoredSong> {
    return Promise.reject(new Error('not used'));
  }
  delete(): Promise<void> {
    return Promise.reject(new Error('not used'));
  }
  reset(): Promise<void> {
    return Promise.reject(new Error('not used'));
  }
}

describe('song list: notation preload', () => {
  it('starts loading the 13 notation images once when the list opens', async () => {
    const image = vi.spyOn(window, 'Image');
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: SONG_SOURCE, useValue: new EmptySource() }],
    });
    const harness = await RouterTestingHarness.create();
    expect(image).not.toHaveBeenCalled();

    await harness.navigateByUrl('/en');
    await harness.fixture.whenStable();
    expect(image).toHaveBeenCalledTimes(13);

    await harness.navigateByUrl('/hu');
    await harness.fixture.whenStable();
    expect(image).toHaveBeenCalledTimes(13);
  });
});
