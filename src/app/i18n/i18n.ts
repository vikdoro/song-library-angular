import { DOCUMENT, effect, inject, Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { Lang, langFromUrl } from './lang';
import { translate, TranslationKey } from './translations';

@Injectable({ providedIn: 'root' })
export class I18n {
  private readonly router = inject(Router);

  readonly lang: Signal<Lang> = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => langFromUrl(event.urlAfterRedirects)),
    ),
    { initialValue: langFromUrl(this.router.url), requireSync: false },
  );

  constructor() {
    const document = inject(DOCUMENT);
    effect(() => {
      document.documentElement.lang = this.lang();
    });
  }

  t(key: TranslationKey): string {
    return translate(this.lang(), key);
  }
}
