import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SessionResult } from '../rhythm-engine';
import { addAttempt, addProfile, EMPTY_STATS, loadStats, removeProfile, saveStats, songStats } from './index';

const result = (accuracy: number) =>
  ({ accuracy, avgDeviation: 50, bestStreak: 4, total: 10, counts: { perfect: 5 } }) as SessionResult;
const who = { profileId: 'a', songId: 'gama', instrument: 'piano', level: 'easy' } as const;

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  });
});

describe('statystyki', () => {
  it('zapisuje i wczytuje dane', () => {
    const data = addAttempt(addProfile(EMPTY_STATS, ' Ola ', 'fox', 'a'), who, result(70), 1);
    saveStats(data);
    expect(loadStats()).toEqual(data);
    expect(data.profiles[0]!.name).toBe('Ola');
  });

  it('przeżywa uszkodzoną pamięć', () => {
    localStorage.setItem('muzykowanie.stats.v1', '{zepsute');
    expect(loadStats()).toEqual(EMPTY_STATS);
    localStorage.setItem('muzykowanie.stats.v1', 'null');
    expect(loadStats()).toEqual(EMPTY_STATS);
  });

  it('liczy wynik piosenki z podziałem na poziomy i osoby', () => {
    let data = addAttempt(EMPTY_STATS, who, result(60), 1);
    data = addAttempt(data, { ...who, level: 'hard' }, result(90), 2);
    data = addAttempt(data, { ...who, profileId: 'b' }, result(100), 3);
    const s = songStats(data, 'a', 'gama');
    expect(s).toMatchObject({ tries: 2, best: 90, average: 75, stars: 3 });
    expect(s.levels.map((l) => l.tries)).toEqual([1, 0, 1]);
    expect(s.history.map((h) => h.at)).toEqual([2, 1]);
    expect(songStats(data, 'a', 'gama', 'flute').stars).toBe(0);
  });

  it('usuwa profil razem z wynikami', () => {
    const data = addAttempt(addProfile(addProfile(EMPTY_STATS, 'A', 'fox', 'a'), 'B', 'bear', 'b'), who, result(60));
    expect(removeProfile(data, 'a')).toMatchObject({ activeId: 'b', attempts: [] });
  });
});
