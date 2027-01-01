import { memo, useId, type PointerEvent, type ReactNode } from 'react';
import {
  blackKeys, DRUMS, GUITAR_STRING_COLORS, GUITAR_STRING_NAMES, instrumentInfo, pitchColor, pitchName, pitchOfKey, WHITE_KEYS,
  type Base, type InstrumentId, type SkinId,
} from '../core';
import { FRETS, FRET_Y, HIT_Y, keyCenter, keyRadius, LANE, STRING, VIEW } from './geometry';
import { Ornament, ORNAMENT_SPOTS, paletteOf, SkinPattern, type Palette } from './skins';

export interface InstrumentViewProps {
  instrument: InstrumentId;
  /** Początek klawiatury. */
  base: Base;
  blacks: boolean;
  skin: SkinId;
  /** Wciśnięte klawisze jako maska bitowa, dzięki czemu `memo` działa. */
  pressedMask: number;
  /** Klawisze do zagrania teraz, jako maska bitowa. */
  hintMask: number;
  fret: number;
  hintFret: number | null;
  labels: boolean;
  onPress(key: number): void;
  onRelease(key: number): void;
  onFretDown(fret: number): void;
  onFretUp(fret: number): void;
}

const INK = '#3b2a20';
const has = (mask: number, bit: number) => (mask & (1 << bit)) !== 0;

const RAMP = Array.from({ length: 8 }, (_, i) => keyCenter('sax', i));
const SAX_TUBE = `M${RAMP[0]!.x - 20} ${RAMP[0]!.y} ${RAMP.map((p) => `L${p.x} ${p.y}`).join(' ')} L945 145`;

const GUITAR_BODY = 'M30 230 C10 60 120 10 270 24 C380 36 400 66 490 52 C620 30 690 90 690 208 C690 330 620 392 490 368 C400 352 380 440 270 450 C110 462 45 390 30 230Z';
const GUITAR_TOP = 'M50 230 C36 82 130 34 268 46 C372 56 396 88 492 74 C606 56 666 106 666 208 C666 312 606 366 492 346 C396 330 372 416 268 428 C126 438 62 374 50 230Z';
const XYLO_FRAME = 'M22 208 Q20 200 30 200 L968 262 Q982 263 982 276 L982 396 Q982 408 968 410 L36 474 Q20 475 20 460Z';
const FLUTE_TUBE = 'M150 182 H935 Q972 182 972 222 V352 Q972 392 935 392 H150 L104 360 V214Z';
const SAX_NECK = 'M150 395 C40 400 30 330 60 230';

