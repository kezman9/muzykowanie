import type { Base } from '../core';
import { EXTRA_SONGS } from './catalog-extra';

export interface Song {
  id: string;
  title: string;
  icon: string;
  color: string;
  /** Uderzenia na minutę w pełnym tempie. */
  bpm: number;
  /** Ile jednostek zapisu ma jedno uderzenie. */
  beat: number;
  /** Ile jednostek ma takt. */
  bar: number;
  /** Długość przedtaktu w jednostkach. */
  pickup?: number;
  /** Tonacja inna niż C-dur, tylko dla doboru dwudźwięków. */
  key?: 'F' | 'G';
  /** Od którego białego klawisza zaczyna się klawiatura: 0 (C), 1 (D) albo 2 (E). */
  base?: Base;
  melody: string;
}

const TWINKLE_A = 'c1 c1 g1 g1 a1 a1 g2 f1 f1 e1 e1 d1 d1 c2';
const SPIDER_A = 'c2 c1 c2 d1 e3 e3 e2 d1 c2 d1 e3';
const MACDONALD_A = 'g1 g1 g1 d1 e1 e1 d2 h1 h1 a1 a1';
const JINGLE_A = 'e1 e1 e2 e1 e1 e2 e1 g1 c1.5 d0.5 e4 f1 f1 f1.5 f0.5 f1 e1 e1 e0.5 e0.5';
const ODE_A = 'e1 e1 f1 g1 g1 f1 e1 d1 c1 c1 d1 e1';
const HANS_A = 'g1 e1 e2 f1 d1 d2';
const SHEEP_A = 'c1 c1 g1 g1 a0.5 h0.5 C0.5 a0.5 g2 f1 f1 e1 e1 d1 d1 c2';
const BUNS = 'e1 d1 c2 e1 d1 c2 c0.5 c0.5 c0.5 c0.5 d0.5 d0.5 d0.5 d0.5 e1 d1 c2';
const MOON = 'c1 c1 c1 d1 e2 d2 c1 e1 d1 d1 c4';
const CAT = 'g1 e1 e1 f1 d1 d1 c0.5 e0.5 g2 g1 e1 e1 f1 d1 d1 c0.5 e0.5 c2';

