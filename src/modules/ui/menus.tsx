import { useEffect, useRef, useState } from 'react';
import { INSTRUMENTS, instrumentInfo, levelName, LEVELS, type AnimalId, type InstrumentId, type Level, type SkinId } from '../core';
import type { PlaySet } from '../duel-mode';
import { DEFAULT_FEEDBACK, starsFor, type Grade, type SessionResult } from '../rhythm-engine';
import { songById, songsForLevel, SONG_GROUPS, SONGS, usesBlackKeys, type GroupId } from '../songs';
import type { SkinInfo } from '../skins';
import { songStats, type Profile, type StatsData } from '../stats';
import { Animal, ANIMAL_NAMES } from '../visualizers';
import { Button, Card, Choice, InstrumentThumb, LevelChoice, PolanaLink, Screen, Stars } from './components';
import type { PlayMode } from './player';
import { normalizeSettings, type Settings, type Theme } from './settings';
import { SkinReward } from './wardrobe';

const field = 'min-h-12 rounded-xl border-3 border-line bg-field px-3 text-lg text-ink';

export function HomeScreen({ profile, skinOf, onInstrument, onProfiles, onDuel, onStats, onSettings }: {
  profile: Profile | null;
  skinOf(id: InstrumentId): SkinId;
  onInstrument(id: InstrumentId): void;
  onProfiles(): void;
  onDuel(): void;
  onStats(): void;
  onSettings(): void;
}) {
  return (
    <main className="mx-auto flex h-dvh min-h-80 w-full max-w-5xl flex-col gap-3 p-4">
      <header className="flex flex-wrap items-center gap-2">
        <PolanaLink />
        <h1 className="grow text-3xl font-extrabold text-ink lg:text-4xl">Muzykowanie</h1>
        <Button className="max-lg:px-3" onClick={onProfiles}>
          <Animal id={profile?.animal ?? 'fox'} className="size-8" />
          {profile?.name ?? 'Kto gra?'}
        </Button>
        <Button className="max-lg:px-3" tone="pink" onClick={onDuel}>We dwoje</Button>
        <Button className="max-lg:px-3" tone="sun" onClick={onStats}>Wyniki</Button>
        <Button className="max-lg:px-3" onClick={onSettings}>Ustawienia</Button>
      </header>
      <div className="grid min-h-0 grow auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3">
        {INSTRUMENTS.map((i) => (
          <button key={i.id} type="button" onClick={() => onInstrument(i.id)}
            className="chunky relative flex min-h-0 flex-col items-center justify-center overflow-hidden rounded-3xl bg-card p-2 text-ink">
            <InstrumentThumb id={i.id} skin={skinOf(i.id)} className="h-0 max-h-48 w-full grow" />
            <span className="flex items-center gap-2 text-xl font-extrabold">
              <Animal id={i.animal} skin={skinOf(i.id)} className="size-11" />
              {i.name}
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}

type Shelf = GroupId | 'ulubione';

export function SongsScreen({ instrument, level, stats, profileId, settings, shelf, onShelf, onSettings, onLevel, onBack, onPlay }: {
  instrument: InstrumentId;
  level: Level;
  stats: StatsData;
  profileId: string;
  settings: Settings;
  shelf: Shelf;
  onShelf(shelf: Shelf): void;
  onSettings(settings: Settings): void;
  onLevel(level: Level): void;
  onBack(): void;
  onPlay(set: PlaySet, mode: PlayMode): void;
}) {
  const [songId, setSongId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const song = songId ? songById(songId) : undefined;
  useEffect(() => {
    if (song) dialog.current?.showModal();
  }, [song]);
  const { songGroups, favorites } = settings;
  const ids = shelf === 'ulubione' ? favorites : SONG_GROUPS.find((g) => g.id === shelf)!.songs;
  const available = songsForLevel(level);
  const songs = songGroups ? available.filter((s) => ids.includes(s.id)) : available;
  const liked = songId !== null && favorites.includes(songId);
  const toggleLiked = () =>
    songId && onSettings({ ...settings, favorites: liked ? favorites.filter((id) => id !== songId) : [...favorites, songId] });
  const play = (mode: PlayMode) => song && onPlay({ songId: song.id, instrument, level }, mode);

  return (
    <Screen title={`Piosenki: ${instrumentInfo(instrument).name}`} onBack={onBack} actions={<LevelChoice value={level} onChange={onLevel} />}>
      <p className="text-lg font-semibold text-ink">{LEVELS.find((l) => l.id === level)!.hint}</p>
      {songGroups && (
        <Choice label="Grupa piosenek" value={shelf} options={[...SONG_GROUPS, { id: 'ulubione', name: 'Ulubione' }]} onChange={(next) => onShelf(next)} />
      )}
      {songs.length === 0 && <Card><p className="text-lg">Dotknij piosenki, a potem serduszka. Pojawi się tutaj.</p></Card>}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-3 gap-y-5">
        {songs.map((s) => (
          <li key={s.id}>
            <button type="button" onClick={() => setSongId(s.id)} className="flex w-full flex-col items-center gap-1 text-ink">
              <span className="song-disc chunky flex size-26 items-center justify-center rounded-full text-6xl" style={{ backgroundColor: s.color }} aria-hidden>{s.icon}</span>
              <span className="mt-1 text-center text-lg font-bold leading-tight">{s.title}</span>
              <Stars count={songStats(stats, profileId, s.id, instrument).levels.find((l) => l.level === level)!.stars} />
            </button>
          </li>
        ))}
      </ul>
      {song && (
        <dialog ref={dialog} aria-label={song.title} onClose={() => setSongId(null)} onClick={(e) => e.target === dialog.current && dialog.current?.close()}
          className="m-auto rounded-3xl border-4 border-line bg-card p-0 text-ink backdrop:bg-[#10263ab0]">
          <div className="flex flex-col items-center gap-3 p-5">
            <h2 className="text-2xl font-extrabold"><span aria-hidden>{song.icon}</span> {song.title}</h2>
            <p className="font-semibold">{instrumentInfo(instrument).name}, poziom: {levelName(level).toLowerCase()}</p>
            {usesBlackKeys(song) && instrument !== 'drums' && instrument !== 'guitar' && <p className="font-semibold">Są też czarne klawisze</p>}
            <div className="flex flex-wrap justify-center gap-3">
              <Button tone="sky" onClick={() => play('demo')}>Posłuchaj</Button>
              <Button tone="sun" onClick={() => play('echo')}>Powtarzaj za mną</Button>
              <Button tone="primary" autoFocus onClick={() => play('play')} className="px-8 text-xl">Graj</Button>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {songGroups && (
                <Button aria-pressed={liked} onClick={toggleLiked}>
                  <span aria-hidden>{liked ? '❤️' : '🤍'}</span> Ulubiona
                </Button>
              )}
              <Button onClick={() => dialog.current?.close()}>Inna piosenka</Button>
            </div>
          </div>
        </dialog>
      )}
    </Screen>
  );
}

const PRAISE = { 3: 'Cudownie zagrane!', 2: 'Świetnie Ci idzie!', 1: 'Brawo, próbuj dalej!' };

export function ResultScreen({ set, result, settings, skin, unlocked, perfect, onSkin, onAgain, onSongs }: {
  set: PlaySet;
  result: SessionResult;
  settings: Settings;
  skin: SkinId;
  /** Wygląd zdobyty tym wykonaniem. */
  unlocked: SkinInfo | null;
  perfect: number;
  onSkin(skin: SkinId): void;
  onAgain(): void;
  onSongs(): void;
}) {
  const stars = starsFor(result.accuracy);
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-4 p-4 text-center text-ink">
      <Animal id={instrumentInfo(set.instrument).animal} skin={skin} className="dance size-32" />
      <h1 className="text-3xl font-extrabold">{PRAISE[stars]}</h1>
      <Stars count={stars} className="star-in size-20" />
      <SkinReward instrument={set.instrument} unlocked={unlocked} perfect={perfect} worn={unlocked?.id === skin} onWear={onSkin} />
      <div className="flex flex-wrap justify-center gap-3">
        <Button tone="primary" onClick={onAgain}>Jeszcze raz</Button>
        <Button tone="sun" onClick={onSongs}>Inna piosenka</Button>
      </div>
      <details className="w-full">
        <summary className="mx-auto w-fit cursor-pointer rounded-xl px-4 py-3 font-bold">Szczegóły dla rodzica</summary>
        <Card>
          <ResultTable result={result} settings={settings} />
        </Card>
      </details>
    </main>
  );
}

function ResultTable({ result, settings }: { result: SessionResult; settings: Settings }) {
  const { labels } = settings.feedback;
  const rows: [string, string][] = [
    ['Dokładność', `${result.accuracy}%`],
    ['Średnie odchylenie', result.hits ? `${result.avgDeviation} ms` : '–'],
    ['Najdłuższa seria', `${result.bestStreak}`],
    ...(['perfect', 'almost', 'early', 'late'] as const).map((g): [string, string] => [labels[g], `${result.counts[g]} z ${result.total}`]),
    ['Pominięte nuty', `${result.counts.miss}`],
    ['Dodatkowe dotknięcia', `${result.extras}`],
  ];
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-left text-lg">
      {rows.map(([name, value]) => (
        <div key={name} className="contents"><dt>{name}</dt><dd className="text-right font-bold tabular-nums">{value}</dd></div>
      ))}
    </dl>
  );
}

export function ProfilesScreen({ stats, onBack, onSelect, onAdd, onRemove }: {
  stats: StatsData;
  onBack(): void;
  onSelect(id: string): void;
  onAdd(name: string, animal: AnimalId): void;
  onRemove(id: string): void;
}) {
  const [name, setName] = useState('');
  const [animal, setAnimal] = useState<AnimalId>('fox');
  return (
    <Screen title="Kto gra?" onBack={onBack}>
      {stats.profiles.length > 0 && (
        <ul className="flex flex-wrap gap-4">
          {stats.profiles.map((p) => (
            <li key={p.id} className="flex flex-col items-center gap-2">
              <button type="button" onClick={() => onSelect(p.id)} aria-pressed={p.id === stats.activeId}
                className={`chunky flex w-36 flex-col items-center gap-1 rounded-3xl p-3 text-xl font-bold ${p.id === stats.activeId ? 'bg-[#ffd24d] text-[#2b2110]' : 'bg-card text-ink'}`}>
                <Animal id={p.animal} className="size-20" />
                {p.name}
              </button>
              <button type="button" className="min-h-12 px-3 font-semibold text-ink underline"
                onClick={() => confirm(`Usunąć profil „${p.name}” razem z wynikami?`) && onRemove(p.id)}>
                Usuń
              </button>
            </li>
          ))}
        </ul>
      )}
      <Card>
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); onAdd(name, animal); }}>
          <h2 className="text-xl font-extrabold">Nowy muzyk</h2>
          <label className="flex flex-col gap-1 font-semibold">
            Imię
            <input className={field} value={name} maxLength={16} autoComplete="off" required onChange={(e) => setName(e.target.value)} />
          </label>
          <div role="group" aria-label="Zwierzątko" className="flex flex-wrap gap-2">
            {(Object.keys(ANIMAL_NAMES) as AnimalId[]).map((id) => (
              <button key={id} type="button" aria-label={ANIMAL_NAMES[id]} aria-pressed={id === animal} onClick={() => setAnimal(id)}
                className={`chunky rounded-2xl p-2 ${id === animal ? 'bg-[#ffd24d]' : 'bg-field'}`}>
                <Animal id={id} className="size-14" />
              </button>
            ))}
          </div>
          <Button tone="primary" type="submit" className="self-start">Dodaj</Button>
        </form>
      </Card>
    </Screen>
  );
}

