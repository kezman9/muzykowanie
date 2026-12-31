import { EventQueue, type AudioEngine, type Voice } from '../audio-synth';
import {
  DRUMS, GUITAR_OPEN_MIDI, instrumentInfo, pitchMidi, pitchOfKey, type Base, type InstrumentId, type Level,
} from '../core';
import { mergeResults, RhythmSession, type FeedbackConfig, type Grade, type SessionResult } from '../rhythm-engine';
import type { Arrangement, ArrNote } from '../songs';

/** Gra dziecka, podgląd całości albo na zmianę fraza aplikacji i fraza dziecka. */
export type PlayMode = 'play' | 'demo' | 'echo';

export interface Segment {
  from: number;
  to: number;
  auto: boolean;
  notes: ArrNote[];
}

export interface Pop {
  id: number;
  key: number;
  text: string;
  tone: Grade | 'info';
  bornAt: number;
}

type Audio = Pick<AudioEngine, 'note' | 'drum' | 'tick' | 'silence'>;

/** Wyprzedzenie, z jakim planujemy dźwięki podkładu i podglądu. */
const LOOKAHEAD_MS = 120;
/** Próg trzeba wybrać przed szarpnięciem, więc jego podpowiedź jest wcześniej. */
const FRET_AHEAD_MS = 800;
const POP_MS = 850;
export const LEAD_MS: Record<Level, number> = { easy: 2600, medium: 2200, hard: 1900 };

export function buildSegments(arr: Arrangement, mode: PlayMode): Segment[] {
  const slice = (from: number, to: number, auto: boolean): Segment => ({
    from, to, auto, notes: arr.notes.filter((n) => n.t >= from - 1 && n.t < to - 1),
  });
  if (mode !== 'echo') return [slice(0, arr.totalMs, mode === 'demo')];
  return arr.phraseStarts
    .map((from, i) => slice(from, arr.phraseStarts[i + 1] ?? arr.totalMs, true))
    .filter((s) => s.notes.length > 0)
    .flatMap((s) => [s, { ...s, auto: false }]);
}

export interface PlayerOptions {
  instrument: InstrumentId;
  /** Brak aranżacji oznacza swobodne granie. */
  arrangement?: Arrangement;
  /** Czarne klawisze w swobodnym graniu. */
  freeBlacks?: boolean;
  mode?: PlayMode;
  feedback: FeedbackConfig;
  latencyMs: number;
  audio: Audio;
}

/** Cała logika grania, niezależna od Reacta. Ekran wywołuje `frame` i rysuje stan. */
export class Player {
  readonly segments: Segment[];
  readonly leadMs: number;
  finished = false;
  fret = 0;
  pops: Pop[] = [];

  private index = -1;
  private session: RhythmSession | null = null;
  private autoPosition = 0;
  private endMs = 0;
  private clock = 0;
  private popId = 0;
  private results: SessionResult[] = [];
  private pressed = new Set<number>();
  private voices = new Map<number, Voice>();
  private demo: EventQueue<ArrNote> | null = null;
  private backing: EventQueue<{ t: number; dur: number; pitch: number }> | null = null;
  private ticks: EventQueue<{ t: number; accent: boolean }> | null = null;

  constructor(private readonly o: PlayerOptions) {
    this.segments = o.arrangement ? buildSegments(o.arrangement, o.mode ?? 'play') : [];
    this.leadMs = LEAD_MS[o.arrangement?.level ?? 'easy'];
    if (o.arrangement) this.nextSegment();
  }

