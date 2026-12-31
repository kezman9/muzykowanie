import { describe, expect, it } from 'vitest';
import type { SessionResult } from '../rhythm-engine';
import { songById } from '../songs';
import { compareResults, duelSets, randomSet, type PlaySet } from './index';

const a: PlaySet = { songId: 'gama', instrument: 'piano', level: 'easy' };
const b: PlaySet = { songId: 'oda', instrument: 'flute', level: 'hard' };
const result = (accuracy: number, avgDeviation: number, hits = 10) =>
  ({ accuracy, avgDeviation, hits, bestStreak: 5, counts: { perfect: 3 } }) as SessionResult;

describe('zestawy', () => {
  it('wspólny, własny i losowy', () => {
    expect(duelSets('shared', a, b)).toEqual([a, a]);
    expect(duelSets('individual', a, b)).toEqual([a, b]);
    const [x, y] = duelSets('random', a, b, () => 0.99);
    expect(x).toEqual(y);
    expect(songById(x.songId)).toBeDefined();
  });
  it('losuje poprawnie na krańcach', () => {
    for (const r of [0, 0.5, 0.9999]) expect(songById(randomSet(() => r).songId)).toBeDefined();
  });
});

describe('porównanie', () => {
  it('wygrywa dokładność, potem równość rytmu', () => {
    expect(compareResults(result(90, 200), result(80, 50)).winner).toBe(0);
    expect(compareResults(result(80, 200), result(80, 50)).winner).toBe(1);
    expect(compareResults(result(80, 50), result(80, 50)).winner).toBeNull();
  });
  it('brak trafień nie wygrywa odchyleniem 0 ms', () => {
    const c = compareResults(result(0, 0, 0), result(0, 300, 1));
    expect(c.winner).toBe(1);
    expect(c.rows[1]!.values[0]).toBe('–');
  });
});