/** Obudowa instrumentu. `pattern` to wypełnienie desenia wybranego wyglądu. */
function backdrop(instrument: InstrumentId, p: Palette, pattern: string): ReactNode {
  switch (instrument) {
    case 'piano':
      return (
        <>
          <rect x="18" y="238" width="964" height="236" rx="34" fill={p.body} stroke={INK} strokeWidth="5" />
          <rect x="18" y="238" width="964" height="236" rx="34" fill={pattern} />
          <rect x="30" y="247" width="940" height="214" rx="22" fill={p.dark} />
        </>
      );
    case 'xylophone':
      return (
        <>
          <path d={XYLO_FRAME} fill={p.body} stroke={INK} strokeWidth="5" />
          <path d={XYLO_FRAME} fill={pattern} />
          <path d="M36 252 L968 296 M36 420 L968 374" stroke={p.dark} strokeWidth="13" strokeLinecap="round" />
        </>
      );
    case 'guitar':
      return (
        <>
          <path d="M640 150 L985 165 L985 252 L640 266Z" fill={p.dark} stroke={INK} strokeWidth="5" />
          <path d={GUITAR_BODY} fill={p.body} stroke={INK} strokeWidth="6" />
          <path d={GUITAR_TOP} fill={p.light} />
          <path d={GUITAR_BODY} fill={pattern} />
          <circle cx="430" cy="210" r="98" fill={p.deep} stroke={p.ring} strokeWidth="12" />
          <rect x="66" y="36" width="20" height="404" rx="10" fill={p.dark} stroke={INK} strokeWidth="4" />
          <rect x="642" y="36" width="20" height="404" rx="10" fill={p.dark} stroke={INK} strokeWidth="4" />
        </>
      );
    case 'drums':
      return (
        <g stroke={p.dark} strokeWidth="9" strokeLinecap="round" opacity={p.dark === INK ? 0.55 : 1}>
          <path d="M130 205 V455 M130 420 L85 462 M130 420 L160 458" />
          <path d="M800 132 V300 M430 420 L405 474 M590 420 L615 474" />
        </g>
      );
    case 'sax':
      return (
        <>
          <path d={SAX_TUBE} fill="none" stroke={INK} strokeWidth="136" strokeLinejoin="round" strokeLinecap="round" />
          <path d={SAX_NECK} fill="none" stroke={INK} strokeWidth="96" />
          <path d={SAX_NECK} fill="none" stroke={p.body} strokeWidth="86" />
          <path d={SAX_TUBE} fill="none" stroke={p.body} strokeWidth="126" strokeLinejoin="round" strokeLinecap="round" />
          <path d={SAX_TUBE} fill="none" stroke={p.light} strokeWidth="26" strokeLinejoin="round" strokeLinecap="round" transform="translate(0 -44)" />
          <path d={SAX_TUBE} fill="none" stroke={pattern} strokeWidth="126" strokeLinejoin="round" strokeLinecap="round" />
          <ellipse cx="92" cy="190" rx="86" ry="44" fill={p.body} stroke={INK} strokeWidth="5" transform="rotate(-8 92 190)" />
          <ellipse cx="92" cy="188" rx="64" ry="28" fill={p.deep} stroke={INK} strokeWidth="4" transform="rotate(-8 92 188)" />
          <rect x="925" y="92" width="34" height="104" rx="14" fill={p.dark} stroke={INK} strokeWidth="5" />
          <path d="M958 108 L994 122 L994 158 L958 180Z" fill={INK} />
        </>
      );
    case 'flute':
      return (
        <>
          <path d={FLUTE_TUBE} fill={p.body} stroke={INK} strokeWidth="6" />
          <path d={FLUTE_TUBE} fill={pattern} />
          <path d="M160 200 H930" stroke={p.light} strokeWidth="14" strokeLinecap="round" />
          <path d="M112 226 L28 248 Q14 254 14 268 V306 Q14 320 28 326 L112 348Z" fill={p.accent} stroke={INK} strokeWidth="6" />
          <rect x="62" y="262" width="34" height="50" rx="7" fill={p.dark} stroke={INK} strokeWidth="4" />
          <rect x="112" y="196" width="26" height="182" rx="12" fill={p.ring} stroke={INK} strokeWidth="5" />
          <rect x="944" y="172" width="34" height="230" rx="14" fill={p.ring} stroke={INK} strokeWidth="5" />
        </>
      );
  }
}

function blackShape(instrument: InstrumentId, key: number, down: boolean): ReactNode {
  const { x, y } = keyCenter(instrument, key);
  const push = down ? 6 : 0;
  const color = pitchColor(10);
  if (instrument === 'sax' || instrument === 'flute') {
    return (
      <>
        <line x1={x} x2={x} y1={y} y2={y + 56} stroke={INK} strokeWidth="12" />
        <circle cx={x} cy={y + 7} r="32" fill={INK} />
        <circle cx={x} cy={y + push} r="32" fill={color} stroke={INK} strokeWidth="4" />
        <circle cx={x} cy={y} r="42" fill="transparent" />
      </>
    );
  }
  const top = instrument === 'piano' ? 250 : 206 + (key - WHITE_KEYS) * 9;
  const height = instrument === 'piano' ? 104 : 62;
  return (
    <>
      <rect x={x - 31} y={top + 8} width="62" height={height} rx="12" fill={INK} />
      <rect x={x - 31} y={top + push} width="62" height={height} rx="12" fill={color} stroke={INK} strokeWidth="4" />
      <rect x={x - 21} y={top + 8 + push} width="10" height={height * 0.4} rx="5" fill="#fff" opacity="0.25" />
    </>
  );
}

