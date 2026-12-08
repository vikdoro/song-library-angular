// Milestone 2, feature 10 "Inline lyrics": the old tests/finalizeSyllable.test.ts, unchanged in
// meaning. Spec: docs/milestones/02-editor/10-inline-lyrics.md
import { finalizeSyllable } from './finalize-syllable';

describe('finalizeSyllable', () => {
  it('turns a single trailing space into the continuation hyphen', () => {
    expect(finalizeSyllable('far ')).toBe('far -');
  });

  it('collapses several trailing spaces into one continuation hyphen', () => {
    expect(finalizeSyllable('far   ')).toBe('far -');
  });

  it('treats trailing tabs and other whitespace like spaces', () => {
    expect(finalizeSyllable('far\t')).toBe('far -');
  });

  it('leaves text without trailing whitespace unchanged', () => {
    expect(finalizeSyllable('far')).toBe('far');
    expect(finalizeSyllable('Bingo,')).toBe('Bingo,');
  });

  it('leaves an already hyphenated syllable unchanged', () => {
    expect(finalizeSyllable('far -')).toBe('far -');
  });

  it('drops whitespace after an existing hyphen instead of adding a second one', () => {
    expect(finalizeSyllable('far - ')).toBe('far -');
    expect(finalizeSyllable('far-  ')).toBe('far-');
  });

  it('does not touch inner or leading spaces', () => {
    expect(finalizeSyllable('a b')).toBe('a b');
    expect(finalizeSyllable(' far')).toBe(' far');
    expect(finalizeSyllable('a b ')).toBe('a b -');
  });

  it('returns undefined for empty or whitespace-only text', () => {
    expect(finalizeSyllable('')).toBeUndefined();
    expect(finalizeSyllable(' ')).toBeUndefined();
    expect(finalizeSyllable('   ')).toBeUndefined();
  });

  it('works on non-ASCII syllables', () => {
    expect(finalizeSyllable('pely ')).toBe('pely -');
    expect(finalizeSyllable('hó ')).toBe('hó -');
  });

  // Added: the inline field writes finalizeSyllable(text) on every keystroke, so it must be stable.
  it('is idempotent', () => {
    for (const text of ['far ', 'far - ', 'far-  ', 'a b ', ' far', '', '  ', 'hó ']) {
      const once = finalizeSyllable(text);
      expect(finalizeSyllable(once ?? '')).toBe(once);
    }
  });
});