/** Melodie ludowe i klasyczne z domeny publicznej, zapisane nazwami dźwięków. */
export const SONGS: readonly Song[] = [
  { id: 'gama', title: 'Gama po schodkach', icon: '🪜', color: '#7cc9ff', bpm: 92, beat: 1, bar: 4,
    melody: 'c1 d1 e1 f1 g1 a1 h1 C1 C1 h1 a1 g1 f1 e1 d1 c1 c1 e1 g1 e1 c4' },
  { id: 'buleczki', title: 'Gorące bułeczki', icon: '🥐', color: '#ffc97a', bpm: 92, beat: 1, bar: 4,
    melody: `${BUNS} ${BUNS}` },
  { id: 'gwiazdko', title: 'Gwiazdko, gwiazdko', icon: '⭐', color: '#a99bff', bpm: 100, beat: 1, bar: 4,
    melody: `${TWINKLE_A} g1 g1 f1 f1 e1 e1 d2 g1 g1 f1 f1 e1 e1 d2 ${TWINKLE_A}` },
  { id: 'kotek', title: 'Wlazł kotek na płotek', icon: '🐱', color: '#ffb38a', bpm: 112, beat: 1, bar: 3,
    melody: `${CAT} ${CAT}` },
  { id: 'panie-janie', title: 'Panie Janie', icon: '🔔', color: '#ffe07a', bpm: 108, beat: 1, bar: 4,
    melody: 'c1 d1 e1 c1 c1 d1 e1 c1 e1 f1 g2 e1 f1 g2 g0.5 a0.5 g0.5 f0.5 e1 c1 g0.5 a0.5 g0.5 f0.5 e1 c1 c1 g1 c2 c1 g1 c2' },
  { id: 'mary', title: 'Mary miała owieczkę', icon: '🐑', color: '#a8e88a', bpm: 108, beat: 1, bar: 4,
    melody: 'e1 d1 c1 d1 e1 e1 e2 d1 d1 d2 e1 g1 g2 e1 d1 c1 d1 e1 e1 e1 e1 d1 d1 e1 d1 c4' },
  { id: 'sto-lat', title: 'Sto lat', icon: '🎂', color: '#ff9fc6', bpm: 116, beat: 1, bar: 4,
    melody: 'g1 e1 g1 e1 g1 a0.5 g0.5 f0.5 e0.5 f1 f1 d1 f1 d1 f1 g0.5 f0.5 e0.5 d0.5 e1 g0.5 g0.5 e1 g0.5 g0.5 e1 g1 C0.5 h0.5 a0.5 g0.5 a1 h2 h1 h1 C4' },
  { id: 'pajak', title: 'Mały pająk', icon: '🕷️', color: '#d3b0ff', bpm: 84, beat: 3, bar: 6, pickup: 1,
    melody: `c1 ${SPIDER_A} c3 e3 e2 f1 g3 g3 g2 f1 e2 f1 g3 e3 c3 c2 d1 e3 e3 e2 d1 c2 d1 e3 c2 c1 ${SPIDER_A} c3` },
  { id: 'farma', title: 'Stary farmer', icon: '🚜', color: '#ffd36b', bpm: 112, beat: 1, bar: 4, key: 'G',
    melody: `${MACDONALD_A} g3 d1 ${MACDONALD_A} g3 d0.5 d0.5 g1 g1 g1 d0.5 d0.5 g1 g1 g2 g0.5 g0.5 g1 g0.5 g0.5 g1 g0.5 g0.5 g0.5 g0.5 g1 g1 ${MACDONALD_A} g4` },
  { id: 'lodka', title: 'Płyń, łódeczko', icon: '🚣', color: '#7fe0e6', bpm: 84, beat: 3, bar: 6,
    melody: 'c3 c3 c2 d1 e3 e2 d1 e2 f1 g6 C1 C1 C1 g1 g1 g1 e1 e1 e1 c1 c1 c1 g2 f1 e2 d1 c6' },
  { id: 'dzwoneczki', title: 'Dzwonią dzwonki sań', icon: '🛷', color: '#ff9a9a', bpm: 126, beat: 1, bar: 4,
    melody: `${JINGLE_A} e1 d1 d1 e1 d2 g2 ${JINGLE_A} g1 g1 f1 d1 c4` },
  { id: 'oda', title: 'Oda do radości', icon: '😊', color: '#ffe48f', bpm: 112, beat: 1, bar: 4,
    melody: `${ODE_A} e1.5 d0.5 d2 ${ODE_A} d1.5 c0.5 c2 d1 d1 e1 c1 d1 e0.5 f0.5 e1 c1 d1 e0.5 f0.5 e1 d1 c1 d1 g2 ${ODE_A} d1.5 c0.5 c2` },
  { id: 'most', title: 'Londyński most', icon: '🌉', color: '#9cc6ff', bpm: 116, beat: 1, bar: 4,
    melody: 'g1.5 a0.5 g1 f1 e1 f1 g2 d1 e1 f2 e1 f1 g2 g1.5 a0.5 g1 f1 e1 f1 g2 d2 g2 e1 c3' },
  { id: 'ksiezyc', title: 'W blasku księżyca', icon: '🌙', color: '#8fa2ff', bpm: 104, beat: 1, bar: 4,
    melody: `${MOON} ${MOON}` },
  { id: 'jas', title: 'Mały Jaś', icon: '🎒', color: '#94e0b0', bpm: 116, beat: 1, bar: 4,
    melody: `${HANS_A} c1 d1 e1 f1 g1 g1 g2 ${HANS_A} c1 e1 g1 g1 c4 d1 d1 d1 d1 d1 e1 f2 e1 e1 e1 e1 e1 f1 g2 ${HANS_A} c1 e1 g1 g1 c4` },
  { id: 'swieci', title: 'Gdy wszyscy święci', icon: '🎺', color: '#ffc36b', bpm: 132, beat: 1, bar: 4, pickup: 3,
    melody: 'c1 e1 f1 g4 -1 c1 e1 f1 g4 -1 c1 e1 f1 g2 e2 c2 e2 d4 -1 e1 e1 d1 c3 c1 e2 g1 g1 f4 -2 e1 f1 g2 e2 c2 d2 c4' },
  { id: 'kukulka', title: 'Kukułka', icon: '🐦', color: '#b7e07a', bpm: 116, beat: 1, bar: 3,
    melody: 'g2 e1 g2 e1 g0.5 f0.5 e1 d1 c2 -1 d1 d1 e1 f2 d1 e1 e1 f1 g2 e1 g2 e1 g2 e1 g0.5 f0.5 e1 d1 c2 -1' },
  { id: 'owieczka', title: 'Czarna owieczka', icon: '🐏', color: '#c9b8ff', bpm: 104, beat: 1, bar: 4,
    melody: `${SHEEP_A} g1 g0.5 g0.5 f1 f1 e1 e0.5 e0.5 d2 g1 g0.5 g0.5 f1 f1 e1 e0.5 e0.5 d2 ${SHEEP_A}` },
  { id: 'skoczek', title: 'Żabie skoki', icon: '🐸', color: '#8fe08f', bpm: 108, beat: 1, bar: 4,
    melody: 'c1 e1 d1 f1 e1 g1 f1 a1 g1 h1 a1 C1 h2 C2 C1 a1 h1 g1 a1 f1 g1 e1 f1 d1 e1 c1 d2 c2' },
  ...EXTRA_SONGS,
];

export const songById = (id: string): Song | undefined => SONGS.find((s) => s.id === id);
