import { gradeFor, type FeedbackConfig, type Grade } from './feedback';
import { summarize, type SessionResult } from './result';

export interface TimedNote {
  t: number;
  dur: number;
  key: number;
  fret?: number;
}

export interface SessionOptions {
  feedback: FeedbackConfig;
  /** Piosenka zatrzymuje się na nucie, dopóki dziecko jej nie zagra. */
  wait: boolean;
  /** Liczy się też długość trzymania (saksofon, flet). */
  hold: boolean;
  /** Pozycja początkowa i końcowa w ms. */
  startMs: number;
  endMs: number;
  latencyMs: number;
}

export interface JudgedNote {
  grade: Grade | null;
  deviation: number;
  /** Pozycja, w której palec dotknął klapy. */
  holdFrom: number | null;
  /** Część wymaganego czasu trzymania, 0-1. */
  held: number;
}

export type PressResult =
  | { type: 'hit'; index: number; grade: Grade; deviation: number }
  | { type: 'wrongFret'; index: number }
  | { type: 'extra' };

const WEIGHTS: Record<Grade, number> = { perfect: 1, almost: 0.8, early: 0.5, late: 0.5, miss: 0 };
/** Klapę można puścić chwilę wcześniej, żeby zdążyć do następnej. */
const HOLD_GOAL = 0.75;
const MAX_DEVIATION = 2000;

export class RhythmSession {
  readonly judged: JudgedNote[];
  position: number;
  waiting = false;
  streak = 0;
  private waited = 0;
  private bestStreak = 0;
  private extras = 0;

  constructor(readonly notes: readonly TimedNote[], private readonly options: SessionOptions) {
    this.position = options.startMs;
    this.judged = notes.map(() => ({ grade: null, deviation: 0, holdFrom: null, held: 0 }));
  }

  get finished(): boolean {
    return this.position >= this.options.endMs && this.judged.every((j) => j.grade !== null);
  }

  /** Pozycja, której nie wolno przekroczyć, dopóki dziecko nie zagra. */
  get gate(): number {
    if (!this.options.wait) return Infinity;
    const next = this.judged.findIndex((j) => j.grade === null);
    return next < 0 ? Infinity : this.notes[next]!.t;
  }

  /** Przesuwa piosenkę i zwraca indeksy nut, które właśnie przepadły. */
  advance(dt: number): number[] {
    const target = this.position + dt;
    const gate = this.gate;
    this.waiting = target >= gate;
    if (this.waiting) {
      this.waited += Math.max(0, target - Math.max(gate, this.position));
      this.position = Math.max(this.position, gate);
    } else {
      this.waited = 0;
      this.position = target;
    }

    const missed: number[] = [];
    this.notes.forEach((note, i) => {
      const j = this.judged[i]!;
      if (j.holdFrom !== null) this.updateHold(i);
      if (j.grade === null && !this.options.wait && this.deviation(note) > this.options.feedback.thresholds.window) {
        j.grade = 'miss';
        this.streak = 0;
        missed.push(i);
      }
    });
    return missed;
  }

  press(key: number, fret?: number): PressResult {
    const { window } = this.options.feedback.thresholds;
    let best = -1;
    this.notes.forEach((note, i) => {
      if (note.key !== key || this.judged[i]!.grade !== null) return;
      const isGate = this.waiting && note.t <= this.position;
      if (!isGate && Math.abs(this.deviation(note)) > window) return;
      if (best < 0 || Math.abs(this.deviation(note)) < Math.abs(this.deviation(this.notes[best]!))) best = i;
    });

    if (best < 0) {
      this.extras++;
      return { type: 'extra' };
    }
    const note = this.notes[best]!;
    if (note.fret !== undefined && note.fret !== (fret ?? 0)) {
      this.extras++;
      return { type: 'wrongFret', index: best };
    }

    const deviation = Math.round(Math.min(MAX_DEVIATION, this.deviation(note)));
    const measured = gradeFor(deviation, this.options.feedback);
    // Skoro piosenka czeka, namysł nie jest błędem.
    const grade = this.options.wait && measured === 'late' ? 'almost' : measured;
    const j = this.judged[best]!;
    j.grade = grade;
    j.deviation = deviation;
    if (this.options.hold) j.holdFrom = this.position;
    this.streak++;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    return { type: 'hit', index: best, grade, deviation };
  }

  release(key: number): void {
    this.notes.forEach((note, i) => {
      const j = this.judged[i]!;
      if (note.key !== key || j.holdFrom === null) return;
      this.updateHold(i);
      j.holdFrom = null;
    });
  }

  result(): SessionResult {
    const counts: Record<Grade, number> = { perfect: 0, almost: 0, early: 0, late: 0, miss: 0 };
    let points = 0;
    let deviationSum = 0;
    let hits = 0;
    for (const j of this.judged) {
      const grade = j.grade ?? 'miss';
      counts[grade]++;
      if (grade === 'miss') continue;
      hits++;
      deviationSum += Math.abs(j.deviation);
      points += WEIGHTS[grade] * (this.options.hold && j.held < 0.6 ? 0.7 : 1);
    }
    return summarize({
      total: this.notes.length, hits, extras: this.extras, counts, points, deviationSum, bestStreak: this.bestStreak,
    });
  }

  private deviation(note: TimedNote): number {
    const waited = this.waiting && note.t <= this.position ? this.waited : 0;
    return this.position + waited - note.t - this.options.latencyMs;
  }

  private updateHold(index: number): void {
    const note = this.notes[index]!;
    const j = this.judged[index]!;
    const from = j.holdFrom!;
    const goal = Math.max(1, (note.t + note.dur - from) * HOLD_GOAL);
    j.held = Math.min(1, Math.max(j.held, (this.position - from) / goal));
  }
}
