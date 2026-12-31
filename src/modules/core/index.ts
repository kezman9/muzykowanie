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
  { id: 'hard', name: 'Trudny', hint: 'Na dwa palce' },
];

export const levelName = (level: Level): string => LEVELS.find((l) => l.id === level)!.name;

/** Osiem dźwięków gamy C-dur. Indeks 0-7 to „wysokość” używana w całej aplikacji. */
export const NOTE_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'H', 'C'] as const;
export const NOTE_COLORS = [
  '#f0385b', '#ff8a3d', '#ffcb3d', '#8fd62f', '#2bcf7f', '#23c9d6', '#3f9bff', '#a55bff',
] as const;
export const PITCH_MIDI = [60, 62, 64, 65, 67, 69, 71, 72] as const;

/** Prawdziwy strój gitary E A D G H E, oktawę wyżej, żeby było go słychać na tablecie. */
export const GUITAR_OPEN_MIDI = [52, 57, 62, 67, 71, 76] as const;
export const GUITAR_STRING_NAMES = ['E', 'A', 'D', 'G', 'H', 'E'] as const;
export const GUITAR_STRING_COLORS = [
  '#ff8a3d', '#f0385b', '#ffcb3d', '#2bcf7f', '#3f9bff', '#a55bff',
] as const;

/** Miejsce każdego z ośmiu dźwięków w pierwszej pozycji. */
export const GUITAR_POSITIONS: readonly { string: number; fret: number }[] = [
  { string: 1, fret: 3 },
  { string: 2, fret: 0 },
  { string: 2, fret: 2 },
  { string: 2, fret: 3 },
  { string: 3, fret: 0 },
  { string: 3, fret: 2 },
  { string: 4, fret: 0 },
  { string: 4, fret: 1 },
];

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
