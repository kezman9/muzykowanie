import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUITAR_OPEN_MIDI, GUITAR_POSITIONS, NOTE_NAMES, PITCH_MIDI } from './index';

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
  ui: ['core', 'songs', 'audio-synth', 'rhythm-engine', 'visualizers', 'duel-mode', 'stats'],
};

describe('core', () => {
  it('ma polskie nazwy dźwięków', () => {
    expect(NOTE_NAMES.join('')).toBe('CDEFGAHC');
  });

  it('gitarowe pozycje dają właściwe wysokości', () => {
    GUITAR_POSITIONS.forEach((p, i) => {
      expect(GUITAR_OPEN_MIDI[p.string]! + p.fret).toBe(PITCH_MIDI[i]);
    });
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
