import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { INSTRUMENTS, pitchColor, SKIN_IDS } from '../core';
import { arrange, SONGS } from '../songs';
import { Animal, approach, InstrumentView, keyCenter, keyRadius, NotesLayer, VIEW } from './index';

const noop = () => {};

describe.each(INSTRUMENTS.map((i) => [i.name, i] as const))('%s', (_, info) => {
  const keys = Array.from({ length: info.keys }, (_, k) => k);

  it('mieści się na ekranie, a cele się nie nakładają', () => {
    for (const k of keys) {
      const { x, y } = keyCenter(info.id, k);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(VIEW.width);
      expect(y + (info.id === 'piano' || info.id === 'xylophone' ? 0 : keyRadius(info.id, k))).toBeLessThanOrEqual(VIEW.height);
      for (const other of keys.slice(k + 1)) {
        const o = keyCenter(info.id, other);
        const distance = Math.hypot(o.x - x, o.y - y);
        // Bębny mogą się lekko stykać, tak jak w prawdziwym zestawie.
        expect(distance).toBeGreaterThanOrEqual((keyRadius(info.id, k) + keyRadius(info.id, other)) * 0.99);
      }
    }
  });

  it('rysuje klawisze i nadchodzące nuty', () => {
    const html = renderToStaticMarkup(
      <svg>
        <InstrumentView instrument={info.id} base={0} blacks={false} skin="classic" pressedMask={1} hintMask={2} fret={1} hintFret={2} labels
          onPress={noop} onRelease={noop} onFretDown={noop} onFretUp={noop} />
        <NotesLayer instrument={info.id} notes={arrange(SONGS[0]!, info.id, 'hard').notes} position={0} leadMs={2000}
          isDone={(i) => i === 0} holdOf={() => null} />
      </svg>,
    );
    expect(html.match(/data-key/g)).toHaveLength(info.keys);
    expect(html).not.toMatch(/NaN|undefined/);
  });

  it('rysuje czarne klawisze', () => {
    const song = SONGS.find((s) => s.id === 'kotki')!;
    const arr = arrange(song, info.id, 'hard');
    const blacks = info.id !== 'guitar' && info.id !== 'drums';
    const html = renderToStaticMarkup(
      <svg>
        <InstrumentView instrument={info.id} base={arr.base} blacks={blacks} skin="gold" pressedMask={0} hintMask={0} fret={0} hintFret={null} labels
          onPress={noop} onRelease={noop} onFretDown={noop} onFretUp={noop} />
        <NotesLayer instrument={info.id} notes={arr.notes} position={0} leadMs={60000} isDone={() => false} holdOf={() => null} />
      </svg>,
    );
    expect(html.match(/data-key/g)).toHaveLength(info.keys + (blacks ? 5 : 0));
    expect(html).not.toMatch(/NaN|undefined/);
  });

  it.each(SKIN_IDS)('wygląd %s rysuje się poprawnie i zachowuje kolory dźwięków', (skin) => {
    const html = renderToStaticMarkup(
      <svg>
        <InstrumentView instrument={info.id} base={0} blacks={false} skin={skin} pressedMask={0} hintMask={0} fret={0} hintFret={null} labels
          onPress={noop} onRelease={noop} onFretDown={noop} onFretUp={noop} />
        <Animal id={info.animal} skin={skin} />
      </svg>,
    );
    expect(html).not.toMatch(/NaN|undefined/);
    expect(html.match(/data-key/g)).toHaveLength(info.keys);
    if (info.keys === 8) for (const k of keys) expect(html).toContain(pitchColor(k));
  });

  it('ma swoje zwierzątko', () => {
    expect(renderToStaticMarkup(<Animal id={info.animal} />)).toContain('<svg');
  });
});

it('nuta dociera do celu w swoim czasie', () => {
  expect(approach(2000, 0, 2000)).toBe(1);
  expect(approach(2000, 1000, 2000)).toBe(0.5);
  expect(approach(2000, 2500, 2000)).toBe(0);
});
