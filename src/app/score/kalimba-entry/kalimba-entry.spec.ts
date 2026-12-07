// Milestone 1, feature 7 "Entry rendering".
// Spec: docs/milestones/01-song-list-and-score-viewer/07-entry-rendering.md
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Entry } from '../../music/types';
import { TINE_NOTES } from '../../print/layout';
import { KalimbaEntry } from './kalimba-entry';
import { ENTRY_FIXTURES } from './kalimba-entry.fixtures';

let fixture: ComponentFixture<KalimbaEntry>;

function render(entry: Entry, noLyrics?: boolean): HTMLElement {
  fixture = TestBed.createComponent(KalimbaEntry);
  fixture.componentRef.setInput('entry', entry);
  if (noLyrics !== undefined) fixture.componentRef.setInput('noLyrics', noLyrics);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}
const fx = (name: string) => {
  const f = ENTRY_FIXTURES.find((x) => x.name === name);
  if (!f) throw new Error(`no fixture ${name}`);
  return render(f.entry, f.noLyrics);
};

const text = (el: Element | null | undefined) =>
  (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
const tines = (host: HTMLElement) =>
  Array.from(host.querySelectorAll('.kalimba-layout > .kalimba-tine'));
/** Per tine: the note name when it shows a note image, '.' for a tick, '|' for a tick in the ruler segment. */
function tineMap(host: HTMLElement): string {
  return tines(host)
    .map((t, i) => {
      const img = t.querySelector('.note-image');
      if (img) {
        expect(img.classList.contains(TINE_NOTES[i])).toBe(true);
        return TINE_NOTES[i];
      }
      return t.querySelector('.tine-tick')?.classList.contains('in-segment') ? '|' : '.';
    })
    .join(' ');
}
const left = (host: HTMLElement) => host.querySelector('.thumb-column-left')!;
const right = (host: HTMLElement) => host.querySelector('.thumb-column-right')!;
/** "<note> <dots> <number> <duration file> [full]" for a column showing one note, '' when empty. */
function column(col: Element): string {
  const content = col.querySelector(':scope > .thumb-column-content');
  if (!content) return '';
  const img = content.querySelector(':scope > img.time-notation');
  return [
    text(content.querySelector(':scope > .display-note')),
    content.querySelectorAll(':scope > .note-dot-container > .note-dot').length,
    text(content.querySelector(':scope > .display-number')),
    img?.getAttribute('src'),
    img?.classList.contains('time-notation--full') ? 'full' : '',
  ]
    .join(' ')
    .trim();
}
const lyric = (col: Element) =>
  text(col.querySelector('.thumb-column-content > .lyric-container > .lyric'));

describe('kalimba entry: tine layout', () => {
  it('draws 17 tines in TINE_NOTES order with middle C marked', () => {
    const host = fx('left-note');
    expect(host.querySelectorAll('.entry > .bw-note-container > .kalimba-layout')).toHaveLength(1);
    const all = tines(host);
    expect(all).toHaveLength(17);
    expect(all.map((t) => t.classList.contains('middle-c'))).toEqual(
      TINE_NOTES.map((_, i) => i === 8),
    );
    // Ticks carry the note letter as a title.
    expect(all.map((t) => t.querySelector('.tine-tick')?.getAttribute('title') ?? '-')).toEqual([
      'D',
      'B',
      'G',
      'E',
      'C',
      'A',
      'F',
      '-',
      'C',
      'E',
      'G',
      'B',
      'D',
      'F',
      'A',
      'C',
      'E',
    ]);
  });
});

describe('kalimba entry: the fixtures the milestone names', () => {
  it('left note: a note image on its tine and the note in the left column', () => {
    const host = fx('left-note');
    expect(tineMap(host)).toBe('. . . . . . . d | . . . . . . . .');
    expect(column(left(host))).toBe('D 0 2 notation/fourth.svg');
    expect(column(right(host))).toBe('');
    expect(host.querySelector('.thumb-column-divider')).not.toBeNull();
  });

  it('right note: the note in the right column', () => {
    const host = fx('right-note');
    expect(tineMap(host)).toBe('. . . . . . . . | | g . . . . . .');
    expect(column(left(host))).toBe('');
    expect(column(right(host))).toBe('G 0 5 notation/half.svg');
  });

  it('chord: one note per thumb, the ruler marked from each note to middle C', () => {
    const host = fx('chord');
    expect(tineMap(host)).toBe('. . . . c1 | | | | e . . . . . . .');
    expect(column(left(host))).toBe('C 1 1 notation/fourth.svg');
    expect(column(right(host))).toBe('E 0 3 notation/fourth.svg');
  });

  it('two separate notes on one thumb show only the first, in entry order', () => {
    const host = fx('chord-one-side');
    expect(tineMap(host)).toBe('. . . . . . . . | | g | d1 . . . .');
    expect(column(right(host))).toBe('G 0 5 notation/fourth.svg');
    expect(right(host).querySelector('.glissando-notes')).toBeNull();
  });

  it('glissando: first and last tine with a wavy sign, and one duration sign', () => {
    const host = fx('glissando-right');
    expect(tineMap(host)).toBe('. . . . . . . . | e g b . . . . .');
    const content = right(host).querySelector('.thumb-column-content')!;
    const ends = Array.from(content.querySelectorAll('.glissando-notes > .glissando-note'));
    expect(
      ends.map(
        (g) =>
          `${text(g.querySelector('.display-note'))}${text(g.querySelector('.display-number'))}`,
      ),
    ).toEqual(['E3', 'B7']);
    expect(content.querySelector('.glissando-notes > svg.glissando-sign path')).not.toBeNull();
    expect(content.querySelectorAll(':scope > img.time-notation')).toHaveLength(1);
    expect(content.querySelector(':scope > img.time-notation')?.getAttribute('src')).toBe(
      'notation/eighth.svg',
    );
    expect(column(left(host))).toBe('');
  });

  it('glissando on the left runs from the outer tine to the inner one, with its lyric', () => {
    const host = fx('glissando-left');
    const ends = Array.from(left(host).querySelectorAll('.glissando-note'));
    expect(ends.map((g) => text(g.querySelector('.display-note')))).toEqual(['A', 'D']);
    expect(lyric(left(host))).toBe('glis');
  });

  it('rest: only the rest sign, no tines or columns', () => {
    const host = fx('rest-half');
    expect(host.querySelector('.bw-note-container')).toBeNull();
    expect(host.querySelector('.thumb-columns')).toBeNull();
    const img = host.querySelector('.entry > .rest-container > img.rest-notation');
    expect(img?.getAttribute('src')).toBe('notation/half-rest.svg');
    expect(host.querySelector('.rest-container')?.classList.contains('fixMeHidden')).toBe(false);
  });

  it('rest without notes: a rest sign without a src', () => {
    const host = fx('rest-empty');
    const img = host.querySelector('.rest-container > img.rest-notation');
    expect(img).not.toBeNull();
    expect(img?.hasAttribute('src')).toBe(false);
  });

  it('hidden entry: tines stay, the columns are made invisible', () => {
    const host = fx('hidden');
    expect(tineMap(host)).toBe('. . . . . a | | | . . . . . . . .');
    expect(host.querySelector('.thumb-columns')?.classList.contains('fixMeHidden')).toBe(true);
    expect(column(left(host))).toBe('A 0 6 notation/fourth.svg');
  });

  it('hidden rest: the rest sign is made invisible', () => {
    const host = fx('hidden-rest');
    expect(host.querySelector('.rest-container')?.classList.contains('fixMeHidden')).toBe(true);
    expect(host.querySelector('.rest-notation')?.getAttribute('src')).toBe(
      'notation/eighth-rest.svg',
    );
  });

  it('lyrics: shown under the column of the note that carries them', () => {
    const host = fx('lyrics');
    expect(lyric(left(host))).toBe('Twin');
    expect(right(host).querySelector('.lyric-container')).toBeNull();

    const chord = fx('chord-lyrics');
    expect(lyric(right(chord))).toBe('kle');
    expect(left(chord).querySelector('.lyric-container')).toBeNull();
  });

  it('no lyric container when no note has lyrics', () => {
    const host = fx('chord');
    expect(host.querySelector('.lyric-container')).toBeNull();
  });
});

describe('kalimba entry: other cases', () => {
  it('noLyrics adds the no-lyrics class to the columns', () => {
    expect(fx('no-lyrics').querySelector('.thumb-columns')?.classList.contains('no-lyrics')).toBe(
      true,
    );
    expect(fx('right-note').querySelector('.thumb-columns')?.classList.contains('no-lyrics')).toBe(
      false,
    );
  });

  it('solo middle C goes right by default and left with middleCSide left', () => {
    const r = fx('middle-c-right');
    expect(tineMap(r)).toBe('. . . . . . . . c . . . . . . . .');
    expect(column(right(r))).toBe('C 0 1 notation/fourth.svg');
    expect(column(left(r))).toBe('');
    const l = fx('middle-c-left');
    expect(column(left(l))).toBe('C 0 1 notation/fourth.svg');
    expect(column(right(l))).toBe('');
  });

  it('middle C in a chord goes to the other thumb', () => {
    const host = fx('middle-c-chord');
    expect(column(left(host))).toBe('D 0 2 notation/fourth.svg');
    expect(column(right(host))).toBe('C 0 1 notation/fourth.svg');
  });

  it('octave dots and the full-note sign', () => {
    expect(column(right(fx('full-two-dots')))).toBe('E 2 3 notation/full.svg full');
    expect(column(left(fx('dotted-half')))).toBe('D 2 2 notation/dotted-half.svg');
    expect(column(right(fx('dotted-eighth')))).toBe('F 1 4 notation/dotted-eighth.svg');
    expect(column(right(fx('sixteenth')))).toBe('A 1 6 notation/sixteenth.svg');
  });

  it('updates when the entry input changes', () => {
    const host = render({ notes: [{ note: 'd', time: 'fourth' }] });
    fixture.componentRef.setInput('entry', { notes: [{ note: 'rest', time: 'fourth' }] });
    fixture.detectChanges();
    expect(host.querySelector('.bw-note-container')).toBeNull();
    expect(host.querySelector('.rest-notation')?.getAttribute('src')).toBe(
      'notation/fourth-rest.svg',
    );
  });

  it('draws no playing indicator (audio is out of scope)', () => {
    const host = fx('chord');
    expect(host.querySelector('.thumb-playing-indicator')).toBeNull();
    expect(host.querySelector('.kalimba-layout.playing')).toBeNull();
  });
});
