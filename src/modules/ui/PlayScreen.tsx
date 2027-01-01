import { useEffect, useReducer, useRef, useState } from 'react';
import { AudioEngine } from '../audio-synth';
import { blackKeys, instrumentInfo, levelName, WHITE_KEYS, type InstrumentId, type SkinId } from '../core';
import type { PlaySet } from '../duel-mode';
import type { SessionResult } from '../rhythm-engine';
import { arrange, songById } from '../songs';
import { Animal, InstrumentView, keyCenter, NotesLayer, VIEW } from '../visualizers';
import { BackButton, Button, InstrumentTabs } from './components';
import { Player, type PlayMode, type PlayerOptions } from './player';
import type { Settings } from './settings';
import { Wardrobe } from './wardrobe';

export const audio = new AudioEngine();

const KEYS = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK'];
/** Rząd liter nad białymi klawiszami, tak jak czarne klawisze na pianinie. */
const BLACK_KEYS = ['KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI'];
const FRET_KEYS = ['Digit1', 'Digit2', 'Digit3'];
const TONE_COLORS = { perfect: '#1fa84a', almost: '#2f7fe0', early: '#e06a00', late: '#e06a00', miss: '#7a6a80', info: '#b0307a' };

/** Tworzy gracza, napędza go klatkami i podłącza klawiaturę komputera. */
function usePlayer(options: Omit<PlayerOptions, 'audio'>, paused: boolean): Player {
  const [player] = useState(() => new Player({ ...options, audio }));
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    if (paused) {
      player.releaseAll();
      return;
    }
    let last = performance.now();
    let id = requestAnimationFrame(function loop(now) {
      player.frame(Math.min(100, Math.max(0, now - last)));
      last = now;
      redraw();
      id = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(id);
  }, [player, paused]);

  useEffect(() => {
    if (paused) return;
    const keys = [...Array(instrumentInfo(options.instrument).keys).keys(), ...(player.blacks ? blackKeys(player.base) : [])];
    const keyOf = (code: string) => {
      const black = BLACK_KEYS.indexOf(code);
      return black >= 0 ? WHITE_KEYS + black : KEYS.indexOf(code);
    };
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = keyOf(e.code);
      const fret = FRET_KEYS.indexOf(e.code);
      if (keys.includes(key)) {
        audio.unlock();
        player.press(key);
      } else if (fret >= 0) player.fretDown(fret + 1);
    };
    const up = (e: KeyboardEvent) => {
      const key = keyOf(e.code);
      const fret = FRET_KEYS.indexOf(e.code);
      if (key >= 0) player.release(key);
      else if (fret >= 0) player.fretUp(fret + 1);
    };
    const blur = () => player.releaseAll();
    addEventListener('keydown', down);
    addEventListener('keyup', up);
    addEventListener('blur', blur);
    return () => {
      removeEventListener('keydown', down);
      removeEventListener('keyup', up);
      removeEventListener('blur', blur);
    };
  }, [player, paused, options.instrument]);

  useEffect(
    () => () => {
      player.releaseAll();
      audio.silence();
    },
    [player],
  );
  return player;
}

function Stage({ player, instrument, labels, skin }: { player: Player; instrument: InstrumentId; labels: boolean; skin: SkinId }) {
  return (
    <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className="stage min-h-0 w-full grow" onPointerDownCapture={() => audio.unlock()} onContextMenu={(e) => e.preventDefault()}>
      <InstrumentView instrument={instrument} base={player.base} blacks={player.blacks} skin={skin} pressedMask={player.pressedMask} hintMask={player.hintMask}
        fret={player.shownFret} hintFret={player.hintFret} labels={labels}
        onPress={player.press} onRelease={player.release} onFretDown={player.fretDown} onFretUp={player.fretUp} />
      {!player.free && player.segment && (
        <NotesLayer instrument={instrument} notes={player.notes} position={player.position} leadMs={player.leadMs}
          isDone={player.isDone} holdOf={player.holdOf} />
      )}
      {player.pops.map((p) => {
        const { x, y } = keyCenter(instrument, p.key);
        const lane = instrument === 'piano' || instrument === 'xylophone';
        return (
          <text key={p.id} x={Math.min(VIEW.width - 90, Math.max(90, x))} y={lane ? 190 : y - 8} className="pop" fontSize="34" fill={TONE_COLORS[p.tone]} textAnchor="middle">
            {p.text}
          </text>
        );
      })}
    </svg>
  );
}

function RotateHint() {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="rotate-hint fixed inset-0 z-20 flex-col items-center justify-center gap-5 bg-[#10263af2] p-6 text-center text-white">
      <svg viewBox="0 0 100 100" className="rotate-phone size-28" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" aria-hidden>
        <rect x="30" y="10" width="40" height="80" rx="8" />
        <path d="M46 80h8" strokeLinecap="round" />
      </svg>
      <p className="text-2xl font-bold">Obróć ekran, będzie wygodniej grać</p>
      <Button tone="sun" onClick={() => setHidden(true)}>Zostaw tak</Button>
    </div>
  );
}