  get base(): Base {
    return this.o.arrangement?.base ?? 0;
  }
  /** Czy instrument pokazuje teraz czarne klawisze. */
  get blacks(): boolean {
    const { instrument, arrangement, freeBlacks } = this.o;
    if (instrument === 'guitar' || instrument === 'drums') return false;
    return arrangement ? arrangement.blacks : freeBlacks === true;
  }
  get free(): boolean {
    return !this.o.arrangement;
  }
  get segment(): Segment | null {
    return this.segments[this.index] ?? null;
  }
  get notes(): readonly ArrNote[] {
    return this.segment?.notes ?? [];
  }
  get position(): number {
    return this.session?.position ?? this.autoPosition;
  }
  get streak(): number {
    return this.session?.streak ?? 0;
  }
  /** Postęp całej piosenki 0-1. */
  get progress(): number {
    const arr = this.o.arrangement;
    return arr ? Math.min(1, Math.max(0, this.position / arr.totalMs)) : 0;
  }
  /** Odliczanie przed frazą albo 0. */
  get countdown(): number {
    const { segment } = this;
    if (!segment || this.position >= segment.from) return 0;
    return Math.ceil((segment.from - this.position) / this.o.arrangement!.beatMs);
  }

  isDone = (i: number): boolean =>
    this.session ? this.session.judged[i]!.grade !== null : this.notes[i]!.t <= this.autoPosition;

  holdOf = (i: number): number | null => {
    if (this.session) {
      const j = this.session.judged[i]!;
      return j.holdFrom === null ? null : j.held;
    }
    const note = this.notes[i]!;
    const p = (this.autoPosition - note.t) / note.dur;
    return p >= 0 && p <= 1 ? p : null;
  };

  get pressedMask(): number {
    let mask = 0;
    for (const key of this.pressed) mask |= 1 << key;
    if (this.segment?.auto) {
      const hold = instrumentInfo(this.o.instrument).hold;
      for (const n of this.notes) {
        const length = hold ? n.dur * 0.85 : Math.min(180, n.dur * 0.7);
        if (this.autoPosition >= n.t && this.autoPosition < n.t + length) mask |= 1 << n.key;
      }
    }
    return mask;
  }

  /** Najbliższe nuty, jeśli wypadają w ciągu `ahead` ms. */
  private upcoming(ahead: number): ArrNote[] {
    if (!this.session) return [];
    const first = this.notes.find((_, i) => !this.isDone(i));
    if (!first || first.t - this.position > ahead) return [];
    return this.notes.filter((n, i) => n.t === first.t && !this.isDone(i));
  }
  /** Podświetlenie znaczy „teraz”: dotknięcie od razu po nim jest już idealne. */
  get hintMask(): number {
    const ahead = this.o.feedback.thresholds.perfect - this.o.latencyMs;
    return this.upcoming(Math.max(0, ahead)).reduce((mask, n) => mask | (1 << n.key), 0);
  }
  /** Próg do pokazania: ustawiony przez dziecko albo, na łatwym poziomie i w podglądzie, przez aplikację. */
  get shownFret(): number {
    const auto = this.segment?.auto
      ? this.notes.findLast((n) => n.t <= this.autoPosition + 200)
      : this.o.arrangement?.level === 'easy' ? this.upcoming(FRET_AHEAD_MS)[0] : undefined;
    return auto ? (auto.fret ?? auto.autoFret ?? 0) : this.fret;
  }
  get hintFret(): number | null {
    const need = this.upcoming(FRET_AHEAD_MS).find((n) => n.fret !== undefined)?.fret;
    if (need === undefined || need === this.fret) return null;
    return need || this.fret;
  }

  frame(dt: number): void {
    this.clock += dt;
    if (this.pops.length) this.pops = this.pops.filter((p) => this.clock - p.bornAt < POP_MS);
    if (this.finished || !this.o.arrangement) return;

    if (this.session) {
      for (const i of this.session.advance(dt)) this.pop(this.notes[i]!.key, this.o.feedback.labels.miss, 'miss');
    } else {
      this.autoPosition += dt;
    }
    this.playScheduled();

    if (this.session ? this.session.finished : this.autoPosition >= this.endMs) {
      if (this.session) this.results.push(this.session.result());
      this.nextSegment();
    }
  }