function keyShape(instrument: InstrumentId, key: number, base: Base, down: boolean, skin: SkinId): ReactNode {
  if (key >= WHITE_KEYS) return blackShape(instrument, key, down);
  const { x, y } = keyCenter(instrument, key);
  const r = keyRadius(instrument, key);
  const color = pitchColor(pitchOfKey(key, base));
  const push = down ? 8 : 0;
  switch (instrument) {
    case 'piano':
      return (
        <>
          <path d={`M${x - 53} 252 H${x + 53} V436 Q${x + 53} 458 ${x + 31} 458 H${x - 31} Q${x - 53} 458 ${x - 53} 436Z`} fill={color} style={{ filter: 'brightness(.68)' }} />
          <path d={`M${x - 53} 252 H${x + 53} V${420 + push} Q${x + 53} ${442 + push} ${x + 31} ${442 + push} H${x - 31} Q${x - 53} ${442 + push} ${x - 53} ${420 + push}Z`} fill={color} />
        </>
      );
    case 'xylophone': {
      const inset = key * 9;
      return (
        <>
          <rect x={x - 48} y={222 + inset} width="96" height={236 - inset * 2} rx="30" fill={color} stroke={INK} strokeWidth="4" style={{ filter: 'brightness(.7)' }} />
          <rect x={x - 48} y={212 + inset + push} width="96" height={236 - inset * 2} rx="30" fill={color} stroke={INK} strokeWidth="4" />
          <circle cx={x} cy={230 + inset + push} r="7" fill="#ffe9b0" stroke={INK} strokeWidth="3" />
          <circle cx={x} cy={430 - inset + push} r="7" fill="#ffe9b0" stroke={INK} strokeWidth="3" />
        </>
      );
    }
    case 'guitar':
      return (
        <>
          <rect x={STRING.left} y={y - r} width={STRING.right - STRING.left} height={STRING.height} fill="transparent" />
          <line x1="76" x2="972" y1={y} y2={166 + key * 17} stroke="transparent" />
          <line x1="76" x2="652" y1={y} y2={y} stroke={INK} strokeWidth={15 - key} strokeLinecap="round" />
          <line x1="76" x2="652" y1={y} y2={y} stroke={GUITAR_STRING_COLORS[key]} strokeWidth={10 - key} strokeLinecap="round" className={down ? 'string-ring' : undefined} />
        </>
      );
    case 'drums': {
      const drum = DRUMS[key]!;
      const cymbal = drum.id === 'hihat' || drum.id === 'crash';
      return cymbal ? (
        <>
          <ellipse cx={x} cy={y + 8} rx={r} ry={r * 0.9} fill="#a86c12" stroke={INK} strokeWidth="4" />
          <ellipse cx={x} cy={y + push / 2} rx={r} ry={r * 0.9} fill={drum.color} stroke={INK} strokeWidth="4" />
          <ellipse cx={x} cy={y + push / 2} rx={r * 0.66} ry={r * 0.58} fill="none" stroke="#fff" strokeWidth="4" opacity="0.5" />
          <circle cx={x} cy={y + push / 2} r="13" fill="#8a5210" stroke={INK} strokeWidth="4" />
        </>
      ) : (
        <>
          <circle cx={x} cy={y + 14} r={r} fill={drum.color} stroke={INK} strokeWidth="5" style={{ filter: 'brightness(.62)' }} />
          <circle cx={x} cy={y + push} r={r} fill={drum.color} stroke={INK} strokeWidth="5" />
          <circle cx={x} cy={y + push} r={r * 0.78} fill={paletteOf('drums', skin).head} stroke={INK} strokeWidth="3" />
          <circle cx={x} cy={y + push} r={r * 0.42} fill={drum.color} opacity="0.35" />
          <Ornament skin={skin} at={{ x, y: y + push }} size={r * 0.72} />
        </>
      );
    }
    case 'sax':
    case 'flute':
      return (
        <>
          <circle cx={x} cy={y + 9} r={r} fill={color} stroke={INK} strokeWidth="4" style={{ filter: 'brightness(.65)' }} />
          <circle cx={x} cy={y + push} r={r} fill={color} stroke={INK} strokeWidth="4" />
          <circle cx={x} cy={y + push} r={r * 0.68} fill="#fff" opacity="0.38" />
        </>
      );
  }
}

