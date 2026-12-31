import {
  DRUM_KEY, guitarPosition, inRange, isBlack, keyOfPitch, type Base, type InstrumentId, type Level, type Pitch,
} from '../core';
import { SONGS, type Song } from './catalog';

/** Nuta w jednostkach zapisu piosenki. */
export interface MelodyNote {
  start: number;
  len: number;
  pitch: Pitch;
}

/** Nuta do zagrania na konkretnym instrumencie. */
export interface ArrNote {
  /** Moment i długość w milisekundach. */
  t: number;
  dur: number;
  key: number;
  /** Wymagany próg gitary. Brak oznacza, że próg ustawia aplikacja. */
  fret?: number;
  /** Próg, który ustawia aplikacja, gdy dziecko nie musi go wybierać. */
  autoFret?: number;
  /** Wysokość dźwięku, a dla perkusji null. */
  pitch: Pitch | null;
}

export interface Arrangement {
  songId: string;
  instrument: InstrumentId;
  level: Level;
  /** Początek klawiatury. */
  base: Base;
  /** Czy piosenka potrzebuje czarnych klawiszy. */
  blacks: boolean;
  notes: ArrNote[];
  /** Melodia grana cicho przez aplikację (perkusja). */
  backing: { t: number; dur: number; pitch: Pitch }[];
  beatMs: number;
  totalMs: number;
  /** Początki fraz do trybu „Powtarzaj za mną”. */
  phraseStarts: number[];
}

const LETTERS: Record<string, Pitch> = {
  c: 0, d: 1, e: 2, f: 3, g: 4, a: 5, h: 6, C: 7, D: 8, E: 9, cis: 10, dis: 11, fis: 13, gis: 14, b: 15,
};
/** Łatwiejsze poziomy są też wolniejsze. */
const TEMPO: Record<Level, number> = { easy: 0.75, medium: 0.88, hard: 1 };
/** Drugi dźwięk do pary dla każdej wysokości, zależnie od tonacji. */
const HARMONY = {
  C: [2, 4, 0, 1, 2, 3, 4, 2],
  F: [2, 3, 4, 5, 2, 3, 4, 5, 3, 7],
  G: [4, 4, 4, 1, 6, 1, 4, 4],
} as const;
/** Pary dla czarnych klawiszy: Gis z E, B z F. */
const BLACK_HARMONY: Record<Pitch, Pitch> = { 13: 1, 14: 2, 15: 3 };

export function parseMelody(text: string): { notes: MelodyNote[]; length: number } {
  const notes: MelodyNote[] = [];
  let at = 0;
  for (const token of text.trim().split(/\s+/)) {
    const [, name, digits] = /^([A-Za-z]+|-)([\d.]+)$/.exec(token) ?? [];
    const len = Number(digits);
    const pitch = LETTERS[name ?? ''];
    if (!(len > 0) || (pitch === undefined && name !== '-')) throw new Error(`Zły zapis nuty: ${token}`);
    if (pitch !== undefined) notes.push({ start: at, len, pitch });
    at += len;
  }
  return { notes, length: at };
}

export const usesBlackKeys = (song: Song): boolean => parseMelody(song.melody).notes.some((n) => isBlack(n.pitch));

/** Czarne klawisze są tylko na poziomie trudnym, więc łatwiejsze nie mają piosenek, które ich wymagają. */
export const songsForLevel = (level: Level): readonly Song[] =>
  level === 'hard' ? SONGS : SONGS.filter((song) => !usesBlackKeys(song));

export function validateSong(song: Song): string[] {
  const errors: string[] = [];
  try {
    const { notes, length } = parseMelody(song.melody);
    if (notes.length < 12) errors.push('za krótka melodia');
    if (notes.some((n) => !inRange(n.pitch, song.base ?? 0))) errors.push('dźwięk poza klawiaturą');
    if (notes.some((n) => !guitarPosition(n.pitch))) errors.push('dźwięk poza progami gitary');
    if ((length - (song.pickup ?? 0)) % song.bar !== 0) errors.push(`niepełny takt, długość ${length}`);
    if (song.bar % song.beat !== 0) errors.push('takt nie dzieli się na uderzenia');
  } catch (e) {
    errors.push((e as Error).message);
  }
  return errors;
}

/** Drugi dźwięk do pary: z tabeli, a gdy się nie da go zagrać, najbliższy możliwy. */
function partner(song: Song, instrument: InstrumentId, pitch: Pitch): Pitch {
  const table: readonly number[] = HARMONY[song.key ?? 'C'];
  const first = isBlack(pitch) ? BLACK_HARMONY[pitch] : table[pitch];
  const string = guitarPosition(pitch)?.string;
  const candidates = [first, pitch - 2, pitch + 2, pitch + 3, pitch - 3];
  return candidates.find((p): p is Pitch => {
    if (p === undefined || isBlack(p) || !inRange(p, song.base ?? 0)) return false;
    // Na jednej strunie nie da się zagrać dwóch dźwięków.
    return instrument !== 'guitar' || guitarPosition(p)!.string !== string;
  })!;
}

