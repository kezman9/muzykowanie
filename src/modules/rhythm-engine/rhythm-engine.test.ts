import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FEEDBACK, gradeFor, mergeResults, normalizeFeedback, RhythmSession, starsFor,
  type SessionOptions, type TimedNote,
} from './index';

const notes: TimedNote[] = [
  { t: 0, dur: 500, key: 0 },
  { t: 500, dur: 500, key: 1 },
  { t: 1000, dur: 1000, key: 0 },
];
const session = (options: Partial<SessionOptions> = {}, list = notes) =>
  new RhythmSession(list, {
    feedback: DEFAULT_FEEDBACK, wait: false, hold: false, startMs: -1000, endMs: 2000, latencyMs: 0, ...options,
  });

describe('ocena', () => {
  it.each([
    [0, 'perfect'], [-120, 'perfect'], [121, 'almost'], [-221, 'early'], [300, 'late'],
  ])('%i ms to %s', (ms, grade) => expect(gradeFor(ms, DEFAULT_FEEDBACK)).toBe(grade));

  it('naprawia złe ustawienia', () => {
    const c = normalizeFeedback({ labels: { perfect: ' Super ', late: '  ' }, thresholds: { perfect: 300, almost: 100, window: NaN } });
    expect(c.labels.perfect).toBe('Super');
    expect(c.labels.late).toBe('Za wolno');
    expect(c.thresholds.perfect).toBeLessThan(c.thresholds.almost);
    expect(c.thresholds.almost).toBeLessThan(c.thresholds.window);
  });
});

describe('piosenka, która płynie', () => {
  it('ocenia trafienie i liczy odchylenie', () => {
    const s = session();
    s.advance(850);
    expect(s.press(0)).toEqual({ type: 'hit', index: 0, grade: 'almost', deviation: -150 });
    s.advance(650);
    expect(s.press(1)).toMatchObject({ grade: 'perfect', deviation: 0 });
    expect(s.streak).toBe(2);
  });

  it('gubi nutę po oknie czasowym i zeruje serię', () => {
    const s = session();
    s.advance(1000);
    s.press(0);
    expect(s.advance(800)).toEqual([]);
    expect(s.advance(200)).toEqual([1]);
    expect(s.streak).toBe(0);
  });

  it('wybiera bliższą z dwóch nut na tym samym klawiszu', () => {
    const s = session({}, [{ t: 0, dur: 1, key: 0 }, { t: 300, dur: 1, key: 0 }]);
    s.advance(1200);
    expect(s.press(0)).toMatchObject({ index: 1 });
  });

  it('kompensuje opóźnienie', () => {
    const s = session({ latencyMs: 100 });
    s.advance(1100);
    expect(s.press(0)).toMatchObject({ deviation: 0 });
  });

  it('liczy dodatkowe dotknięcia i zły próg', () => {
    const s = session({}, [{ t: 0, dur: 1, key: 2, fret: 3 }]);
    s.advance(1000);
    expect(s.press(5)).toEqual({ type: 'extra' });
    expect(s.press(2, 0)).toEqual({ type: 'wrongFret', index: 0 });
    expect(s.press(2, 3)).toMatchObject({ type: 'hit' });
    expect(s.result().extras).toBe(2);
    expect(s.result().accuracy).toBe(67);
  });
});

describe('piosenka, która czeka', () => {
  it('staje na nucie i rusza po trafieniu', () => {
    const s = session({ wait: true });
    s.advance(5000);
    expect(s.position).toBe(0);
    expect(s.waiting).toBe(true);
    expect(s.press(1)).toEqual({ type: 'extra' });
    expect(s.press(0)).toMatchObject({ type: 'hit', grade: 'almost', deviation: 2000 });
    s.advance(100);
    expect(s.position).toBe(100);
  });

  it('czeka na oba dźwięki naraz', () => {
    const s = session({ wait: true }, [{ t: 0, dur: 1, key: 0 }, { t: 0, dur: 1, key: 4 }]);
    s.advance(1050);
    s.press(4);
    s.advance(500);
    expect(s.position).toBe(0);
    s.press(0);
    s.advance(500);
    expect(s.position).toBe(500);
  });

  it('kończy się dopiero po ostatniej nucie', () => {
    const s = session({ wait: true });
    for (const key of [0, 1, 0]) {
      while (!s.waiting) s.advance(16);
      s.press(key);
      s.advance(16);
    }
    expect(s.finished).toBe(false);
    s.advance(2000);
    expect(s.finished).toBe(true);
    expect(s.result()).toMatchObject({ hits: 3, accuracy: 100, bestStreak: 3 });
  });
});

describe('trzymanie', () => {
  const play = (heldMs: number) => {
    const s = session({ hold: true }, [{ t: 0, dur: 1000, key: 0 }]);
    s.advance(1000);
    s.press(0);
    s.advance(heldMs);
    s.release(0);
    return s;
  };
  it('nagradza długi dźwięk', () => {
    expect(play(800).judged[0]!.held).toBe(1);
    expect(play(800).result().accuracy).toBe(100);
    expect(play(100).result().accuracy).toBe(70);
  });
});

describe('wynik', () => {
  it('łączy frazy', () => {
    const a = session();
    a.advance(1000);
    a.press(0);
    a.advance(5000);
    const merged = mergeResults([a.result(), a.result()]);
    expect(merged).toMatchObject({ total: 6, hits: 2, accuracy: 33, bestStreak: 1 });
  });
  it('daje gwiazdki', () => expect([20, 60, 85].map(starsFor)).toEqual([1, 2, 3]));
});
