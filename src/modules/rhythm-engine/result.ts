import type { Grade } from './feedback';

export interface SessionResult {
  total: number;
  hits: number;
  extras: number;
  counts: Record<Grade, number>;
  bestStreak: number;
  /** Suma punktów i odchyleń, potrzebna do łączenia fraz. */
  points: number;
  deviationSum: number;
  accuracy: number;
  avgDeviation: number;
}

/** Każde błędne dotknięcie waży tyle co ćwierć nuty. */
const EXTRA_WEIGHT = 0.25;

export function summarize(raw: Omit<SessionResult, 'accuracy' | 'avgDeviation'>): SessionResult {
  const base = raw.total + raw.extras * EXTRA_WEIGHT;
  return {
    ...raw,
    accuracy: raw.total ? Math.round((100 * raw.points) / base) : 0,
    avgDeviation: raw.hits ? Math.round(raw.deviationSum / raw.hits) : 0,
  };
}

export function mergeResults(results: readonly SessionResult[]): SessionResult {
  const sum = (pick: (r: SessionResult) => number) => results.reduce((acc, r) => acc + pick(r), 0);
  return summarize({
    total: sum((r) => r.total),
    hits: sum((r) => r.hits),
    extras: sum((r) => r.extras),
    points: sum((r) => r.points),
    deviationSum: sum((r) => r.deviationSum),
    bestStreak: Math.max(0, ...results.map((r) => r.bestStreak)),
    counts: {
      perfect: sum((r) => r.counts.perfect),
      almost: sum((r) => r.counts.almost),
      early: sum((r) => r.counts.early),
      late: sum((r) => r.counts.late),
      miss: sum((r) => r.counts.miss),
    },
  });
}

export const starsFor = (accuracy: number): 1 | 2 | 3 => (accuracy >= 85 ? 3 : accuracy >= 60 ? 2 : 1);
