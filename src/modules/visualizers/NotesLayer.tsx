import { DRUMS, instrumentInfo, isBlack, pitchColor, pitchName, type InstrumentId } from '../core';
import type { ArrNote } from '../songs';
import { approach, BREATH, HIT_Y, keyCenter, keyRadius, STRING, VIEW } from './geometry';

const INK = '#3b2a20';

export interface NotesLayerProps {
  instrument: InstrumentId;
  notes: readonly ArrNote[];
  position: number;
  /** Jak długo nuta jest widoczna przed trafieniem. */
  leadMs: number;
  /** Nuty ocenione znikają. */
  isDone(index: number): boolean;
  /** Postęp trzymania klapy 0-1 albo null, gdy nikt jej nie trzyma. */
  holdOf(index: number): number | null;
}

const colorOf = (note: ArrNote) => (note.pitch === null ? DRUMS[note.key]!.color : pitchColor(note.pitch));
const inkOf = (note: ArrNote) => (note.pitch !== null && isBlack(note.pitch) ? '#fff' : INK);
/** Na gitarze najważniejszy jest próg, więc gdy trzeba go wybrać, nuta pokazuje jego numer. */
const textOf = (note: ArrNote) =>
  note.fret ?String(note.fret) : note.pitch === null ? '' : pitchName(note.pitch);

function Ball({ x, y, r, note }: { x: number; y: number; r: number; note: ArrNote }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={colorOf(note)} stroke={INK} strokeWidth="4" />
      <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.2} fill="#fff" opacity="0.8" />
      <text x={x} y={y + r * 0.36} fontSize={r * (textOf(note).length > 1 ? 0.8 : 1.05)} className="key-label" fill={inkOf(note)} textAnchor="middle">{textOf(note)}</text>
    </>
  );
}

function ComingNote({ instrument, note, p }: { instrument: InstrumentId; note: ArrNote; p: number }) {
  const { x, y } = keyCenter(instrument, note.key);
  if (instrument === 'piano') return <Ball x={x} y={HIT_Y.piano - p * (HIT_Y.piano + 20)} r={27} note={note} />;
  if (instrument === 'xylophone') {
    const top = HIT_Y.xylophone - p * (HIT_Y.xylophone + 20) - 17;
    return (
      <>
        <rect x={x - 45} y={top} width="90" height="34" rx="17" fill={colorOf(note)} stroke={INK} strokeWidth="4" />
        <text x={x} y={top + 26} fontSize="27" className="key-label" fill={inkOf(note)} textAnchor="middle">{textOf(note)}</text>
      </>
    );
  }
  if (instrument === 'guitar') {
    // Fala biegnie po strunie od gryfu do miejsca szarpnięcia.
    const at = STRING.pluck + p * (STRING.right - STRING.pluck - 110);
    const wave = Array.from({ length: 4 }, (_, i) => `q9 ${i % 2 ? 17 : -17} 18 0`).join(' ');
    return (
      <>
        <path d={`M${at + 22} ${y} ${wave}`} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        <Ball x={at} y={y} r={26} note={note} />
      </>
    );
  }
  const r = keyRadius(instrument, note.key);
  const ring = <circle cx={x} cy={y} r={r * (1 + p * 0.9)} fill="none" stroke="#fff" strokeWidth={5 + (1 - p) * 5} opacity={1 - p * 0.75} />;
  if (instrument !== 'drums') return p < 0.6 ? ring : null;
  // Tylko najbliższe uderzenia, bo przy gęstym rytmie pałeczki zasłaniają bębny.
  if (p > 0.5) return null;
  const tip = { x: x + 14, y: y - p * 260 };
  return (
    <g pointerEvents="none" opacity={Math.min(1, (0.5 - p) * 8)}>
      {p < 0.25 && ring}
      <line x1={tip.x + 14} y1={tip.y - 14} x2={tip.x + 84} y2={tip.y - 84} stroke={INK} strokeWidth="19" strokeLinecap="round" />
      <line x1={tip.x + 14} y1={tip.y - 14} x2={tip.x + 84} y2={tip.y - 84} stroke="#f0c684" strokeWidth="11" strokeLinecap="round" />
      <circle cx={tip.x} cy={tip.y} r="21" fill={colorOf(note)} stroke={INK} strokeWidth="4" />
    </g>
  );
}

/** Pasek oddechu: długość paska to czas trzymania klapy, a przerwa to miejsce na wdech. */
function BreathBar({ notes, position, holdOf, isDone }: NotesLayerProps) {
  const { top, height, marker, pxPerMs } = BREATH;
  const toX = (t: number) => marker + (t - position) * pxPerMs;
  return (
    <g>
      <rect x="14" y={top} width={VIEW.width - 28} height={height} rx="28" fill="#fffaf0" stroke={INK} strokeWidth="4" />
      <svg x="20" y={top} width={VIEW.width - 40} height={height} viewBox={`20 ${top} ${VIEW.width - 40} ${height}`}>
        {notes.map((note, i) => {
          const x = toX(note.t);
          const width = Math.max(18, note.dur * pxPerMs - 8);
          if (x > VIEW.width || x + width < 0) return null;
          const second = notes[i - 1]?.t === note.t;
          const paired = second || notes[i + 1]?.t === note.t;
          const h = paired ? 21 : 44;
          const y = top + 6 + (second ? 23 : 0);
          const held = holdOf(i);
          const next = notes.find((n) => n.t > note.t);
          const gap = next ? next.t - note.t - note.dur : 0;
          return (
            <g key={i} opacity={isDone(i) && held === null ? 0.35 : 1}>
              <rect x={x} y={y} width={width} height={h} rx={h / 2} fill={colorOf(note)} stroke={INK} strokeWidth="3" />
              {held !== null && <rect x={x} y={y} width={width * held} height={h} rx={h / 2} fill="#fff" opacity="0.65" />}
              <text x={x + 9} y={y + h / 2 + (paired ? 7 : 10)} fontSize={paired ? 19 : 28} className="key-label" fill={inkOf(note)}>{textOf(note)}</text>
              {gap > 200 && !second && (
                <text x={toX(note.t + note.dur + gap / 2)} y={top + 37} fontSize="22" className="key-label" fill="#5b7fa6" textAnchor="middle">wdech</text>
              )}
            </g>
          );
        })}
      </svg>
      <path d={`M${marker} ${top + height + 4} l-14 20 h28Z`} fill="#e0315c" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <line x1={marker} x2={marker} y1={top - 2} y2={top + height + 6} stroke="#e0315c" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

export function NotesLayer(props: NotesLayerProps) {
  const { instrument, notes, position, leadMs, isDone } = props;
  return (
    <g pointerEvents="none">
      {instrumentInfo(instrument).hold && <BreathBar {...props} />}
      {notes.map((note, i) =>
        isDone(i) || note.t - position > leadMs ? null : (
          <ComingNote key={i} instrument={instrument} note={note} p={approach(note.t, position, leadMs)} />
        ),
      )}
    </g>
  );
}
