export type InstrumentId = 'piano' | 'xylophone' | 'guitar' | 'drums' | 'sax' | 'flute';
export type Level = 'easy' | 'medium' | 'hard';

export interface InstrumentInfo {
  id: InstrumentId;
  name: string;
  /** Zwierzątko, które gra na instrumencie. */
  animal: AnimalId;
  /** Liczba klawiszy, sztabek, strun, bębnów lub klap. */
  keys: number;
  /** Czy dźwięk trwa tak długo, jak palec trzyma klapę. */
  hold: boolean;
}

export type AnimalId = 'owl' | 'hedgehog' | 'fox' | 'bear' | 'frog' | 'rabbit';

/** Wyglądy instrumentów. `classic` mają wszyscy od początku. */
export const SKIN_IDS = ['classic', 'winter', 'ocean', 'candy', 'space', 'gold'] as const;
export type SkinId = (typeof SKIN_IDS)[number];

export const INSTRUMENTS: readonly InstrumentInfo[] = [
  { id: 'piano', name: 'Pianino', animal: 'owl', keys: 8, hold: false },
  { id: 'xylophone', name: 'Ksylofon', animal: 'hedgehog', keys: 8, hold: false },
  { id: 'guitar', name: 'Gitara', animal: 'fox', keys: 6, hold: false },
  { id: 'drums', name: 'Perkusja', animal: 'bear', keys: 6, hold: false },
  { id: 'sax', name: 'Saksofon', animal: 'frog', keys: 8, hold: true },
  { id: 'flute', name: 'Flet', animal: 'rabbit', keys: 8, hold: true },
];

export const instrumentInfo = (id: InstrumentId): InstrumentInfo =>
  INSTRUMENTS.find((i) => i.id === id)!;

export const LEVELS: readonly { id: Level; name: string; hint: string }[] = [
  { id: 'easy', name: 'Łatwy', hint: 'Piosenka czeka na Ciebie' },
  { id: 'medium', name: 'Średni', hint: 'Czasem dwa dźwięki naraz' },
  { id: 'hard', name: 'Trudny', hint: 'Na dwa palce, czasem z czarnymi klawiszami' },
];

export const levelName = (level: Level): string => LEVELS.find((l) => l.id === level)!.name;

/**
 * Wysokość dźwięku używana w całej aplikacji:
 * 0-9 to białe klawisze od C do wysokiego E, a 10 + n to czarny klawisz tuż za białym n.
 */
export type Pitch = number;
/** Pierwszy biały klawisz instrumentu: 0 (C), 1 (D) albo 2 (E). Widać zawsze osiem białych. */
export type Base = 0 | 1 | 2;
export const WHITE_KEYS = 8;

const WHITE_MIDI = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
const WHITE_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'H', 'C', 'D', 'E'];
const BLACK_NAMES: Record<number, string> = { 10: 'Cis', 11: 'Dis', 13: 'Fis', 14: 'Gis', 15: 'B', 17: 'Cis', 18: 'Dis' };
const WHITE_COLORS = [
  '#f0385b', '#ff8a3d', '#ffcb3d', '#8fd62f', '#2bcf7f', '#23c9d6', '#3f9bff', '#a55bff', '#ff8a3d', '#ffcb3d',
];

export const isBlack = (pitch: Pitch): boolean => pitch >= 10;
export const pitchMidi = (pitch: Pitch): number => (isBlack(pitch) ? WHITE_MIDI[pitch - 10]! + 1 : WHITE_MIDI[pitch]!);
export const pitchName = (pitch: Pitch): string => (isBlack(pitch) ? BLACK_NAMES[pitch]! : WHITE_NAMES[pitch]!);
export const pitchColor = (pitch: Pitch): string => (isBlack(pitch) ? '#453a4d' : WHITE_COLORS[pitch]!);

/** Klawisze instrumentu: 0-7 to białe, a 8 + n to czarny między białym n i n + 1. */
export const keyOfPitch = (pitch: Pitch, base: Base): number =>
  isBlack(pitch) ? WHITE_KEYS + pitch - 10 - base : pitch - base;
export const pitchOfKey = (key: number, base: Base): Pitch =>
  key >= WHITE_KEYS ? 10 + key - WHITE_KEYS + base : key + base;
export const inRange = (pitch: Pitch, base: Base): boolean =>
  isBlack(pitch) ? pitch - 10 >= base && pitch - 10 < base + WHITE_KEYS - 1 : pitch >= base && pitch < base + WHITE_KEYS;
/** Czarne klawisze widoczne przy danym początku klawiatury. */
export const blackKeys = (base: Base): number[] =>
  Array.from({ length: WHITE_KEYS - 1 }, (_, i) => WHITE_KEYS + i).filter((key) => pitchOfKey(key, base) in BLACK_NAMES);

/** Prawdziwy strój gitary E A D G H E, oktawę wyżej, żeby było go słychać na tablecie. */
export const GUITAR_OPEN_MIDI = [52, 57, 62, 67, 71, 76] as const;
export const GUITAR_STRING_NAMES = ['E', 'A', 'D', 'G', 'H', 'E'] as const;
export const GUITAR_STRING_COLORS = [
  '#ff8a3d', '#f0385b', '#ffcb3d', '#2bcf7f', '#3f9bff', '#a55bff',
] as const;

/** Miejsce dźwięku w pierwszej pozycji (progi 0-3) albo null, gdy się w niej nie mieści. */
export function guitarPosition(pitch: Pitch): { string: number; fret: number } | null {
  const midi = pitchMidi(pitch);
  for (let string = GUITAR_OPEN_MIDI.length - 1; string >= 0; string--) {
    const fret = midi - GUITAR_OPEN_MIDI[string]!;
    if (fret >= 0) return fret <= 3 ? { string, fret } : null;
  }
  return null;
}

export const DRUMS = [
  { id: 'hihat', name: 'Hi-hat', color: '#ff9f2e' },
  { id: 'snare', name: 'Werbel', color: '#4d8dff' },
  { id: 'kick', name: 'Stopa', color: '#ff4f8b' },
  { id: 'tomHigh', name: 'Mały bęben', color: '#a34dff' },
  { id: 'tomLow', name: 'Duży bęben', color: '#4ccf4c' },
  { id: 'crash', name: 'Talerz', color: '#ffd21f' },
] as const;
export type DrumId = (typeof DRUMS)[number]['id'];
export const DRUM_KEY = { hihat: 0, snare: 1, kick: 2, tomHigh: 3, tomLow: 4, crash: 5 } as const;

/** Odczyt i zapis JSON, który nie psuje aplikacji, gdy pamięć jest zablokowana lub pełna. */
export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown): boolean {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
