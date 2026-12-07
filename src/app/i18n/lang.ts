import { CanMatchFn } from '@angular/router';

export const LANGS = ['hu', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';

export function isLang(value: unknown): value is Lang {
  return LANGS.some((lang) => lang === value);
}

export function langFromUrl(url: string): Lang {
  const [path] = url.split(/[?#]/);
  const segment = path.split('/')[1];
  return isLang(segment) ? segment : DEFAULT_LANG;
}

// Route paths take no regex, so this stands in for `/:lang(hu|en)`.
export const langCanMatch: CanMatchFn = (_route, segments) => isLang(segments[0]?.path);
