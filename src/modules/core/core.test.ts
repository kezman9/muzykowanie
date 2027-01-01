import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  blackKeys, GUITAR_OPEN_MIDI, guitarPosition, keyOfPitch, pitchMidi, pitchName, pitchOfKey, type Base,
} from './index';

const MODULES = join(import.meta.dirname, '..');

/** Dozwolone importy między modułami, zgodnie z docs/MODULES.md. */
const ALLOWED: Record<string, string[]> = {
  core: [],
  songs: ['core'],
  'audio-synth': ['core'],
  'rhythm-engine': ['core'],
  visualizers: ['core', 'songs'],
  'duel-mode': ['core', 'songs', 'rhythm-engine'],
  stats: ['core', 'songs', 'rhythm-engine'],
  skins: ['core'],
  ui: ['skins', 'core', 'songs', 'audio-synth', 'rhythm-engine', 'visualizers', 'duel-mode', 'stats'],
};

describe('core', () => {
  it('ma polskie nazwy dźwięków', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(pitchName).join('')).toBe('CDEFGAHC');
    expect(pitchName(15)).toBe('B');
  });

  it('klawisz i dźwięk pasują do siebie przy każdym początku klawiatury', () => {
    for (const base of [0, 1, 2] as Base[]) {
      const keys = [0, 1, 2, 3, 4, 5, 6, 7, ...blackKeys(base)];
      for (const key of keys) expect(keyOfPitch(pitchOfKey(key, base), base)).toBe(key);
      // Osiem białych klawiszy to oktawa, więc razem z czarnymi daje 13 dźwięków.
      expect(new Set(keys.map((k) => pitchMidi(pitchOfKey(k, base)))).size).toBe(13);
    }
  });

  it('gitarowe pozycje dają właściwe wysokości', () => {
    for (const pitch of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 15]) {
      const p = guitarPosition(pitch)!;
      expect(GUITAR_OPEN_MIDI[p.string]! + p.fret).toBe(pitchMidi(pitch));
    }
    expect(guitarPosition(13)).toBeNull();
  });
});

describe('granice modułów', () => {
  const files = readdirSync(MODULES, { recursive: true, encoding: 'utf8' }).filter(
    (f) => /\.tsx?$/.test(f) && !f.includes('.test.'),
  );

  it.each(files)('%s importuje tylko dozwolone moduły', (file) => {
    const module = file.split(sep)[0]!;
    const source = readFileSync(join(MODULES, file), 'utf8');
    for (const [, spec] of source.matchAll(/from '(\.[^']+)'/g)) {
      const target = relative(MODULES, join(MODULES, file, '..', spec!)).split(sep);
      if (target[0] === module) continue;
      expect(ALLOWED[module], `${module} -> ${target[0]}`).toContain(target[0]);
      expect(target, 'import z pominięciem index.ts').toHaveLength(1);
    }
  });
});
