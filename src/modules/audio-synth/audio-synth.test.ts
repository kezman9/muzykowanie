import { describe, expect, it } from 'vitest';
import { DRUMS, INSTRUMENTS } from '../core';
import { AudioEngine, EventQueue } from './index';
import { midiToFreq, pluckString } from './synth';

/** Udawany kontekst, który liczy uruchomione i zatrzymane źródła. */
function fakeContext() {
  const log = { started: 0, stopped: 0 };
  const param = () => ({
    value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime(v: number) {
      if (v <= 0) throw new RangeError('wykładnicza rampa do zera');
    }, setTargetAtTime() {}, cancelScheduledValues() {},
  });
  const node = () => ({
    gain: param(), frequency: param(), Q: param(), threshold: param(), ratio: param(), playbackRate: param(),
    connect: (target: unknown) => target, disconnect() {}, start: () => void log.started++, stop: () => void log.stopped++,
  });
  const ctx = {
    currentTime: 1, sampleRate: 8000, state: 'running', destination: {},
    createGain: node, createOscillator: node, createBufferSource: node, createBiquadFilter: node, createDynamicsCompressor: node,
    createBuffer: (_: number, length: number) => ({ getChannelData: () => new Float32Array(length), copyToChannel() {} }),
  };
  return { log, engine: new AudioEngine(() => ctx as unknown as AudioContext) };
}

describe('synteza', () => {
  it('stroi do A = 440 Hz', () => {
    expect(midiToFreq(69)).toBe(440);
    expect(midiToFreq(60)).toBeCloseTo(261.63, 2);
  });

  it('struna gaśnie i nie przesterowuje', () => {
    const { data, rate } = pluckString(220, 44100);
    const energy = (from: number) => data.slice(from, from + 4000).reduce((s, v) => s + v * v, 0);
    expect(Math.max(...data.slice(0, 5000))).toBeLessThanOrEqual(1);
    expect(energy(80000)).toBeLessThan(energy(0) * 0.2);
    expect(rate).toBeCloseTo(1, 1);
  });
});

describe('silnik', () => {
  it('milczy przed pierwszym dotknięciem', () => {
    const { log, engine } = fakeContext();
    engine.note('piano', 60);
    engine.drum('kick');
    expect(log.started).toBe(0);
  });

  it.each(INSTRUMENTS.filter((i) => i.id !== 'drums').map((i) => i.id as 'piano'))('gra: %s', (id) => {
    const { log, engine } = fakeContext();
    engine.unlock();
    const voice = engine.note(id, 60);
    expect(log.started).toBeGreaterThan(0);
    voice.stop();
    if (id !== ('guitar' as string)) expect(log.stopped).toBe(log.started);
  });

  it.each(DRUMS.map((d) => d.id))('uderza: %s', (id) => {
    const { log, engine } = fakeContext();
    engine.unlock();
    engine.drum(id);
    expect(log.started).toBeGreaterThan(0);
    expect(log.stopped).toBe(log.started);
  });
});

describe('kolejka', () => {
  it('oddaje każde zdarzenie raz, z opóźnieniem', () => {
    const q = new EventQueue([{ t: 0 }, { t: 100 }, { t: 300 }]);
    expect(q.take(-50, 70)).toEqual([{ event: { t: 0 }, delayMs: 50 }]);
    expect(q.take(-50, 70)).toEqual([]);
    expect(q.take(100, 400).map((d) => d.delayMs)).toEqual([0, 200]);
  });
  it('zaczyna od środka', () => {
    expect(new EventQueue([{ t: 0 }, { t: 100 }], 50).take(0, 1000)).toHaveLength(1);
  });
});
