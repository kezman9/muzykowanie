import { instrumentInfo, WHITE_KEYS, type InstrumentId } from '../core';

/** Wspólny układ współrzędnych wszystkich rysunków instrumentów. */
export const VIEW = { width: 1000, height: 480 } as const;

export const LANE = { x: 40, step: 115, width: 110 } as const;
export const HIT_Y = { piano: 228, xylophone: 196 } as const;

export const STRING = { left: 40, right: 660, pluck: 165, top: 42, step: 66, height: 64 } as const;
export const FRETS = [735, 830, 925] as const;
export const FRET_Y = 208;

export const DRUM_PADS = [
  { x: 130, y: 205, r: 92 },
  { x: 236, y: 372, r: 96 },
  { x: 510, y: 300, r: 142 },
  { x: 340, y: 118, r: 90 },
  { x: 772, y: 362, r: 106 },
  { x: 800, y: 132, r: 112 },
] as const;

export const BREATH = { top: 8, height: 56, marker: 170, pxPerMs: 0.26 } as const;

export interface Point {
  x: number;
  y: number;
}

/** Środek klawisza, struny, bębna lub klapy. */
export function keyCenter(instrument: InstrumentId, key: number): Point {
  if (key >= WHITE_KEYS) {
    // Czarny klawisz leży między dwoma białymi, a przy instrumentach dętych nad tubą.
    const left = keyCenter(instrument, key - WHITE_KEYS);
    const right = keyCenter(instrument, key - WHITE_KEYS + 1);
    const x = (left.x + right.x) / 2;
    if (instrument === 'sax') return { x, y: Math.round((left.y + right.y) / 2) - 94 };
    if (instrument === 'flute') return { x, y: 140 };
    return { x, y: 300 };
  }
  switch (instrument) {
    case 'piano':
      return { x: LANE.x + key * LANE.step + LANE.width / 2, y: 370 };
    case 'xylophone':
      return { x: LANE.x + key * LANE.step + LANE.width / 2, y: 335 };
    case 'guitar':
      return { x: STRING.pluck, y: STRING.top + key * STRING.step + STRING.height / 2 };
    case 'drums':
      return DRUM_PADS[key]!;
    case 'sax':
      return { x: 160 + key * 100, y: Math.round(395 - 215 * (key / 7) ** 1.4) };
    case 'flute':
      return { x: 190 + key * 100, y: key % 2 ? 335 : 240 };
  }
}

/** Promień celu dotykowego w jednostkach rysunku. */
export function keyRadius(instrument: InstrumentId, key: number): number {
  if (instrument === 'drums') return DRUM_PADS[key]!.r;
  if (key >= WHITE_KEYS) return 32;
  if (instrument === 'guitar') return STRING.height / 2;
  return instrumentInfo(instrument).hold ? 47 : LANE.width / 2;
}

/** 1 na początku drogi nuty, 0 w chwili trafienia. */
export const approach = (t: number, position: number, leadMs: number): number =>
  Math.min(1, Math.max(0, (t - position) / leadMs));
