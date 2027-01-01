import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SessionResult } from '../rhythm-engine';
import {
  addAttempt, addProfile, EMPTY_STATS, loadStats, moveResults, perfectSongs, removeProfile, saveStats, songStats, wearSkin, wornSkin,
} from './index';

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

  it('liczy różne piosenki zagrane na co najmniej 90%', () => {
    let data = addAttempt(EMPTY_STATS, who, result(89), 1);
    expect(perfectSongs(data, 'a', 'piano')).toBe(0);
    data = addAttempt(data, who, result(90), 2);
    data = addAttempt(data, { ...who, level: 'hard' }, result(100), 3);
    expect(perfectSongs(data, 'a', 'piano')).toBe(1);
    data = addAttempt(data, { ...who, songId: 'oda' }, result(95), 4);
    expect(perfectSongs(data, 'a', 'piano')).toBe(2);
    expect(perfectSongs(data, 'a', 'flute')).toBe(0);
    expect(perfectSongs(data, 'b', 'piano')).toBe(0);
  });

  it('gra we dwoje nie odblokowuje, a stara historia tak', () => {
    const duel = addAttempt(EMPTY_STATS, who, result(100), 1, false);
    expect(perfectSongs(duel, 'a', 'piano')).toBe(0);
    saveStats(duel);
    expect(perfectSongs(loadStats(), 'a', 'piano')).toBe(0);
    localStorage.setItem('muzykowanie.stats.v1', JSON.stringify({ profiles: [], attempts: duel.attempts }));
    expect(perfectSongs(loadStats(), 'a', 'piano')).toBe(1);
  });

  it('zdobycze zostają, gdy próba zniknie z historii', () => {
    let data = addAttempt(EMPTY_STATS, who, result(100), 0);
    for (let i = 1; i <= 1000; i++) data = addAttempt(data, who, result(10), i);
    expect(data.attempts.some((a) => a.accuracy === 100)).toBe(false);
    expect(perfectSongs(data, 'a', 'piano')).toBe(1);
  });

  it('pamięta założony wygląd i przenosi go od gościa', () => {
    let data = wearSkin(addAttempt(EMPTY_STATS, { ...who, profileId: 'guest' }, result(100)), 'guest', 'piano', 'winter');
    data = moveResults(data, 'guest', 'a');
    expect(wornSkin(data, 'a', 'piano')).toBe('winter');
    expect(wornSkin(data, 'a', 'flute')).toBe('classic');
    expect(perfectSongs(data, 'a', 'piano')).toBe(1);
    expect(removeProfile(data, 'a')).toMatchObject({ perfect: [], worn: {} });
    saveStats({ ...data, worn: { 'a|piano': 'nieznany' as never } });
    expect(wornSkin(loadStats(), 'a', 'piano')).toBe('classic');
  });

  it('usuwa profil razem z wynikami', () => {
    const data = addAttempt(addProfile(addProfile(EMPTY_STATS, 'A', 'fox', 'a'), 'B', 'bear', 'b'), who, result(60));
    expect(removeProfile(data, 'a')).toMatchObject({ activeId: 'b', attempts: [] });
  });
});
