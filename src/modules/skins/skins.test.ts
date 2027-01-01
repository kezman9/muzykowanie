import { describe, expect, it } from 'vitest';
import { SKIN_IDS } from '../core';
import { justUnlocked, nextSkin, SKINS, songCount, unlockedCount } from './index';

describe('wyglądy', () => {
  it('jest zwykły i pięć do zdobycia, coraz trudniejszych', () => {
    expect(SKINS.map((s) => s.id)).toEqual([...SKIN_IDS]);
    expect(SKINS.map((s) => s.songs)).toEqual([0, 1, 3, 5, 8, 12]);
  });
  it('liczy zdobyte i następny', () => {
    expect([0, 1, 4, 12, 30].map(unlockedCount)).toEqual([0, 1, 2, 5, 5]);
    expect(nextSkin(0)?.id).toBe('winter');
    expect(nextSkin(5)?.id).toBe('space');
    expect(nextSkin(12)).toBeNull();
  });
  it('zauważa moment odblokowania', () => {
    expect(justUnlocked(0, 1)?.id).toBe('winter');
    expect(justUnlocked(1, 2)).toBeNull();
    expect(justUnlocked(3, 3)).toBeNull();
  });
  it('odmienia liczbę piosenek', () => {
    expect([1, 2, 5, 12, 22].map(songCount)).toEqual(['1 piosenka', '2 piosenki', '5 piosenek', '12 piosenek', '22 piosenki']);
  });
});
