import {
  INSTRUMENTS, LEVELS, loadJson, saveJson, SKIN_IDS, type AnimalId, type InstrumentId, type Level, type SkinId,
} from '../core';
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
  /**
   * Piosenki zagrane idealnie, jako `profil|instrument|piosenka`. Zapisane osobno,
   * bo najstarsze próby znikają z historii, a zdobyte wyglądy mają zostać na zawsze.
   */
  perfect: string[];
  /** Założone wyglądy, klucz `profil|instrument`. */
  worn: Record<string, SkinId>;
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
/** Dokładność, od której wykonanie liczy się jako idealne. */
export const PERFECT_ACCURACY = 90;
export const EMPTY_STATS: StatsData = { profiles: [], activeId: null, attempts: [], perfect: [], worn: {} };

const perfectKey = (a: Pick<Attempt, 'profileId' | 'instrument' | 'songId'>) => `${a.profileId}|${a.instrument}|${a.songId}`;

export function loadStats(): StatsData {
  const data = loadJson<Partial<StatsData>>(KEY, {});
  const profiles = Array.isArray(data?.profiles) ? data.profiles : [];
  const attempts = (Array.isArray(data?.attempts) ? data.attempts : []).filter(
    (a) => songById(a.songId) && INSTRUMENTS.some((i) => i.id === a.instrument) && LEVELS.some((l) => l.id === a.level),
  );
  const activeId = profiles.some((p) => p.id === data?.activeId) ? data!.activeId! : (profiles[0]?.id ?? null);
  // Przed wprowadzeniem wyglądów nie było listy `perfect`, więc powstaje z historii prób.
  const perfect = Array.isArray(data?.perfect)
    ? data.perfect.filter((k) => typeof k === 'string')
    : [...new Set(attempts.filter((a) => a.accuracy >= PERFECT_ACCURACY).map(perfectKey))];
  const worn = Object.fromEntries(Object.entries(data?.worn ?? {}).filter(([, skin]) => SKIN_IDS.includes(skin)));
  return { profiles, activeId, attempts, perfect, worn };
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
    perfect: data.perfect.filter((k) => !k.startsWith(`${id}|`)),
    worn: Object.fromEntries(Object.entries(data.worn).filter(([k]) => !k.startsWith(`${id}|`))),
  };
}

/** Przenosi wyniki i wyglądy, np. od gościa do pierwszego profilu. */
export function moveResults(data: StatsData, from: string, to: string): StatsData {
  const move = (key: string) => (key.startsWith(`${from}|`) ? to + key.slice(from.length) : key);
  return {
    ...data,
    attempts: data.attempts.map((a) => (a.profileId === from ? { ...a, profileId: to } : a)),
    perfect: [...new Set(data.perfect.map(move))],
    worn: Object.fromEntries(Object.entries(data.worn).map(([k, skin]) => [move(k), skin])),
  };
}

/** Ile różnych piosenek ta osoba zagrała idealnie na tym instrumencie. */
export const perfectSongs = (data: StatsData, profileId: string, instrument: InstrumentId): number =>
  data.perfect.filter((k) => k.startsWith(`${profileId}|${instrument}|`)).length;

export const wornSkin = (data: StatsData, profileId: string, instrument: InstrumentId): SkinId =>
  data.worn[`${profileId}|${instrument}`] ?? 'classic';

export const wearSkin = (data: StatsData, profileId: string, instrument: InstrumentId, skin: SkinId): StatsData => ({
  ...data,
  worn: { ...data.worn, [`${profileId}|${instrument}`]: skin },
});

export function addAttempt(
  data: StatsData,
  who: Pick<Attempt, 'profileId' | 'songId' | 'instrument' | 'level'>,
  result: SessionResult,
  at = Date.now(),
  /** Gra we dwoje nie odblokowuje wyglądów. */
  unlocks = true,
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
  const key = perfectKey(attempt);
  const earned = unlocks && attempt.accuracy >= PERFECT_ACCURACY && !data.perfect.includes(key);
  return {
    ...data,
    attempts: [...data.attempts, attempt].slice(-MAX_ATTEMPTS),
    perfect: earned ? [...data.perfect, key] : data.perfect,
  };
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
