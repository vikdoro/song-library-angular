import { DEFAULT_LANG, isLang, Lang } from './lang';

// `en` defines the keys; `hu` must provide every one of them.
const en = {
  'app.title': 'Kalimba music',
  'songs.subtitle': 'Kalimba scores for 17-key C kalimba',
  'songs.drafts-header': 'In Progress',
  'songs.edited': 'Edited',
  'song.not-found': 'This song could not be found.',
  'song.back-to-list': 'Back to the song list',
  'editor.edit': 'Edit',
  'editor.done': 'Done',
  'editor.entry': 'Entry',
  'editor.previous': '← prev',
  'editor.next': 'next →',
  'editor.close': '× Close',
  'editor.insert-entry': 'Insert entry',
  'editor.delete-entry': 'Delete entry',
  'editor.time': 'Time:',
  'editor.flags': 'Flags:',
  'editor.ends-bar': 'Bar end',
  'editor.row-start-a5': 'New row (A5)',
  'editor.row-start-a4': 'New row (A4)',
  'editor.starts-repeat': 'Repeat start',
  'editor.ends-repeat': 'Repeat end',
  'editor.hidden': 'Hidden',
  'editor.section-start': 'Section start',
  'editor.section-label': 'Section label',
  'editor.row-starts-a4': 'New rows (A4):',
  'editor.row-starts-a5': 'New rows (A5):',
  'editor.save': 'Save',
  'editor.saving': 'Saving…',
  'editor.unsaved': 'Unsaved changes',
  'editor.saved': 'Saved ✓',
  'editor.save-failed': 'Couldn’t save ✗',
  'editor.save-errors': 'This song can’t be saved:',
  'editor.save-warnings': 'Warnings:',
  'editor.reset': 'Reset to original',
  'editor.reset-confirm': 'Reset this song to the original? Your changes to it will be lost.',
  'editor.reset-failed': 'Couldn’t reset ✗',
  'editor.discard-confirm': 'Discard unsaved changes?',
} as const satisfies Record<string, string>;

export type TranslationKey = keyof typeof en;

const hu: Record<TranslationKey, string> = {
  'app.title': 'Kalimba kották',
  'songs.subtitle': 'Kalimba kották 17 hangos C kalimbára',
  'songs.drafts-header': 'Folyamatban',
  'songs.edited': 'Módosítva',
  'song.not-found': 'Ez a dal nem található.',
  'song.back-to-list': 'Vissza a dalokhoz',
  'editor.edit': 'Szerkesztés',
  'editor.done': 'Kész',
  'editor.entry': 'Elem',
  'editor.previous': '← előző',
  'editor.next': 'következő →',
  'editor.close': '× Bezárás',
  'editor.insert-entry': 'Elem beszúrása',
  'editor.delete-entry': 'Elem törlése',
  'editor.time': 'Hossz:',
  'editor.flags': 'Jelölők:',
  'editor.ends-bar': 'Ütem vége',
  'editor.row-start-a5': 'Új sor (A5)',
  'editor.row-start-a4': 'Új sor (A4)',
  'editor.starts-repeat': 'Ismétlés eleje',
  'editor.ends-repeat': 'Ismétlés vége',
  'editor.hidden': 'Rejtett',
  'editor.section-start': 'Szakasz eleje',
  'editor.section-label': 'Szakasz neve',
  'editor.row-starts-a4': 'Új sorok (A4):',
  'editor.row-starts-a5': 'Új sorok (A5):',
  'editor.save': 'Mentés',
  'editor.saving': 'Mentés…',
  'editor.unsaved': 'Nem mentett változások',
  'editor.saved': 'Mentve ✓',
  'editor.save-failed': 'Nem sikerült menteni ✗',
  'editor.save-errors': 'A dal nem menthető:',
  'editor.save-warnings': 'Figyelmeztetések:',
  'editor.reset': 'Eredeti visszaállítása',
  'editor.reset-confirm': 'Visszaállítod a dal eredeti változatát? A módosításaid elvesznek.',
  'editor.reset-failed': 'Nem sikerült visszaállítani ✗',
  'editor.discard-confirm': 'Elveted a nem mentett változásokat?',
};

export const translations: Record<Lang, Record<TranslationKey, string>> = { hu, en };

function isKey(key: string): key is TranslationKey {
  return Object.hasOwn(en, key);
}

export function translate(lang: string, key: string): string {
  return isKey(key) ? translations[isLang(lang) ? lang : DEFAULT_LANG][key] : key;
}
