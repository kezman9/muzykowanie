import { describe, expect, it, vi } from 'vitest';
import { INSTRUMENTS, LEVELS, type InstrumentId, type Level } from '../core';
import { DEFAULT_FEEDBACK } from '../rhythm-engine';
import { arrange, songById, SONGS } from '../songs';
import { buildSegments, Player, type PlayMode } from './player';
import { normalizeSettings } from './settings';

function setup(instrument: InstrumentId, level: Level, mode: PlayMode = 'play', songId = 'gwiazdko') {
  const stop = vi.fn();
  const audio = { note: vi.fn(() => ({ stop })), drum: vi.fn(), tick: vi.fn(), silence: vi.fn() };
  const arrangement = arrange(songById(songId)!, instrument, level);
  const player = new Player({ instrument, arrangement, mode, feedback: DEFAULT_FEEDBACK, latencyMs: 0, audio });
  return { player, audio, stop, arrangement };
}

/** Idealne dziecko: gra każdą nutę w swoim czasie, z właściwym progiem. */
function playPerfectly(player: Player, level: Level) {
  for (let frames = 0; !player.finished; frames++) {
    expect(frames).toBeLessThan(60000);
    player.frame(16);
    if (player.finished || player.segment!.auto) continue;
    const release: number[] = [];
    player.notes.forEach((n, i) => {
      if (player.holdOf(i) === 1) release.push(n.key);
    });
    release.forEach(player.release);
    player.notes.forEach((n, i) => {
      if (player.isDone(i) || n.t > player.position) return;
      if (n.fret) player.fretDown(n.fret);
      player.press(n.key);
      if (n.fret && level === 'hard') player.fretUp(n.fret);
    });
  }
}

describe('granie', () => {
  it.each(INSTRUMENTS.flatMap((i) => LEVELS.map((l) => [i.id, l.id] as const)))('%s, %s: da się zagrać na 100%%', (id, level) => {
    const { player } = setup(id, level);
    playPerfectly(player, level);
    const r = player.result();
    expect(r.counts.miss).toBe(0);
    expect(r.accuracy).toBe(100);
  });

  it.each(LEVELS.map((l) => l.id))('%s: dziecko, które słucha podpowiedzi, dostaje komplet', (level) => {
    for (const { id, keys } of INSTRUMENTS) {
      const { player } = setup(id, level);
      const down: number[] = [];
      while (!player.finished) {
        player.frame(16);
        down.splice(0).forEach(player.release);
        // Podświetlony próg, który już trzymamy, trzeba puścić.
        const fret = player.hintFret;
        if (fret && fret === player.fret && level === 'hard') player.fretUp(fret);
        else if (fret) player.fretDown(fret);
        const mask = player.hintMask;
        for (let key = 0; key < keys; key++) {
          if (!(mask & (1 << key))) continue;
          player.press(key);
          if (!INSTRUMENTS.find((i) => i.id === id)!.hold) down.push(key);
        }
      }
      expect(player.result().counts.perfect, id).toBe(player.result().total);
      expect(player.result().extras, id).toBe(0);
    }
  });

  it('każda piosenka się kończy', () => {
    for (const song of SONGS) {
      const { player } = setup('flute', 'hard', 'play', song.id);
      playPerfectly(player, 'hard');
      expect(player.result().counts.miss, song.id).toBe(0);
    }
  });

  it.each(INSTRUMENTS.map((i) => i.id))('%s: da się zagrać piosenki z czarnymi klawiszami', (id) => {
    for (const song of ['kotki', 'pociag', 'wsrod', 'lulajze', 'kanon']) {
      const { player } = setup(id, 'hard', 'play', song);
      playPerfectly(player, 'hard');
      expect(player.result().accuracy, song).toBe(100);
    }
  });

  it('czarny klawisz gra półton wyżej', () => {
    const { player, audio } = setup('piano', 'hard', 'play', 'kotki');
    expect(player.blacks).toBe(true);
    player.press(10);
    expect(audio.note).toHaveBeenCalledWith('piano', 68);
  });

  it('podgląd gra wszystkie nuty bez oceniania', () => {
    const { player, audio, arrangement } = setup('piano', 'medium', 'demo');
    while (!player.finished) player.frame(16);
    expect(audio.note).toHaveBeenCalledTimes(arrangement.notes.length);
    expect(player.result().total).toBe(0);
  });

  it('powtarzanie przeplata frazy i ocenia wszystkie nuty dziecka', () => {
    const { player, arrangement } = setup('piano', 'easy', 'echo');
    expect(player.segments.map((s) => s.auto).slice(0, 4)).toEqual([true, false, true, false]);
    playPerfectly(player, 'easy');
    expect(player.result()).toMatchObject({ total: arrangement.notes.length, accuracy: 100 });
  });

  it('frazy nie gubią nut w żadnej piosence', () => {
    for (const song of SONGS) {
      const arr = arrange(song, 'piano', 'hard');
      const own = buildSegments(arr, 'echo').filter((s) => !s.auto);
      expect(own.reduce((n, s) => n + s.notes.length, 0), song.id).toBe(arr.notes.length);
    }
  });

  it('na łatwym melodia perkusji czeka razem z dzieckiem', () => {
    const { player, audio } = setup('drums', 'easy');
    for (let i = 0; i < 1000; i++) player.frame(16);
    expect(player.position).toBe(0);
    expect(audio.note).not.toHaveBeenCalled();
    player.press(player.notes[0]!.key);
    player.frame(16);
    expect(audio.note).toHaveBeenCalled();
  });

  it('wciśnięcia podczas podglądu nic nie robią', () => {
    const { player, audio } = setup('piano', 'easy', 'demo');
    player.press(3);
    expect(audio.note).not.toHaveBeenCalled();
    expect(player.pressedMask).toBe(0);
  });

  it('dźwięk fletu trwa do puszczenia klapy', () => {
    const { player, stop } = setup('flute', 'medium');
    player.press(0);
    expect(stop).not.toHaveBeenCalled();
    player.release(0);
    expect(stop).toHaveBeenCalledOnce();
  });
});

describe('ustawienia', () => {
  it('mają bezpieczne wartości domyślne', () => {
    expect(normalizeSettings(null)).toMatchObject({ theme: 'system', labels: true, latencyMs: 0, songGroups: false, freeBlacks: false, favorites: [] });
    expect(normalizeSettings({ latencyMs: 9999, theme: 'x' as never })).toMatchObject({ theme: 'system', latencyMs: 300 });
    expect(normalizeSettings({ favorites: ['oda', 'nie-ma-takiej'] }).favorites).toEqual(['oda']);
  });
});