export function FreeScreen({ instrument, settings, skin, perfect, onSkin, onBack, onInstrument, onSongs }: {
  instrument: InstrumentId;
  settings: Settings;
  skin: SkinId;
  perfect: number;
  onSkin(skin: SkinId): void;
  onBack(): void;
  onInstrument(id: InstrumentId): void;
  onSongs(): void;
}) {
  const player = usePlayer({ instrument, feedback: settings.feedback, latencyMs: 0, freeBlacks: settings.freeBlacks }, false);
  const { animal, name } = instrumentInfo(instrument);
  return (
    <main className="play flex h-dvh flex-col gap-1 p-2">
      <h1 className="sr-only">{name}, swobodne granie</h1>
      <header className="flex items-center justify-between gap-2">
        <BackButton onClick={onBack} />
        <InstrumentTabs value={instrument} onChange={onInstrument} />
        <Wardrobe instrument={instrument} skin={skin} perfect={perfect} onSkin={onSkin} />
        <Button tone="primary" onClick={onSongs} className="shrink-0">Piosenki</Button>
      </header>
      <div className="relative flex min-h-0 grow flex-col">
        {(instrument === 'piano' || instrument === 'xylophone') && (
          <Animal id={animal} skin={skin} className={`pointer-events-none absolute left-1/2 top-[4%] h-[36%] -translate-x-1/2 ${player.pressedMask ? 'dance' : ''}`} />
        )}
        <Stage player={player} instrument={instrument} labels={settings.labels} skin={skin} />
      </div>
      <RotateHint />
    </main>
  );
}

export function SongScreen({ set, mode, settings, skin, heading, onBack, onRestart, onDone }: {
  set: PlaySet;
  mode: PlayMode;
  settings: Settings;
  skin: SkinId;
  /** Imię gracza w trybie dwuosobowym. */
  heading?: string;
  onBack(): void;
  onRestart(): void;
  /** Podgląd kończy się bez wyniku. */
  onDone(result: SessionResult | null): void;
}) {
  const [paused, setPaused] = useState(false);
  const [arrangement] = useState(() => arrange(songById(set.songId)!, set.instrument, set.level));
  const player = usePlayer(
    { instrument: set.instrument, arrangement, mode, feedback: settings.feedback, latencyMs: settings.latencyMs },
    paused,
  );
  const song = songById(set.songId)!;
  const reported = useRef(false);

  useEffect(() => {
    if (!player.finished || reported.current) return;
    reported.current = true;
    onDone(mode === 'demo' ? null : player.result());
  });

  useEffect(() => {
    const hide = () => document.hidden && setPaused(true);
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, []);

  const auto = player.segment?.auto ?? false;
  const turn = mode === 'play' ? null : auto ? 'Posłuchaj' : 'Teraz Ty!';
  const countdown = player.countdown;

  return (
    <main className="play flex h-dvh flex-col gap-1 p-2">
      <header className="flex items-center gap-2">
        <BackButton onClick={onBack} />
        <div className="min-w-0 grow">
          <h1 className="truncate text-lg font-extrabold leading-tight text-ink">
            <span aria-hidden>{song.icon}</span> {heading ? `${heading}: ` : ''}{song.title}
            <span className="ml-2 text-base font-semibold opacity-80">{levelName(set.level)}</span>
          </h1>
          <div className="h-3 overflow-hidden rounded-full border-2 border-line bg-card" role="progressbar" aria-label="Postęp piosenki" aria-valuenow={Math.round(player.progress * 100)}>
            <div className="h-full bg-[#6fdc7c]" style={{ width: `${player.progress * 100}%` }} />
          </div>
        </div>
        {turn && <span className={`shrink-0 rounded-2xl border-3 border-line px-3 py-1 text-lg font-extrabold ${auto ? 'bg-[#8fd0ff] text-[#10263a]' : 'bg-[#6fdc7c] text-[#1f2a1c]'}`}>{turn}</span>}
        <Animal id={instrumentInfo(set.instrument).animal} skin={skin} className={`size-12 shrink-0 ${player.pressedMask ? 'dance' : ''}`} />
        <Button tone="sun" aria-label="Pauza" onClick={() => setPaused(true)} className="shrink-0 px-3">
          <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden><rect x="5" y="4" width="5" height="16" rx="1.5" /><rect x="14" y="4" width="5" height="16" rx="1.5" /></svg>
        </Button>
      </header>
      <div className="relative flex min-h-0 grow flex-col">
        <Stage player={player} instrument={set.instrument} labels={settings.labels} skin={skin} />
        {countdown > 0 && (
          <span key={countdown} className="countdown pointer-events-none absolute inset-0 m-auto size-fit text-8xl font-extrabold">{countdown}</span>
        )}
      </div>
      {paused && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-[#10263ae0] p-4" role="dialog" aria-modal="true" aria-label="Pauza">
          <p className="text-3xl font-extrabold text-white">Pauza</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button tone="primary" autoFocus onClick={() => { audio.unlock(); setPaused(false); }}>Graj dalej</Button>
            <Button tone="sun" onClick={onRestart}>Od początku</Button>
            <Button onClick={onBack}>Zakończ</Button>
          </div>
        </div>
      )}
      <RotateHint />
    </main>
  );
}
