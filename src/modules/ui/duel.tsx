import { useState } from 'react';
import { INSTRUMENTS, instrumentInfo, levelName, LEVELS, type AnimalId, type InstrumentId, type Level } from '../core';
import { compareResults, duelSets, type DuelMode, type PlaySet } from '../duel-mode';
import type { SessionResult } from '../rhythm-engine';
import { songById, songsForLevel } from '../songs';
import type { Profile } from '../stats';
import { Animal } from '../visualizers';
import { Button, Card, Choice, Screen } from './components';

export interface DuelPlayer {
  name: string;
  animal: AnimalId;
  /** null dla gracza bez profilu. */
  profileId: string | null;
}

const MODES: { id: DuelMode; name: string }[] = [
  { id: 'shared', name: 'To samo dla obojga' },
  { id: 'individual', name: 'Każdy wybiera' },
  { id: 'random', name: 'Losowo' },
];
const field = 'min-h-12 w-full rounded-xl border-3 border-line bg-field px-3 text-lg text-ink';
const describe = (set: PlaySet) =>
  `${songById(set.songId)!.title}, ${instrumentInfo(set.instrument).name.toLowerCase()}, poziom ${levelName(set.level).toLowerCase()}`;

function SetPicker({ title, value, onChange }: { title: string; value: PlaySet; onChange(set: PlaySet): void }) {
  return (
    <Card className="flex grow basis-72 flex-col gap-3">
      <h2 className="text-xl font-extrabold">{title}</h2>
      <label className="font-semibold">Piosenka
        <select className={field} value={value.songId} onChange={(e) => onChange({ ...value, songId: e.target.value })}>
          {songsForLevel(value.level).map((s) => <option key={s.id} value={s.id}>{s.icon} {s.title}</option>)}
        </select>
      </label>
      <label className="font-semibold">Instrument
        <select className={field} value={value.instrument} onChange={(e) => onChange({ ...value, instrument: e.target.value as InstrumentId })}>
          {INSTRUMENTS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </label>
      <label className="font-semibold">Poziom
        <select className={field} value={value.level} onChange={(e) => {
          const level = e.target.value as Level;
          const songs = songsForLevel(level);
          onChange({ ...value, level, songId: songs.some((s) => s.id === value.songId) ? value.songId : songs[0]!.id });
        }}>
          {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
    </Card>
  );
}

export function DuelSetupScreen({ profiles, activeId, onBack, onStart }: {
  profiles: Profile[];
  activeId: string | null;
  onBack(): void;
  onStart(players: [DuelPlayer, DuelPlayer], sets: [PlaySet, PlaySet]): void;
}) {
  const [mode, setMode] = useState<DuelMode>('shared');
  const [ids, setIds] = useState<[string, string]>([activeId ?? '', profiles.find((p) => p.id !== activeId)?.id ?? '']);
  const [first, setFirst] = useState<PlaySet>({ songId: 'gwiazdko', instrument: 'piano', level: 'easy' });
  const [second, setSecond] = useState<PlaySet>({ songId: 'panie-janie', instrument: 'piano', level: 'easy' });

  const player = (i: 0 | 1): DuelPlayer => {
    const p = profiles.find((x) => x.id === ids[i]);
    return p ? { name: p.name, animal: p.animal, profileId: p.id } : { name: `Gracz ${i + 1}`, animal: i ? 'rabbit' : 'bear', profileId: null };
  };
  const pickPlayer = (i: 0 | 1, id: string) => {
    const next: [string, string] = [...ids];
    next[i] = id;
    if (id && next[0] === next[1]) next[i ? 0 : 1] = '';
    setIds(next);
  };

  return (
    <Screen title="We dwoje" onBack={onBack}>
      <div className="flex flex-wrap gap-4">
        {([0, 1] as const).map((i) => (
          <Card key={i} className="flex grow basis-72 items-center gap-3">
            <Animal id={player(i).animal} className="size-16 shrink-0" />
            <label className="grow font-semibold">{i ? 'Gra jako druga osoba' : 'Zaczyna'}
              <select className={field} value={ids[i]} onChange={(e) => pickPlayer(i, e.target.value)}>
                <option value="">Gracz {i + 1}</option>
                {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          </Card>
        ))}
      </div>
      <Choice label="Wybór piosenki" value={mode} options={MODES} onChange={(next) => setMode(next)} />
      {mode === 'random' ? (
        <Card><p className="text-lg">Aplikacja wylosuje piosenkę, instrument i poziom. Oboje zagracie to samo.</p></Card>
      ) : (
        <div className="flex flex-wrap gap-4">
          <SetPicker title={mode === 'shared' ? 'Co gracie?' : player(0).name} value={first} onChange={setFirst} />
          {mode === 'individual' && <SetPicker title={player(1).name} value={second} onChange={setSecond} />}
        </div>
      )}
      <Button tone="primary" className="self-center px-10 text-2xl" onClick={() => onStart([player(0), player(1)], duelSets(mode, first, second))}>
        Zaczynamy
      </Button>
    </Screen>
  );
}

export function DuelTurnScreen({ player, set, onBack, onGo }: { player: DuelPlayer; set: PlaySet; onBack(): void; onGo(): void }) {
  return (
    <Screen title="We dwoje" onBack={onBack}>
      <div className="flex grow flex-col items-center justify-center gap-4 text-center text-ink">
        <Animal id={player.animal} className="dance size-32" />
        <p className="text-3xl font-extrabold">Teraz gra {player.name}</p>
        <p className="text-lg font-semibold">{describe(set)}</p>
        <Button tone="primary" className="px-10 text-2xl" onClick={onGo}>Gram</Button>
      </div>
    </Screen>
  );
}

export function DuelResultScreen({ players, sets, results, onAgain, onHome }: {
  players: [DuelPlayer, DuelPlayer];
  sets: [PlaySet, PlaySet];
  results: [SessionResult, SessionResult];
  onAgain(): void;
  onHome(): void;
}) {
  const { rows, winner } = compareResults(results[0], results[1]);
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-4 p-4 text-ink">
      <h1 className="text-center text-3xl font-extrabold">{winner === null ? 'Remis! Brawo dla obojga!' : `Wygrywa ${players[winner].name}!`}</h1>
      <Card className="w-full">
        <table className="w-full text-center text-lg">
          <thead>
            <tr>
              <td />
              {([0, 1] as const).map((i) => (
                <th key={i} scope="col" className="w-1/3 pb-2">
                  <Animal id={players[i].animal} className={`mx-auto size-16 ${winner === i ? 'dance' : ''}`} />
                  {players[i].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t-2 border-line/30">
                <th scope="row" className="py-2 text-left font-semibold">{row.label}</th>
                {([0, 1] as const).map((i) => (
                  <td key={i} className="p-1">
                    <span className={`inline-block rounded-xl px-3 py-1 font-extrabold tabular-nums ${row.winner === i ? 'bg-[#ffd24d] text-[#2b2110]' : ''}`}>{row.values[i]}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {sets[0] !== sets[1] && <p className="pt-2 text-center">{players[0].name}: {describe(sets[0])}. {players[1].name}: {describe(sets[1])}.</p>}
      </Card>
      <div className="flex flex-wrap justify-center gap-3">
        <Button tone="primary" onClick={onAgain}>Rewanż</Button>
        <Button onClick={onHome}>Koniec</Button>
      </div>
    </main>
  );
}
