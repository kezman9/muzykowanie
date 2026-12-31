import { loadJson, saveJson } from '../core';
import { normalizeFeedback, type FeedbackConfig } from '../rhythm-engine';
import { songById } from '../songs';

export type Theme = 'system' | 'light' | 'dark';

export interface Settings {
  theme: Theme;
  /** Litery na klawiszach. */
  labels: boolean;
  /** Czarne klawisze w swobodnym graniu. W piosenkach są tylko na poziomie trudnym. */
  freeBlacks: boolean;
  /** Piosenki podzielone na grupy tematyczne zamiast jednej listy. */
  songGroups: boolean;
  /** Ulubione piosenki, widoczne jako osobna grupa. */
  favorites: string[];
  latencyMs: number;
  feedback: FeedbackConfig;
}

const KEY = 'muzykowanie.settings.v1';

export function normalizeSettings(input?: Partial<Settings> | null): Settings {
  const latency = Number(input?.latencyMs);
  return {
    theme: input?.theme === 'light' || input?.theme === 'dark' ? input.theme : 'system',
    labels: input?.labels !== false,
    freeBlacks: input?.freeBlacks === true,
    songGroups: input?.songGroups === true,
    favorites: Array.isArray(input?.favorites) ? input.favorites.filter((id) => songById(id)) : [],
    latencyMs: Number.isFinite(latency) ? Math.min(300, Math.max(0, latency)) : 0,
    feedback: normalizeFeedback(input?.feedback),
  };
}

export const loadSettings = (): Settings => normalizeSettings(loadJson<Partial<Settings> | null>(KEY, null));
export const saveSettings = (settings: Settings): boolean => saveJson(KEY, settings);
