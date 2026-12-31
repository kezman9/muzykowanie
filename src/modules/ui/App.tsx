import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { type InstrumentId, type Level } from '../core';
import type { PlaySet } from '../duel-mode';
import type { SessionResult } from '../rhythm-engine';
import { addAttempt, addProfile, loadStats, removeProfile, saveStats, type StatsData } from '../stats';
import type { GroupId } from '../songs';
import { DuelResultScreen, DuelSetupScreen, DuelTurnScreen, type DuelPlayer } from './duel';
import { HomeScreen, ProfilesScreen, ResultScreen, SettingsScreen, SongsScreen, StatsScreen } from './menus';
import type { PlayMode } from './player';
import { audio, FreeScreen, SongScreen } from './PlayScreen';
import { loadSettings, saveSettings, type Settings } from './settings';

interface Duel {
  players: [DuelPlayer, DuelPlayer];
  sets: [PlaySet, PlaySet];
  results: SessionResult[];
}

type Route =
  | { name: 'home' | 'stats' | 'settings' | 'profiles' | 'duelSetup' }
  | { name: 'free' | 'songs'; instrument: InstrumentId }
  | { name: 'play'; set: PlaySet; mode: PlayMode; run: number }
  | { name: 'result'; set: PlaySet; result: SessionResult }
  | { name: 'duelTurn'; duel: Duel }
  | { name: 'duelPlay'; duel: Duel; run: number }
  | { name: 'duelResult'; duel: Duel };

/** Wyniki bez wybranego profilu. Pierwszy utworzony profil je przejmuje. */
const GUEST = 'guest';

/** Stos ekranów zgodny z historią przeglądarki, żeby działał przycisk „wstecz” w Androidzie. */
function useRoutes() {
  const [stack, setStack] = useState<Route[]>([{ name: 'home' }]);
  useEffect(() => {
    history.replaceState({ depth: 0 }, '');
    const pop = (e: PopStateEvent) => {
      const depth = Number(e.state?.depth ?? 0);
      setStack((s) => s.slice(0, depth + 1));
    };
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, []);
  return {
    route: stack.at(-1)!,
    push(route: Route) {
      history.pushState({ depth: stack.length }, '');
      setStack([...stack, route]);
      scrollTo(0, 0);
    },
    replace(route: Route) {
      setStack([...stack.slice(0, -1), route]);
      scrollTo(0, 0);
    },
    back: () => history.back(),
    home: () => history.go(1 - stack.length),
  };
}

function useTheme(theme: Settings['theme']) {
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#14203a' : '#bfe9ff');
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);
}