interface Voice extends MelodyNote {
  main: boolean;
}

function melodyVoices(song: Song, instrument: InstrumentId, level: Level): Voice[] {
  const { notes } = parseMelody(song.melody);
  const pickup = song.pickup ?? 0;
  const every = (note: MelodyNote, units: number) =>
    note.start >= pickup && (note.start - pickup) % units === 0;
  const voices: Voice[] = [];

  if (level === 'easy') {
    // Zostają nuty na uderzeniach, a pominięte wydłużają poprzednią.
    for (const note of notes) {
      const last = voices.at(-1);
      if (!last || every(note, song.beat)) voices.push({ ...note, main: true });
      else if (last.start + last.len === note.start) last.len += note.len;
    }
    return voices;
  }

  for (const note of notes) {
    const other = partner(song, instrument, note.pitch);
    if (level === 'medium') {
      voices.push({ ...note, main: true });
      if (every(note, song.bar * 2)) voices.push({ ...note, pitch: other, main: false });
      continue;
    }
    const long = note.len >= song.beat * 2;
    const len = long ? song.beat : note.len;
    voices.push({ ...note, len, main: true });
    if (every(note, song.beat * 2)) voices.push({ ...note, len, pitch: other, main: false });
    if (long) voices.push({ start: note.start + song.beat, len: note.len - song.beat, pitch: other, main: true });
  }
  return voices;
}

function drumHits(song: Song, level: Level): { start: number; key: number }[] {
  const { length } = parseMelody(song.melody);
  const beats = song.bar / song.beat;
  const hits: { start: number; key: number }[] = [];
  const pickup = song.pickup ?? 0;
  const offbeat = song.beat % 3 === 0 ? (song.beat * 2) / 3 : song.beat / 2;
  const snareBeats = beats === 4 ? (level === 'easy' ? [2] : [1, 3]) : beats === 3 ? [1, 2] : [1];

  for (let bar = 0; pickup + bar * song.bar < length; bar++) {
    const fill = level !== 'easy' && bar % 4 === 3;
    for (let b = 0; b < beats; b++) {
      const start = pickup + bar * song.bar + b * song.beat;
      const snare = snareBeats.includes(b);
      if (level === 'easy' && beats === 4 && !snare && b !== 0) continue;
      const main = fill && b >= beats / 2 ? (b % 2 ? DRUM_KEY.tomLow : DRUM_KEY.tomHigh) : snare ? DRUM_KEY.snare : DRUM_KEY.kick;
      hits.push({ start, key: main });
      if (level !== 'easy' && b === 0 && (level === 'hard' || bar % 2 === 0)) {
        hits.push({ start, key: bar % 4 === 0 ? DRUM_KEY.crash : DRUM_KEY.hihat });
      }
      if (level === 'hard' && !fill) hits.push({ start: start + offbeat, key: DRUM_KEY.hihat });
    }
  }
  return hits;
}

export function arrange(song: Song, instrument: InstrumentId, level: Level): Arrangement {
  const beatMs = 60000 / (song.bpm * TEMPO[level]);
  const unit = beatMs / song.beat;
  const melody = parseMelody(song.melody);
  let notes: ArrNote[];

  if (instrument === 'drums') {
    notes = drumHits(song, level).map((h) => ({ t: h.start * unit, dur: unit * song.beat, key: h.key, pitch: null }));
  } else {
    notes = melodyVoices(song, instrument, level).map((v) => {
      const base = { t: v.start * unit, dur: v.len * unit, pitch: v.pitch };
      if (instrument !== 'guitar') return { ...base, key: keyOfPitch(v.pitch, song.base ?? 0) };
      const { string, fret } = guitarPosition(v.pitch)!;
      return v.main && level !== 'easy' ? { ...base, key: string, fret } : { ...base, key: string, autoFret: fret };
    });
  }
  notes.sort((a, b) => a.t - b.t || a.key - b.key);

  const phrase = song.bar * (song.bar / song.beat === 4 ? 2 : 4) * unit;
  const phraseStarts = [0];
  for (let t = (song.pickup ?? 0) * unit + phrase; t < melody.length * unit - 1; t += phrase) phraseStarts.push(t);

  return {
    songId: song.id,
    instrument,
    level,
    base: song.base ?? 0,
    blacks: usesBlackKeys(song),
    notes,
    backing:
      instrument === 'drums'
        ? melody.notes.map((n) => ({ t: n.start * unit, dur: n.len * unit, pitch: n.pitch }))
        : [],
    beatMs,
    totalMs: melody.length * unit,
    phraseStarts,
  };
}
