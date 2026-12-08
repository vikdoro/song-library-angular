// Milestone 1, feature 2 "Language routes and interface text".
// Spec: docs/milestones/01-song-list-and-score-viewer/02-language-routes-and-interface-text.md
import { translate, translations } from './translations';

const EXPECTED: Record<string, { hu: string; en: string }> = {
  'app.title': { hu: 'Kalimba kották', en: 'Kalimba music' },
  'songs.subtitle': {
    hu: 'Kalimba kották 17 hangos C kalimbára',
    en: 'Kalimba scores for 17-key C kalimba',
  },
  'songs.drafts-header': { hu: 'Folyamatban', en: 'In Progress' },
  'song.not-found': { hu: 'Ez a dal nem található.', en: 'This song could not be found.' },
  'song.back-to-list': { hu: 'Vissza a dalokhoz', en: 'Back to the song list' },
  // Milestone 2, feature 3: docs/milestones/02-editor/03-edit-mode-and-entry-selection.md
  'editor.edit': { hu: 'Szerkesztés', en: 'Edit' },
  'editor.done': { hu: 'Kész', en: 'Done' },
  'editor.entry': { hu: 'Elem', en: 'Entry' },
  'editor.previous': { hu: '← előző', en: '← prev' },
  'editor.next': { hu: 'következő →', en: 'next →' },
  'editor.close': { hu: '× Bezárás', en: '× Close' },
  // Milestone 2, feature 4: docs/milestones/02-editor/04-note-and-timing-editing.md
  'editor.time': { hu: 'Hossz:', en: 'Time:' },
  // Milestone 2, feature 5: docs/milestones/02-editor/05-save-and-reset.md
  'editor.save': { hu: 'Mentés', en: 'Save' },
  'editor.saving': { hu: 'Mentés…', en: 'Saving…' },
  'editor.unsaved': { hu: 'Nem mentett változások', en: 'Unsaved changes' },
  'editor.saved': { hu: 'Mentve ✓', en: 'Saved ✓' },
  'editor.save-failed': { hu: 'Nem sikerült menteni ✗', en: 'Couldn’t save ✗' },
  'editor.save-errors': { hu: 'A dal nem menthető:', en: 'This song can’t be saved:' },
  'editor.save-warnings': { hu: 'Figyelmeztetések:', en: 'Warnings:' },
  'editor.reset': { hu: 'Eredeti visszaállítása', en: 'Reset to original' },
  'editor.reset-confirm': {
    hu: 'Visszaállítod a dal eredeti változatát? A módosításaid elvesznek.',
    en: 'Reset this song to the original? Your changes to it will be lost.',
  },
  'editor.reset-failed': { hu: 'Nem sikerült visszaállítani ✗', en: 'Couldn’t reset ✗' },
  'editor.discard-confirm': {
    hu: 'Elveted a nem mentett változásokat?',
    en: 'Discard unsaved changes?',
  },
  'songs.edited': { hu: 'Módosítva', en: 'Edited' },
  // Milestone 2, feature 8: docs/milestones/02-editor/08-bars-repeats-row-breaks-and-sections.md
  'editor.flags': { hu: 'Jelölők:', en: 'Flags:' },
  'editor.ends-bar': { hu: 'Ütem vége', en: 'Bar end' },
  'editor.row-start-a5': { hu: 'Új sor (A5)', en: 'New row (A5)' },
  'editor.row-start-a4': { hu: 'Új sor (A4)', en: 'New row (A4)' },
  'editor.starts-repeat': { hu: 'Ismétlés eleje', en: 'Repeat start' },
  'editor.ends-repeat': { hu: 'Ismétlés vége', en: 'Repeat end' },
  'editor.hidden': { hu: 'Rejtett', en: 'Hidden' },
  'editor.section-start': { hu: 'Szakasz eleje', en: 'Section start' },
  'editor.section-label': { hu: 'Szakasz neve', en: 'Section label' },
  'editor.row-starts-a4': { hu: 'Új sorok (A4):', en: 'New rows (A4):' },
  'editor.row-starts-a5': { hu: 'Új sorok (A5):', en: 'New rows (A5):' },
  // Milestone 2, feature 9: docs/milestones/02-editor/09-song-details.md
  'editor.title': { hu: 'Cím', en: 'Title' },
  'editor.details': { hu: 'Adatok', en: 'Details' },
  'editor.time-signature': { hu: 'Ütemmutató:', en: 'Time:' },
  'editor.row-length': { hu: 'Sorhossz:', en: 'Row length:' },
  'editor.bpm': { hu: 'Tempó (BPM):', en: 'BPM:' },
  'editor.break-after-bar': { hu: 'Sortörés ütemvégen', en: 'Break after bar' },
  'editor.published': { hu: 'Közzétéve', en: 'Published' },
  'editor.parked': { hu: 'Félretéve', en: 'Parked' },
  'editor.tags': { hu: 'Címkék:', en: 'Tags:' },
  'editor.origin': { hu: 'Eredet:', en: 'Origin:' },
  'editor.locale': { hu: 'Nyelv:', en: 'Language:' },
  // Milestone 2, feature 10: docs/milestones/02-editor/10-inline-lyrics.md
  'editor.syllable': { hu: 'Szótag', en: 'Syllable' },
  // Milestone 2, feature 11: docs/milestones/02-editor/11-apply-clear-and-shift-lyrics.md
  'editor.lyrics': { hu: 'Dalszöveg', en: 'Lyrics' },
  'editor.lyrics-text': {
    hu: 'Ide illeszd be a dalszöveget — a szótagolás automatikus',
    en: 'Paste raw lyrics here — syllables are split automatically',
  },
  'editor.apply-lyrics': { hu: 'Szöveg ráhelyezése', en: 'Apply lyrics' },
  'editor.clear-lyrics': { hu: 'Szöveg törlése', en: 'Clear lyrics' },
  'editor.shift-lyrics': { hu: 'Szöveg léptetése', en: 'Shift lyrics' },
  'editor.shift-lyrics-backward': { hu: 'Szöveg húzása hátra', en: 'Pull lyrics backward' },
  'editor.shift-lyrics-forward': { hu: 'Szöveg tolása előre', en: 'Push lyrics forward' },
  // Milestone 2, feature 12: docs/milestones/02-editor/12-phrase-editor.md
  'editor.phrases': { hu: 'Frázisok', en: 'Phrases' },
  'editor.no-lyrics': { hu: 'Még nincs dalszöveg', en: 'No lyrics yet' },
  'editor.phrase-break': { hu: 'Frázishatár előtte', en: 'Phrase break before' },
  // Milestone 2, feature 14: docs/milestones/02-editor/14-create-and-delete-songs.md
  'songs.new': { hu: '+ Új dal', en: '+ New song' },
  'songs.new-title': { hu: 'Cím', en: 'Title' },
  'songs.new-lang': { hu: 'Nyelv', en: 'Language' },
  'songs.lang-hu': { hu: 'Magyar', en: 'Hungarian' },
  'songs.lang-en': { hu: 'Angol', en: 'English' },
  'songs.lang-shared': { hu: 'Mindkét nyelv', en: 'Both languages' },
  'songs.create': { hu: 'Létrehozás', en: 'Create' },
  'songs.cancel': { hu: 'Mégse', en: 'Cancel' },
  'songs.create-failed': {
    hu: 'Nem sikerült létrehozni a dalt ✗',
    en: 'Couldn’t create the song ✗',
  },
  'songs.local': { hu: 'Saját', en: 'Yours' },
  'editor.delete': { hu: 'Dal törlése', en: 'Delete song' },
  'editor.delete-confirm': {
    hu: 'Törlöd ezt a dalt? Ez nem vonható vissza.',
    en: 'Delete this song? This can’t be undone.',
  },
  'editor.delete-failed': { hu: 'Nem sikerült törölni ✗', en: 'Couldn’t delete ✗' },
};