export function App() {
  const nav = useRoutes();
  const [settings, setSettings] = useState(loadSettings);
  const [stats, setStats] = useState(loadStats);
  const [level, setLevel] = useState<Level>('easy');
  const [shelf, setShelf] = useState<GroupId | 'ulubione'>('dzieciece');
  useTheme(settings.theme);

  const changeSettings = useCallback((next: Settings) => {
    saveSettings(next);
    setSettings(next);
  }, []);
  const changeStats = (next: StatsData) => {
    saveStats(next);
    setStats(next);
  };

  const profile = stats.profiles.find((p) => p.id === stats.activeId) ?? null;
  const profileId = profile?.id ?? GUEST;
  const { route } = nav;

  const play = (set: PlaySet, mode: PlayMode) => {
    audio.unlock();
    nav.push({ name: 'play', set, mode, run: 0 });
  };

  const finishDuelTurn = (duel: Duel, result: SessionResult) => {
    const turn = duel.results.length as 0 | 1;
    const player = duel.players[turn];
    if (player.profileId) changeStats(addAttempt(stats, { profileId: player.profileId, ...duel.sets[turn] }, result));
    audio.cheer();
    const next = { ...duel, results: [...duel.results, result] };
    nav.replace(turn === 0 ? { name: 'duelTurn', duel: next } : { name: 'duelResult', duel: next });
  };

  let screen: ReactNode;
  switch (route.name) {
    case 'home':
      screen = (
        <HomeScreen profile={profile}
          onInstrument={(instrument) => { audio.unlock(); nav.push({ name: 'free', instrument }); }}
          onProfiles={() => nav.push({ name: 'profiles' })} onDuel={() => nav.push({ name: 'duelSetup' })}
          onStats={() => nav.push({ name: 'stats' })} onSettings={() => nav.push({ name: 'settings' })} />
      );
      break;
    case 'free':
      screen = (
        <FreeScreen key={route.instrument} instrument={route.instrument} settings={settings} onBack={nav.back}
          onInstrument={(instrument) => nav.replace({ name: 'free', instrument })}
          onSongs={() => nav.push({ name: 'songs', instrument: route.instrument })} />
      );
      break;
    case 'songs':
      screen = (
        <SongsScreen instrument={route.instrument} level={level} stats={stats} profileId={profileId}
          settings={settings} shelf={shelf} onShelf={setShelf} onSettings={changeSettings}
          onLevel={setLevel} onBack={nav.back} onPlay={play} />
      );
      break;
    case 'play':
      screen = (
        <SongScreen key={`${route.mode}${route.run}`} set={route.set} mode={route.mode} settings={settings} onBack={nav.back}
          onRestart={() => nav.replace({ ...route, run: route.run + 1 })}
          onDone={(result) => {
            // Po podglądzie od razu kolej dziecka.
            if (!result) return nav.replace({ ...route, mode: 'play', run: 0 });
            changeStats(addAttempt(stats, { profileId, ...route.set }, result));
            audio.cheer();
            nav.replace({ name: 'result', set: route.set, result });
          }} />
      );
      break;
    case 'result':
      screen = (
        <ResultScreen set={route.set} result={route.result} settings={settings} onSongs={nav.back}
          onAgain={() => nav.replace({ name: 'play', set: route.set, mode: 'play', run: 0 })} />
      );
      break;
    case 'duelSetup':
      screen = (
        <DuelSetupScreen profiles={stats.profiles} activeId={stats.activeId} onBack={nav.back}
          onStart={(players, sets) => nav.push({ name: 'duelTurn', duel: { players, sets, results: [] } })} />
      );
      break;
    case 'duelTurn': {
      const { duel } = route;
      const turn = duel.results.length as 0 | 1;
      screen = (
        <DuelTurnScreen player={duel.players[turn]} set={duel.sets[turn]} onBack={nav.back}
          onGo={() => { audio.unlock(); nav.replace({ name: 'duelPlay', duel, run: 0 }); }} />
      );
      break;
    }
    case 'duelPlay': {
      const { duel } = route;
      const turn = duel.results.length as 0 | 1;
      screen = (
        <SongScreen key={`${turn}-${route.run}`} set={duel.sets[turn]} mode="play" settings={settings} heading={duel.players[turn].name}
          onBack={nav.back} onRestart={() => nav.replace({ ...route, run: route.run + 1 })}
          onDone={(result) => result && finishDuelTurn(duel, result)} />
      );
      break;
    }
    case 'duelResult': {
      const { duel } = route;
      screen = (
        <DuelResultScreen players={duel.players} sets={duel.sets} results={duel.results as [SessionResult, SessionResult]}
          onAgain={() => nav.replace({ name: 'duelTurn', duel: { ...duel, results: [] } })} onHome={nav.home} />
      );
      break;
    }
    case 'stats':
      screen = (
        <StatsScreen stats={stats} profile={profile} profileId={profileId} onBack={nav.back} onProfiles={() => nav.push({ name: 'profiles' })} />
      );
      break;
    case 'settings':
      screen = <SettingsScreen settings={settings} onChange={changeSettings} onBack={nav.back} />;
      break;
    case 'profiles':
      screen = (
        <ProfilesScreen stats={stats} onBack={nav.back}
          onSelect={(activeId) => { changeStats({ ...stats, activeId }); nav.back(); }}
          onRemove={(id) => changeStats(removeProfile(stats, id))}
          onAdd={(name, animal) => {
            const next = addProfile(stats, name, animal);
            changeStats({ ...next, attempts: next.attempts.map((a) => (a.profileId === GUEST ? { ...a, profileId: next.activeId! } : a)) });
            nav.back();
          }} />
      );
      break;
  }

  return (
    <>
      <svg className="hills" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden>
        <path d="M0 150 Q180 40 380 140 T780 110 T1000 130 V300 H0Z" className="hill-back" />
        <path d="M0 220 Q220 120 480 215 T1000 190 V300 H0Z" className="hill-front" />
      </svg>
      {screen}
    </>
  );
}
