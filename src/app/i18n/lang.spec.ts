// Milestone 1, feature 2 "Language routes and interface text".
// Spec: docs/milestones/01-song-list-and-score-viewer/02-language-routes-and-interface-text.md
import { DEFAULT_LANG, LANGS, isLang, langFromUrl } from './lang';

describe('lang', () => {
  it('supports exactly hu and en, with en as the default', () => {
    expect([...LANGS].sort()).toEqual(['en', 'hu']);
    expect(DEFAULT_LANG).toBe('en');
  });

  it.each(['hu', 'en'])('isLang accepts %s', (value) => {
    expect(isLang(value)).toBe(true);
  });

  it.each(['HU', 'En', 'de', '', ' en', 'en ', 'english'])('isLang rejects %j', (value) => {
    expect(isLang(value)).toBe(false);
  });

  it.each([undefined, null, 1, {}, ['en']])('isLang rejects non-string %j', (value) => {
    expect(isLang(value)).toBe(false);
  });

  it.each([
    ['/hu', 'hu'],
    ['/en', 'en'],
    ['/hu/song/the%20water%20is%20wide', 'hu'],
    ['/en/song/x', 'en'],
    ['/hu?x=1', 'hu'],
    ['/hu#top', 'hu'],
    ['/hu/', 'hu'],
    ['/', 'en'],
    ['', 'en'],
    ['/de', 'en'],
    ['/HU', 'en'],
    ['/hungary', 'en'],
    ['/does-not-exist/hu', 'en'],
  ])('langFromUrl(%j) is %s', (url, expected) => {
    expect(langFromUrl(url)).toBe(expected);
  });
});
