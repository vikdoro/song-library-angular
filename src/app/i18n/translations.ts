import { DEFAULT_LANG, isLang, Lang } from './lang';

// `en` defines the keys; `hu` must provide every one of them.
const en = {
  'app.title': 'Kalimba music',
  'songs.subtitle': 'Kalimba scores for 17-key C kalimba',
  'songs.drafts-header': 'In Progress',
  'song.not-found': 'This song could not be found.',
  'song.back-to-list': 'Back to the song list',
  'editor.edit': 'Edit',
  'editor.done': 'Done',
  'editor.entry': 'Entry',
  'editor.previous': '← prev',
  'editor.next': 'next →',
  'editor.close': '× Close',
  'editor.time': 'Time:',
} as const satisfies Record<string, string>;

export type TranslationKey = keyof typeof en;

const hu: Record<TranslationKey, string> = {
  'app.title': 'Kalimba kották',
  'songs.subtitle': 'Kalimba kották 17 hangos C kalimbára',
  'songs.drafts-header': 'Folyamatban',
  'song.not-found': 'Ez a dal nem található.',
  'song.back-to-list': 'Vissza a dalokhoz',
  'editor.edit': 'Szerkesztés',
  'editor.done': 'Kész',
  'editor.entry': 'Elem',
  'editor.previous': '← előző',
  'editor.next': 'következő →',
  'editor.close': '× Bezárás',
  'editor.time': 'Hossz:',
};

export const translations: Record<Lang, Record<TranslationKey, string>> = { hu, en };

function isKey(key: string): key is TranslationKey {
  return Object.hasOwn(en, key);
}

export function translate(lang: string, key: string): string {
  return isKey(key) ? translations[isLang(lang) ? lang : DEFAULT_LANG][key] : key;
}