  press = (key: number): void => {
    if (this.segment?.auto || this.finished) return;
    this.pressed.add(key);
    if (!this.session) {
      this.sound(key, null);
      return;
    }
    const result = this.session.press(key, this.fret);
    this.sound(key, result.type === 'hit' ? this.notes[result.index]! : null);
    if (result.type === 'hit') {
      this.pop(key, this.o.feedback.labels[result.grade], result.grade);
      // Na średnim poziomie próg działa na jedno szarpnięcie.
      if (this.o.arrangement!.level === 'medium' && this.notes[result.index]!.fret) this.fret = 0;
    } else if (result.type === 'wrongFret') {
      const need = this.notes[result.index]!.fret;
      this.pop(key, need ? `Próg ${need}` : 'Puść próg', 'info');
    }
  };

  release = (key: number): void => {
    this.pressed.delete(key);
    this.voices.get(key)?.stop();
    this.voices.delete(key);
    this.session?.release(key);
  };

  fretDown = (fret: number): void => {
    const level = this.o.arrangement?.level;
    if (level === 'easy' || this.segment?.auto) return;
    this.fret = level === 'hard' || this.fret !== fret ? fret : 0;
  };

  fretUp = (fret: number): void => {
    if (this.o.arrangement?.level === 'hard' && this.fret === fret) this.fret = 0;
  };

  releaseAll(): void {
    for (const key of [...this.pressed]) this.release(key);
    this.fret = 0;
  }

  result(): SessionResult {
    return mergeResults(this.results);
  }

  private nextSegment(): void {
    this.releaseAll();
    this.index++;
    const { segment } = this;
    const arr = this.o.arrangement!;
    if (!segment) {
      this.finished = true;
      return;
    }
    const beats = this.index === 0 ? 4 : Math.max(2, Math.ceil(1200 / arr.beatMs));
    const start = segment.from - beats * arr.beatMs;
    this.endMs = segment.to + (this.index === this.segments.length - 1 ? 700 : 150);
    this.autoPosition = start;
    this.session = segment.auto
      ? null
      : new RhythmSession(segment.notes, {
          feedback: this.o.feedback,
          wait: arr.level === 'easy',
          hold: instrumentInfo(this.o.instrument).hold,
          startMs: start,
          endMs: this.endMs,
          latencyMs: this.o.latencyMs,
        });
    this.demo = segment.auto ? new EventQueue(segment.notes) : null;
    this.backing = new EventQueue(arr.backing.filter((b) => b.t < segment.to - 1), segment.from - 1);
    this.ticks = new EventQueue(Array.from({ length: beats }, (_, i) => ({ t: start + i * arr.beatMs, accent: i === 0 })));
  }

  private playScheduled(): void {
    const { audio, instrument } = this.o;
    const { position } = this;
    // Dźwięki spod nuty, na którą czekamy, zabrzmią dopiero z dzieckiem.
    const horizon = Math.min(position + LOOKAHEAD_MS, (this.session?.gate ?? Infinity) - 1);
    for (const { event, delayMs } of this.ticks?.take(position, horizon) ?? []) audio.tick(event.accent, delayMs);
    for (const { event, delayMs } of this.backing?.take(position, horizon) ?? []) {
      audio.note('piano', pitchMidi(event.pitch), { delayMs, velocity: 0.4 });
    }
    for (const { event, delayMs } of this.demo?.take(position, horizon) ?? []) {
      if (instrument === 'drums') audio.drum(DRUMS[event.key]!.id, { delayMs });
      else audio.note(instrument, pitchMidi(event.pitch!), { delayMs, durMs: event.dur, velocity: 0.85 });
    }
  }

  private sound(key: number, hit: ArrNote | null): void {
    const { audio, instrument } = this.o;
    if (instrument === 'drums') {
      audio.drum(DRUMS[key]!.id);
      return;
    }
    const midi =
      instrument !== 'guitar' ? pitchMidi(pitchOfKey(key, this.base))
      : hit ? pitchMidi(hit.pitch!)
      : GUITAR_OPEN_MIDI[key]! + this.fret;
    this.voices.get(key)?.stop();
    this.voices.set(key, audio.note(instrument, midi));
  }

  private pop(key: number, text: string, tone: Pop['tone']): void {
    this.pops = [...this.pops.filter((p) => p.key !== key), { id: this.popId++, key, text, tone, bornAt: this.clock }];
  }
}
