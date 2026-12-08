// Milestone 2, feature 14 "Create and delete songs": the "New song" button and form of the song
// list, which creates a draft in this browser and opens it in the editor.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { EditRequest } from '../../editor/edit-request';
import { I18n } from '../../i18n/i18n';
import type { TranslationKey } from '../../i18n/translations';
import type { SongFolder } from '../../music/demo/demo-songs';
import { newSong } from '../../music/new-song';
import { SongStore } from '../../music/store/song-store';

/** A button that opens a small form asking for a new song's title and language. */
@Component({
  selector: 'app-new-song',
  templateUrl: './new-song.html',
  styleUrl: './new-song.scss',
})
export class NewSong {
  protected readonly i18n = inject(I18n);
  private readonly store = inject(SongStore);
  private readonly router = inject(Router);
  private readonly editRequest = inject(EditRequest);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly langs: readonly SongFolder[] = ['hu', 'en', 'shared'];
  protected readonly langLabels: Record<SongFolder, TranslationKey> = {
    hu: 'songs.lang-hu',
    en: 'songs.lang-en',
    shared: 'songs.lang-shared',
  };

  protected readonly open = signal(false);
  protected readonly title = signal('');
  protected readonly lang = signal<SongFolder>('hu');
  private readonly busy = signal(false);
  protected readonly failed = signal(false);
  protected readonly disabled = computed(() => this.busy() || !this.title().trim());

  /** Every opening starts empty, in the page language, with the title field focused. */
  protected show(): void {
    this.title.set('');
    this.lang.set(this.i18n.lang());
    this.failed.set(false);
    this.open.set(true);
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLInputElement>('.new-song-title')?.focus(),
      { injector: this.injector },
    );
  }

  protected cancel(): void {
    this.open.set(false);
  }

  protected setTitle(event: Event): void {
    this.title.set((event.target as HTMLInputElement).value);
  }

  protected setLang(event: Event): void {
    this.lang.set((event.target as HTMLSelectElement).value as SongFolder);
  }

  protected async create(event: Event): Promise<void> {
    event.preventDefault();
    if (this.disabled()) return;
    const lang = this.lang();
    this.busy.set(true);
    this.failed.set(false);
    try {
      const created = await this.store.create(newSong(this.title()), lang);
      const { key } = created.song;
      this.editRequest.request(key);
      this.router.navigate(['/', lang === 'shared' ? this.i18n.lang() : lang, 'song', key]);
    } catch {
      this.failed.set(true);
    } finally {
      this.busy.set(false);
    }
  }
}
