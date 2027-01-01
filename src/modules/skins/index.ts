import type { SkinId } from '../core';

export interface SkinInfo {
  id: SkinId;
  name: string;
  /** Ile różnych piosenek trzeba zagrać idealnie na danym instrumencie. */
  songs: number;
}

/** Wyglądy od najłatwiejszego do zdobycia. */
export const SKINS: readonly SkinInfo[] = [
  { id: 'classic', name: 'Zwykły', songs: 0 },
  { id: 'winter', name: 'Zimowy', songs: 1 },
  { id: 'ocean', name: 'Podwodny', songs: 3 },
  { id: 'candy', name: 'Cukierkowy', songs: 5 },
  { id: 'space', name: 'Kosmiczny', songs: 8 },
  { id: 'gold', name: 'Złoty', songs: 12 },
];

export const skinInfo = (id: SkinId): SkinInfo => SKINS.find((s) => s.id === id)!;
export const isUnlocked = (skin: SkinInfo, perfectSongs: number): boolean => perfectSongs >= skin.songs;
export const unlockedCount = (perfectSongs: number): number =>
  SKINS.filter((s) => s.songs > 0 && isUnlocked(s, perfectSongs)).length;
/** Następny wygląd do zdobycia albo null, gdy są już wszystkie. */
export const nextSkin = (perfectSongs: number): SkinInfo | null => SKINS.find((s) => !isUnlocked(s, perfectSongs)) ?? null;
/** Wygląd zdobyty właśnie teraz, po zmianie liczby idealnych piosenek. */
export const justUnlocked = (before: number, after: number): SkinInfo | null =>
  SKINS.findLast((s) => !isUnlocked(s, before) && isUnlocked(s, after)) ?? null;

/** „1 piosenka”, „3 piosenki”, „8 piosenek”. */
export function songCount(n: number): string {
  const few = n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14);
  return `${n} ${n === 1 ? 'piosenka' : few ? 'piosenki' : 'piosenek'}`;
}
