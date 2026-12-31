import { INSTRUMENTS, LEVELS, loadJson, saveJson, type AnimalId, type InstrumentId, type Level } from '../core';
import { starsFor, type SessionResult } from '../rhythm-engine';
import { songById } from '../songs';

export interface Profile {
  id: string;
  name: string;
  animal: AnimalId;
}

export interface Attempt {
  profileId: string;
  songId: string;
  instrument: InstrumentId;
  level: Level;
  accuracy: number;
  avgDeviation: number;
  bestStreak: number;
  perfect: number;
  total: number;
  /** Czas zakończenia, ms od 1970 r. */
  at: number;
}

export interface StatsData {
  profiles: Profile[];
  activeId: string | null;
  attempts: Attempt[];
}

export interface LevelStats {
  level: Level;
  tries: number;
  best: number;
  average: number;
  stars: 0 | 1 | 2 | 3;
}

export interface SongStats {
  songId: string;
  tries: number;
  best: number;
  average: number;
  stars: 0 | 1 | 2 | 3;
  levels: LevelStats[];
  /** Od najnowszej. */
  history: Attempt[];
}

const KEY = 'muzykowanie.stats.v1';
const MAX_ATTEMPTS = 1000;
export const EMPTY_STATS: StatsData = { profiles: [], activeId: null, attempts: [] };

export function loadStats(): StatsData {
  const data = loadJson<Partial<StatsData>>(KEY, {});
  const profiles = Array.isArray(data?.profiles) ? data.profiles : [];
  const attempts = (Array.isArray(data?.attempts) ? data.attempts : []).filter(
    (a) => songById(a.songId) && INSTRUMENTS.some((i) => i.id === a.instrument) && LEVELS.some((l) => l.id === a.level),
  );
  const activeId = profiles.some((p) => p.id === data?.activeId) ? data!.activeId! : (profiles[0]?.id ?? null);
  return { profiles, activeId, attempts };
}

export const saveStats = (data: StatsData): boolean => saveJson(KEY, data);

export function addProfile(data: StatsData, name: string, animal: AnimalId, id = `p${Date.now().toString(36)}`): StatsData {
  const profile = { id, name: name.trim().slice(0, 16) || 'Muzyk', animal };
  return { ...data, profiles: [...data.profiles, profile], activeId: id };
}

export function removeProfile(data: StatsData, id: string): StatsData {
  const profiles = data.profiles.filter((p) => p.id !== id);
  return {
    profiles,
    activeId: data.activeId === id ? (profiles[0]?.id ?? null) : data.activeId,
    attempts: data.attempts.filter((a) => a.profileId !== id),
  };
}

export function addAttempt(
  data: StatsData,
  who: Pick<Attempt, 'profileId' | 'songId' | 'instrument' | 'level'>,
  result: SessionResult,
  at = Date.now(),
): StatsData {
  const attempt: Attempt = {
    ...who,
    accuracy: result.accuracy,
    avgDeviation: result.avgDeviation,
    bestStreak: result.bestStreak,
    perfect: result.counts.perfect,
    total: result.total,
    at,
  };
  return { ...data, attempts: [...data.attempts, attempt].slice(-MAX_ATTEMPTS) };
}

function rate(attempts: Attempt[]) {
  const best = Math.max(0, ...attempts.map((a) => a.accuracy));
  const sum = attempts.reduce((s, a) => s + a.accuracy, 0);
  return {
    tries: attempts.length,
    best,
    average: attempts.length ? Math.round(sum / attempts.length) : 0,
    stars: attempts.length ? starsFor(best) : (0 as const),
  };
}

export function songStats(data: StatsData, profileId: string | null, songId: string, instrument?: InstrumentId): SongStats {
  const attempts = data.attempts.filter(
    (a) => a.profileId === profileId && a.songId === songId && (!instrument || a.instrument === instrument),
  );
  return {
    songId,
    ...rate(attempts),
    levels: LEVELS.map(({ id }) => ({ level: id, ...rate(attempts.filter((a) => a.level === id)) })),
    history: [...attempts].sort((a, b) => b.at - a.at),
  };
}
