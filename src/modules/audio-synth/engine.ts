import type { DrumId, InstrumentId } from '../core';
import { midiToFreq, pluckString } from './synth';

export interface PlayOptions {
  /** Za ile milisekund zagrać. */
  delayMs?: number;
  /** Długość dźwięku dętego. Bez niej trwa do `stop()`. */
  durMs?: number;
  /** Głośność 0-1. */
  velocity?: number;
}

export interface Voice {
  stop(): void;
}

type Melodic = Exclude<InstrumentId, 'drums'>;

const SILENT: Voice = { stop() {} };

/** Wszystkie dźwięki aplikacji. Kontekst audio powstaje przy pierwszym dotknięciu. */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  /** Szyna, którą można uciszyć w całości, razem z zaplanowanymi dźwiękami. */
  private bus!: GainNode;
  private noise!: AudioBuffer;
  private strings = new Map<number, { buffer: AudioBuffer; rate: number }>();

  constructor(private readonly createContext = () => new AudioContext({ latencyHint: 'interactive' })) {}

  /** Trzeba wywołać z obsługi dotknięcia, bo tak wymagają przeglądarki. */
  unlock(): void {
    if (!this.ctx) {
      try {
        this.ctx = this.createContext();
      } catch {
        return;
      }
      const ctx = this.ctx;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.ratio.value = 8;
      this.master = ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(limiter);
      limiter.connect(ctx.destination);
      this.bus = this.newBus();
      this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
  }

  note(instrument: Melodic, midi: number, options: PlayOptions = {}): Voice {
    if (!this.ctx) return SILENT;
    const at = this.ctx.currentTime + (options.delayMs ?? 0) / 1000;
    const freq = midiToFreq(midi);
    const vol = options.velocity ?? 1;
    switch (instrument) {
      case 'piano':
        this.partial('triangle', freq, at, 0.5 * vol, 1.6);
        this.partial('sine', freq * 2, at, 0.16 * vol, 0.9);
        this.partial('sine', freq * 3.01, at, 0.07 * vol, 0.45);
        return SILENT;
      case 'xylophone':
        this.partial('sine', freq * 2, at, 0.55 * vol, 0.7);
        this.partial('sine', freq * 7.9, at, 0.16 * vol, 0.09);
        this.hiss(at, 0.14 * vol, 0.025, 'highpass', 3000);
        return SILENT;
      case 'guitar':
        this.pluck(midi, at, 0.75 * vol);
        return SILENT;
      case 'sax':
      case 'flute':
        return this.wind(instrument, freq, at, vol, options.durMs);
    }
  }

  drum(id: DrumId, options: PlayOptions = {}): void {
    if (!this.ctx) return;
    const at = this.ctx.currentTime + (options.delayMs ?? 0) / 1000;
    const vol = options.velocity ?? 1;
    switch (id) {
      case 'kick':
        this.partial('sine', 150, at, vol, 0.35, 48);
        this.partial('triangle', 90, at, 0.35 * vol, 0.12, 60);
        break;
      case 'snare':
        this.hiss(at, 0.5 * vol, 0.17, 'highpass', 1400);
        this.partial('triangle', 220, at, 0.4 * vol, 0.13, 150);
        break;
      case 'tomHigh':
        this.partial('sine', 260, at, 0.8 * vol, 0.32, 150);
        break;
      case 'tomLow':
        this.partial('sine', 165, at, 0.85 * vol, 0.42, 85);
        break;
      case 'hihat':
        this.hiss(at, 0.32 * vol, 0.07, 'highpass', 7000);
        break;
      case 'crash':
        this.hiss(at, 0.4 * vol, 1.1, 'highpass', 4500);
        break;
    }
  }

  /** Stuknięcie odliczania przed piosenką. */
  tick(accent: boolean, delayMs = 0): void {
    if (!this.ctx) return;
    this.partial('sine', accent ? 1500 : 1050, this.ctx.currentTime + delayMs / 1000, 0.28, 0.06);
  }

  /** Krótka fanfara na koniec. */
  cheer(): void {
    [72, 76, 79, 84].forEach((midi, i) => this.note('xylophone', midi - 12, { delayMs: i * 110, velocity: 0.7 }));
  }

  /** Ucisza wszystko, także dźwięki zaplanowane na później. */
  silence(): void {
    if (!this.ctx) return;
    const old = this.bus;
    old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    setTimeout(() => old.disconnect(), 300);
    this.bus = this.newBus();
  }

  private newBus(): GainNode {
    const bus = this.ctx!.createGain();
    bus.connect(this.master);
    return bus;
  }

  private partial(type: OscillatorType, freq: number, at: number, peak: number, decay: number, slideTo?: number): void {
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + decay * 0.5);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, at + decay);
    osc.connect(gain).connect(this.bus);
    osc.start(at);
    osc.stop(at + decay + 0.02);
  }

  private hiss(at: number, peak: number, decay: number, type: BiquadFilterType, freq: number): void {
    const source = this.ctx!.createBufferSource();
    const filter = this.ctx!.createBiquadFilter();
    const gain = this.ctx!.createGain();
    source.buffer = this.noise;
    source.loop = true;
    filter.type = type;
    filter.frequency.value = freq;
    gain.gain.setValueAtTime(peak, at);
    gain.gain.exponentialRampToValueAtTime(0.0008, at + decay);
    source.connect(filter).connect(gain).connect(this.bus);
    source.start(at);
    source.stop(at + decay + 0.02);
  }

  private pluck(midi: number, at: number, peak: number): void {
    const ctx = this.ctx!;
    let string = this.strings.get(midi);
    if (!string) {
      const { data, rate } = pluckString(midiToFreq(midi), ctx.sampleRate);
      const buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
      buffer.copyToChannel(data, 0);
      string = { buffer, rate };
      this.strings.set(midi, string);
    }
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = string.buffer;
    source.playbackRate.value = string.rate;
    gain.gain.value = peak;
    source.connect(gain).connect(this.bus);
    source.start(at);
  }

  private wind(kind: 'sax' | 'flute', freq: number, at: number, vol: number, durMs?: number): Voice {
    const ctx = this.ctx!;
    const sax = kind === 'sax';
    const out = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const vibrato = ctx.createOscillator();
    const depth = ctx.createGain();
    const breath = ctx.createBufferSource();
    const breathBand = ctx.createBiquadFilter();
    const breathGain = ctx.createGain();
    // Saksofon brzmi oktawę niżej niż flet.
    const base = sax ? freq / 2 : freq;
    const peak = (sax ? 0.3 : 0.42) * vol;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(base * (sax ? 3 : 2), at);
    filter.frequency.linearRampToValueAtTime(base * (sax ? 7 : 4), at + 0.09);
    filter.Q.value = sax ? 1.5 : 0.5;
    out.gain.setValueAtTime(0, at);
    out.gain.linearRampToValueAtTime(peak, at + (sax ? 0.035 : 0.05));
    vibrato.frequency.value = sax ? 5 : 5.5;
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(base * 0.006, at + 0.45);
    vibrato.connect(depth);

    const oscillators = (sax ? (['sawtooth', 'square'] as const) : (['sine', 'triangle'] as const)).map((type, i) => {
      const osc = ctx.createOscillator();
      const mix = ctx.createGain();
      osc.type = type;
      osc.frequency.value = base * (sax && i ? 1.003 : 1);
      mix.gain.value = i ? 0.35 : 0.8;
      depth.connect(osc.frequency);
      osc.connect(mix).connect(filter);
      return osc;
    });
    breath.buffer = this.noise;
    breath.loop = true;
    breathBand.type = 'bandpass';
    breathBand.frequency.value = sax ? 1800 : base * 2;
    breathGain.gain.value = sax ? 0.05 : 0.16;
    breath.connect(breathBand).connect(breathGain).connect(filter);
    filter.connect(out).connect(this.bus);

    const sources = [...oscillators, vibrato, breath];
    for (const s of sources) s.start(at);
    let stopped = false;
    const stopAt = (time: number) => {
      if (stopped) return;
      stopped = true;
      out.gain.cancelScheduledValues(time);
      out.gain.setTargetAtTime(0, time, 0.035);
      for (const s of sources) s.stop(time + 0.3);
    };
    if (durMs !== undefined) stopAt(at + Math.max(0.09, durMs / 1000 - 0.05));
    // Krótkie stuknięcie też ma być słyszalne.
    return { stop: () => stopAt(Math.max(ctx.currentTime, at + 0.09)) };
  }
}
