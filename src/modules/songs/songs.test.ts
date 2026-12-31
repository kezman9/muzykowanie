import { describe, expect, it } from 'vitest';
import { blackKeys, guitarPosition, INSTRUMENTS, instrumentInfo } from '../core';
import { arrange, songsForLevel, SONG_GROUPS, SONGS, validateSong, type Arrangement } from './index';

const chords = (a: Arrangement) => {
  const groups = new Map<number, typeof a.notes>();
  for (const n of a.notes) groups.set(n.t, [...(groups.get(n.t) ?? []), n]);
  return [...groups.values()];
};
/** Układ bez czasu w ms, żeby samo tempo nie liczyło się jako różnica. */
const shape = (a: Arrangement) =>
  a.notes.map((n) => `${(n.t / a.beatMs).toFixed(2)}:${n.key}`).join(' ');

describe('katalog', () => {
  it('każda piosenka należy do jednej grupy', () => {
    const grouped = SONG_GROUPS.flatMap((g) => g.songs);
    expect([...grouped].sort()).toEqual(SONGS.map((s) => s.id).sort());
  });

  it('ma co najmniej 15 piosenek o unikalnych id', () => {
    expect(SONGS.length).toBeGreaterThanOrEqual(15);
    expect(new Set(SONGS.map((s) => s.id)).size).toBe(SONGS.length);
  });

  it.each(SONGS.map((s) => [s.title, s] as const))('%s ma poprawny zapis', (_, song) => {
    expect(validateSong(song)).toEqual([]);
  });

  it('czarne klawisze ma tylko poziom trudny', () => {
    for (const level of ['easy', 'medium'] as const) {
      expect(songsForLevel(level).some((s) => arrange(s, 'piano', level).blacks)).toBe(false);
    }
    expect(songsForLevel('hard').filter((s) => arrange(s, 'piano', 'hard').blacks).map((s) => s.id).sort())
      .toEqual(['kotki', 'lulajze', 'pociag', 'wsrod']);
  });

  it('wykrywa błędny zapis', () => {
    const song = { ...SONGS[0]!, melody: 'x1' };
    expect(validateSong(song)).toHaveLength(1);
  });
});

const cases = SONGS.flatMap((s) => INSTRUMENTS.map((i) => [s.title, i.name, s, i.id] as const));

describe.each(cases)('%s, %s', (_t, _i, song, instrument) => {
  const easy = arrange(song, instrument, 'easy');
  const medium = arrange(song, instrument, 'medium');
  const hard = arrange(song, instrument, 'hard');

  it('ma trzy różne układy', () => {
    expect(new Set([easy, medium, hard].map(shape)).size).toBe(3);
  });

  it('wymaga właściwej liczby palców', () => {
    const pairs = (a: Arrangement) => chords(a).filter((c) => c.length === 2).length;
    expect(pairs(easy)).toBe(0);
    expect(pairs(medium)).toBeGreaterThan(0);
    expect(pairs(hard)).toBeGreaterThan(pairs(medium));
    for (const a of [easy, medium, hard]) expect(Math.max(...chords(a).map((c) => c.length))).toBeLessThan(3);
  });

  it('używa istniejących klawiszy, a w dwudźwięku dwóch różnych', () => {
    for (const a of [easy, medium, hard]) {
      for (const chord of chords(a)) {
        expect(new Set(chord.map((n) => n.key)).size).toBe(chord.length);
        for (const n of chord) {
          const extra = a.blacks && instrument !== 'guitar' && instrument !== 'drums' ? blackKeys(a.base) : [];
          const all = [...Array(instrumentInfo(instrument).keys).keys(), ...extra];
          expect(all).toContain(n.key);
          expect(n.dur).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('gitara', () => {
  it('ustawia progi za dziecko tylko na poziomie łatwym', () => {
    const song = SONGS[0]!;
    for (const n of arrange(song, 'guitar', 'easy').notes) {
      expect(n.fret).toBeUndefined();
      expect(n.autoFret).toBe(guitarPosition(n.pitch!)!.fret);
    }
    // W dwudźwięku dziecko pilnuje najwyżej jednego progu.
    for (const c of chords(arrange(song, 'guitar', 'hard'))) {
      expect(c.filter((n) => n.fret !== undefined).length).toBe(1);
    }
  });
});

describe('perkusja', () => {
  it('ma melodię w tle', () => {
    expect(arrange(SONGS[0]!, 'drums', 'easy').backing.length).toBeGreaterThan(10);
    expect(arrange(SONGS[0]!, 'piano', 'easy').backing).toEqual([]);
  });
});