function keyLabel(instrument: InstrumentId, key: number, base: Base): ReactNode {
  if (instrument === 'drums') return null;
  if (instrument === 'guitar') {
    return (
      <text x="106" y={keyCenter(instrument, key).y - 9} className="key-label" fontSize="22" fill={INK} stroke="#fffaf0" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">
        {GUITAR_STRING_NAMES[key]}
      </text>
    );
  }
  const { x, y } = keyCenter(instrument, key);
  const hold = instrumentInfo(instrument).hold;
  const name = pitchName(pitchOfKey(key, base));
  if (key >= WHITE_KEYS) {
    const at = hold ? y : instrument === 'piano' ? 330 : 246 + (key - WHITE_KEYS) * 9;
    return (
      <text x={x} y={at + 10} className="key-label" fontSize={name.length > 1 ? 25 : 32} fill="#fff" textAnchor="middle">{name}</text>
    );
  }
  return (
    <text x={x} y={(instrument === 'piano' ? 396 : instrument === 'xylophone' ? 330 : y) + (hold ? 15 : 17)} className="key-label" fontSize={hold ? 42 : 48} fill={INK} textAnchor="middle">
      {name}
    </text>
  );
}

const keyName = (instrument: InstrumentId, key: number, base: Base) =>
  instrument === 'drums' ? DRUMS[key]!.name : instrument === 'guitar' ? `Struna ${GUITAR_STRING_NAMES[key]}` : `Dźwięk ${pitchName(pitchOfKey(key, base))}`;

export const InstrumentView = memo(function InstrumentView(props: InstrumentViewProps) {
  const patternId = useId();
  const { instrument, base, blacks, skin, pressedMask, hintMask, fret, hintFret, labels, onPress, onRelease, onFretDown, onFretUp } = props;
  const start = (action: () => void) => (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    action();
  };

  return (
    <g>
      {skin !== 'classic' && <defs><SkinPattern id={patternId} skin={skin} /></defs>}
      {backdrop(instrument, paletteOf(instrument, skin), skin === 'classic' ? 'none' : `url(#${patternId})`)}
      {ORNAMENT_SPOTS[instrument].map((spot) => <Ornament key={`${spot.x}-${spot.y}`} skin={skin} at={spot} size={spot.size} />)}
      {instrument === 'guitar' &&
        FRETS.map((x, i) => {
          const n = i + 1;
          const active = fret === n;
          const release = () => onFretUp(n);
          return (
            <g key={n} role="button" aria-label={`Próg ${n}`} aria-pressed={active} className={hintFret === n ? 'key hint' : 'key'}
              onPointerDown={start(() => onFretDown(n))} onPointerUp={release} onPointerCancel={release}>
              <rect x={x - 47} y={FRET_Y - 95} width="94" height="190" fill="transparent" />
              <circle cx={x} cy={FRET_Y + 7} r="41" fill="#8f2f5a" stroke={INK} strokeWidth="4" />
              <circle cx={x} cy={FRET_Y + (active ? 6 : 0)} r="41" fill={active ? '#ffe14d' : '#ff6fa3'} stroke={INK} strokeWidth="4" className="hint-shape" />
              <text x={x} y={FRET_Y + 15 + (active ? 6 : 0)} className="key-label" fontSize="42" fill={INK} textAnchor="middle">{n}</text>
            </g>
          );
        })}
      {[...Array(instrumentInfo(instrument).keys).keys(), ...(blacks ? blackKeys(base) : [])].map((key) => {
        const release = () => onRelease(key);
        return (
          <g key={key} role="button" aria-label={keyName(instrument, key, base)} data-key={key}
            className={has(hintMask, key) ? 'key hint' : 'key'}
            onPointerDown={start(() => onPress(key))} onPointerUp={release} onPointerCancel={release}>
            {keyShape(instrument, key, base, has(pressedMask, key), skin)}
            {labels && keyLabel(instrument, key, base)}
          </g>
        );
      })}
      {(instrument === 'piano' || instrument === 'xylophone') && (
        <line x1={LANE.x - 10} x2={VIEW.width - 30} y1={HIT_Y[instrument]} y2={HIT_Y[instrument]} stroke="#fff" strokeWidth="6" strokeDasharray="2 14" strokeLinecap="round" opacity="0.9" />
      )}
    </g>
  );
});