export function StatsScreen({ stats, profile, profileId, onBack, onProfiles }: {
  stats: StatsData;
  profile: Profile | null;
  profileId: string;
  onBack(): void;
  onProfiles(): void;
}) {
  const [instrument, setInstrument] = useState<InstrumentId | 'all'>('all');
  const rows = SONGS.map((song) => ({ song, s: songStats(stats, profileId, song.id, instrument === 'all' ? undefined : instrument) }));
  const played = rows.filter((r) => r.s.tries > 0);
  return (
    <Screen title={`Wyniki${profile ? `: ${profile.name}` : ''}`} onBack={onBack} actions={<Button onClick={onProfiles}>Zmień osobę</Button>}>
      <label className="flex flex-wrap items-center gap-3 text-lg font-semibold text-ink">
        Instrument
        <select className={field} value={instrument} onChange={(e) => setInstrument(e.target.value as InstrumentId | 'all')}>
          <option value="all">Wszystkie</option>
          {INSTRUMENTS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </label>
      {played.length === 0 && <Card><p className="text-lg">Tu pojawią się zagrane piosenki.</p></Card>}
      {played.map(({ song, s }) => (
        <details key={song.id} className="rounded-3xl border-3 border-line bg-card text-ink">
          <summary className="flex cursor-pointer flex-wrap items-center gap-3 p-4 text-lg">
            <span className="text-3xl" aria-hidden>{song.icon}</span>
            <span className="grow font-extrabold">{song.title}</span>
            <Stars count={s.stars} className="size-7" />
            <span>Najlepszy wynik <b>{s.best}%</b></span>
            <span>Próby <b>{s.tries}</b></span>
          </summary>
          <div className="grid gap-5 p-4 pt-0 sm:grid-cols-2">
            <table className="w-full self-start text-left">
              <caption className="pb-1 text-left font-extrabold">Poziomy</caption>
              <thead><tr><th>Poziom</th><th>Próby</th><th>Najlepszy</th><th>Średnia</th></tr></thead>
              <tbody>
                {s.levels.map((l) => (
                  <tr key={l.level} className="border-t-2 border-line/30">
                    <td className="py-1">{levelName(l.level)}</td><td>{l.tries}</td>
                    <td>{l.tries ? `${l.best}%` : '–'}</td><td>{l.tries ? `${l.average}%` : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div>
              <h2 className="pb-1 font-extrabold">Ostatnie próby</h2>
              <ol>
                {s.history.slice(0, 10).map((a) => (
                  <li key={a.at} className="flex flex-wrap justify-between gap-x-3 border-t-2 border-line/30 py-1">
                    <span>{new Date(a.at).toLocaleString('pl-PL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    <span>{instrumentInfo(a.instrument).name}, {levelName(a.level).toLowerCase()}</span>
                    <b>{a.accuracy}%</b>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </details>
      ))}
    </Screen>
  );
}

const THEMES: { id: Theme; name: string }[] = [
  { id: 'system', name: 'Jak w urządzeniu' }, { id: 'light', name: 'Jasny' }, { id: 'dark', name: 'Ciemny' },
];
const GRADE_NAMES: Record<Grade, string> = {
  perfect: 'Idealnie', almost: 'Blisko', early: 'Za wcześnie', late: 'Za późno', miss: 'Pominięta nuta',
};
const LIMITS = [['perfect', 'Idealnie do'], ['almost', 'Blisko do'], ['window', 'Zalicz nutę do']] as const;

export function SettingsScreen({ settings, onChange, onBack }: { settings: Settings; onChange(s: Settings): void; onBack(): void }) {
  const [draft, setDraft] = useState(settings.feedback);
  const [note, setNote] = useState('');
  const set = (patch: Partial<Settings>) => onChange(normalizeSettings({ ...settings, ...patch }));
  const saveFeedback = (feedback: Settings['feedback'], message: string) => {
    const next = normalizeSettings({ ...settings, feedback });
    onChange(next);
    setDraft(next.feedback);
    setNote(message);
  };

  return (
    <Screen title="Ustawienia" onBack={onBack}>
      <Card className="flex flex-col gap-4">
        <h2 className="text-xl font-extrabold">Wygląd</h2>
        <Choice label="Motyw" value={settings.theme} options={THEMES} onChange={(theme) => set({ theme })} />
        <label className="flex min-h-12 items-center gap-3 text-lg font-semibold">
          <input type="checkbox" className="size-7 accent-[#2f9e44]" checked={settings.labels} onChange={(e) => set({ labels: e.target.checked })} />
          Nazwy dźwięków na instrumentach
        </label>
        <label className="flex min-h-12 items-center gap-3 text-lg font-semibold">
          <input type="checkbox" className="size-7 accent-[#2f9e44]" checked={settings.songGroups} onChange={(e) => set({ songGroups: e.target.checked })} />
          Piosenki w grupach tematycznych
        </label>
        <label className="flex min-h-12 items-center gap-3 text-lg font-semibold">
          <input type="checkbox" className="size-7 accent-[#2f9e44]" checked={settings.freeBlacks} onChange={(e) => set({ freeBlacks: e.target.checked })} />
          Czarne klawisze w swobodnym graniu
        </label>
      </Card>
      <Card>
        <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); saveFeedback(draft, 'Zapisano'); }}>
          <h2 className="text-xl font-extrabold">Ocena rytmu</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(GRADE_NAMES) as Grade[]).map((g) => (
              <label key={g} className="flex flex-col gap-1 font-semibold">
                {GRADE_NAMES[g]}
                <input className={field} value={draft.labels[g]} maxLength={24} onChange={(e) => { setNote(''); setDraft({ ...draft, labels: { ...draft.labels, [g]: e.target.value } }); }} />
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {LIMITS.map(([id, name]) => (
              <label key={id} className="flex flex-col gap-1 font-semibold">
                {name} (ms)
                <input className={field} type="number" inputMode="numeric" min={30} max={900} step={10} value={draft.thresholds[id] || ''}
                  onChange={(e) => { setNote(''); setDraft({ ...draft, thresholds: { ...draft.thresholds, [id]: Number(e.target.value) } }); }} />
              </label>
            ))}
          </div>
          <p>Dla młodszych dzieci ustaw większe liczby. Każda następna musi być większa od poprzedniej.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button tone="primary" type="submit">Zapisz ocenę</Button>
            <Button onClick={() => saveFeedback(DEFAULT_FEEDBACK, 'Przywrócono')}>Przywróć domyślne</Button>
            <span role="status" className="text-lg font-bold">{note}</span>
          </div>
        </form>
      </Card>
      <Card className="flex flex-col gap-2">
        <h2 className="text-xl font-extrabold">Opóźnienie dźwięku</h2>
        <label className="flex flex-col gap-2 text-lg font-semibold">
          {settings.latencyMs} ms
          <input type="range" min={0} max={300} step={10} value={settings.latencyMs} className="h-12 w-full accent-[#2f9e44]" onChange={(e) => set({ latencyMs: Number(e.target.value) })} />
        </label>
        <p>Zwiększ, gdy dziecko gra równo, a często widzi „{settings.feedback.labels.late}”. Zdarza się to przy głośnikach Bluetooth.</p>
      </Card>
      <Card>
        <h2 className="text-xl font-extrabold">Klawiatura komputera</h2>
        <p className="text-lg">Dźwięki, struny i bębny: A S D F G H J K. Czarne klawisze: W E R T Y U I. Progi gitary: 1 2 3.</p>
      </Card>
    </Screen>
  );
}