describe('translations', () => {
  it('has a hu and an en dictionary and nothing else', () => {
    expect(Object.keys(translations).sort()).toEqual(['en', 'hu']);
  });

  it('has the same keys in both languages', () => {
    expect(Object.keys(translations.hu).sort()).toEqual(Object.keys(translations.en).sort());
  });

  it('has a non-empty string for every key', () => {
    for (const lang of ['hu', 'en'] as const) {
      for (const [key, value] of Object.entries(translations[lang])) {
        expect(typeof value, `${lang} ${key}`).toBe('string');
        expect(value.trim(), `${lang} ${key}`).not.toBe('');
      }
    }
  });

  it.each(Object.entries(EXPECTED))('has the agreed text for %s', (key, text) => {
    expect(translations.hu[key as keyof typeof translations.hu]).toBe(text.hu);
    expect(translations.en[key as keyof typeof translations.en]).toBe(text.en);
  });

  // The editor's Parked checkbox (milestone 2, feature 9) is the only Parked text allowed.
  it('carries no Parked group or booklet texts', () => {
    const others = (lang: 'hu' | 'en') =>
      Object.entries(translations[lang]).filter(([k]) => k !== 'editor.parked');
    const keys = others('en').map(([k]) => k);
    expect(keys.filter((k) => /parked|^guide\.|^cover\.|^toc\.|^copyright\./.test(k))).toEqual([]);
    const all = JSON.stringify([others('hu'), others('en')]);
    expect(all).not.toMatch(/Parked|Félretéve|Kft\.|Budapest/);
  });
});

describe('translate', () => {
  it('returns the text for the given language', () => {
    expect(translate('hu', 'songs.drafts-header')).toBe('Folyamatban');
    expect(translate('en', 'songs.drafts-header')).toBe('In Progress');
  });

  it('falls back to English for an unknown language', () => {
    expect(translate('de', 'app.title')).toBe('Kalimba music');
    expect(translate('', 'app.title')).toBe('Kalimba music');
  });

  it('returns the key itself for an unknown key, without throwing', () => {
    expect(translate('hu', 'no.such-key')).toBe('no.such-key');
    expect(translate('de', 'no.such-key')).toBe('no.such-key');
  });
});
