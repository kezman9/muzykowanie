import { INSTRUMENTS, LEVELS, type InstrumentId, type Level } from '../core';
import type { SessionResult } from '../rhythm-engine';
import { songsForLevel } from '../songs';

/** Co gra jedna osoba. */
export interface PlaySet {
  songId: string;
  instrument: InstrumentId;
  level: Level;
}

/** Wspólny zestaw, własny dla każdego albo losowy (ten sam dla obojga, żeby było sprawiedliwie). */
export type DuelMode = 'shared' | 'individual' | 'random';

export function randomSet(random: () => number = Math.random): PlaySet {
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const level = pick(LEVELS).id;
  return { songId: pick(songsForLevel(level)).id, instrument: pick(INSTRUMENTS).id, level };
}

export function duelSets(mode: DuelMode, first: PlaySet, second: PlaySet, random?: () => number): [PlaySet, PlaySet] {
  if (mode === 'individual') return [first, second];
  const set = mode === 'random' ? randomSet(random) : first;
  return [set, set];
}

export type Winner = 0 | 1 | null;

export interface DuelRow {
  label: string;
  values: [string, string];
  winner: Winner;
}

export interface DuelComparison {
  rows: DuelRow[];
  /** null oznacza remis. */
  winner: Winner;
}

const better = (a: number, b: number): Winner => (a === b ? null : a > b ? 0 : 1);

export function compareResults(a: SessionResult, b: SessionResult): DuelComparison {
  const accuracy = better(a.accuracy, b.accuracy);
  // Bez trafień średnie odchylenie nic nie znaczy, więc przegrywa.
  const deviation = better(a.hits ? -a.avgDeviation : -Infinity, b.hits ? -b.avgDeviation : -Infinity);
  const ms = (r: SessionResult) => (r.hits ? `${r.avgDeviation} ms` : '–');
  return {
    rows: [
      { label: 'Dokładność', values: [`${a.accuracy}%`, `${b.accuracy}%`], winner: accuracy },
      { label: 'Średnie odchylenie', values: [ms(a), ms(b)], winner: deviation },
      { label: 'Najdłuższa seria', values: [`${a.bestStreak}`, `${b.bestStreak}`], winner: better(a.bestStreak, b.bestStreak) },
      { label: 'W sam raz', values: [`${a.counts.perfect}`, `${b.counts.perfect}`], winner: better(a.counts.perfect, b.counts.perfect) },
    ],
    winner: accuracy ?? deviation,
  };
}
