import type { Song } from './catalog';

/*
 * Melodie z domeny publicznej przepisane z nut. Źródła i zmiany potrzebne, żeby zmieścić
 * melodię na klawiaturze, są w docs/SONGS.md.
 */

const BEAR_A = 'c0.5 e0.5 e0.5 e0.5 f1 d1';
const CIRCLE_A = 'g2 e1 a1 g2 e2';
const CIRCLE_B = 'f1 f1 e1 d1 g1 g1 g1 g1';
const SCARF = 'e0.5 g0.5 g0.5 g0.5 e0.5 g0.5 g0.5 g0.5 a0.5 g0.5 f0.5 e0.5 f1 d1 d0.5 f0.5 f0.5 f0.5 d0.5 f0.5 f0.5 f0.5 g0.5 f0.5 e0.5 d0.5 e1 c1';
const HUNT_B = 'e0.5 e0.5 d0.5 d0.5 e0.5 e0.5 f1 e0.5 e0.5 d0.5 d0.5 e0.5 e0.5 f1 e0.5 e0.5 d0.5 d0.5 c2';
const KRAKOW_A = 'c0.5 d0.5 f0.5 a0.5 g0.5 e1.5 g0.5 g0.5 f0.5 d0.5';
const KRAKOW_B = 'f0.5 a0.5 C0.5 a0.5 g0.5 e1.5 g0.5 g0.5 f0.5 d0.5';
const KAROLINKA_A = 'f1 f1 c1 a1 f2 c2 f1 f1 e1 d1 c4';
const RAM_B = 'a0.5 f0.5 a1 C0.5 a0.5 f1 e0.5 e0.5 e1 f1 f1';
const LULI_B = 'c0.5 C0.5 C1 C0.5 a1 f0.5 a0.5 C0.5 C1 C0.5 g1 e0.5 e0.5 a0.5 g1 e0.5 d1 f0.5 a0.75 g0.25 f1 d0.5 c1 c0.5';
const BORN_A = 'g1 e1 C1.5 a0.5 a2 g2 e1 e1 f1.5 d0.5 d2 c2';
const BORN_B = 'd1 d1 f1 d1 e1 e1 g1 e1';
const SHEPHERDS_A = 'c0.5 c0.5 c0.5 d0.5 e0.5 d0.5 e0.5 f0.5 g1 a1 g2';
const TODAY_A = 'c1 c0.5 c0.5 c0.5 d0.5 e1 e0.5 d0.5 e0.5 f0.5 g0.5 a0.5 g1 f1 e1 d2';
const TODAY_B = 'g1 g0.5 f0.5 e0.5 d0.5 c1 c0.5 c0.5 c0.5 e0.5';
const TODAY_C = 'g0.5 a0.5 g0.5 f0.5 e0.5 f0.5';
const MANGER_A = 'c0.5 c0.5 c0.5 d0.5 e1 d0.5 c0.5 d0.5 e0.5 f1 e0.5 f0.5 g1 f1 e0.5 d0.5 c2';
const TINY_A = 'C0.5 h0.5 a1 g0.5 a0.5 h1 e2';
const TINY_B = 'd0.5 e0.5 f1 f1 e0.5 f0.5 g1 g1 a0.5 g0.5 f1 e1 d1 c2';
const ANGEL_B = 'g1 g1 f1 f1 e1 e1 d2';
const MINUET_A = 'g1 c0.5 d0.5 e0.5 f0.5 g1 c1 c1 a1 f0.5 g0.5 a0.5 h0.5 C1 c1 c1 f1 g0.5 f0.5 e0.5 d0.5 e1 f0.5 e0.5 d0.5 c0.5';
const LARGO_A = 'e0.75 g0.25 g1 e0.75 d0.25 c1';
const LARGO_B = 'a0.75 C0.25 C1 h0.5 g0.5 a1 a0.5 C0.5 h0.5 g0.5 a2';
const SWANS = 'f0.5 f0.5 f0.5 f1 g0.5 f0.5 e0.5 g0.5 g0.5 g0.5 g1 a0.5 g0.5 f0.5 a0.5 C0.5 h0.5 a2.5 a0.5 C0.5 h0.5';

const KITTENS = 'e1 a1 f2 e1 a1 f2 e1 a1 C1 a1 h1 gis1 e2 g1 C1 a1 a1 g1 C1 a2 g1 C1 E1 C1 D1 h1 g2';
const TRAIN_A = 'c1 f1 a1 g1 f1 e1 f2';
const TRAIN_B = 'c1 f1 a1 C1 b1 a1 g2 c1 e1 g1 b1 a1 g1 f2';
const NIGHT_A = 'f1 g0.5 e0.5 f1 c1 a0.5 a0.5 b0.5 g0.5 a2';
const NIGHT_B = 'f0.5 a0.5 f0.5 a0.5 b0.75 g0.25 e0.5 c0.5';
const NIGHT_C = `${NIGHT_B} ${NIGHT_B} f0.5 f0.5 g0.5 g0.5 f2`;
const LULLAY_B = 'C1 C1 C1 D1 D1.5 C0.5 b1 b1 D1 D1 C2 a1 a1 a1 b1 b1.5 a0.5 g1 C1.5 b0.5 b1 a2';
const CANON = 'E2 D2 C2 h2 a2 g2 a2 h2 C2 h2 a2 g2 f2 e2 f2 a2';

export const EXTRA_SONGS: readonly Song[] = [
  { id: 'niedzwiedz', title: 'Stary niedźwiedź', icon: '🐻', color: '#e0b48a', bpm: 96, beat: 1, bar: 2,
    melody: `${BEAR_A} c2 d0.5 g0.5 g0.5 g0.5 C1 a1 g2 C0.5 h0.5 C0.5 C0.5 C1.5 h0.5 C0.5 C0.5 h0.5 a0.5 g1.5 e0.5 ${BEAR_A} g2 ${BEAR_A} c2` },
  { id: 'kolko', title: 'Kółko graniaste', icon: '🎡', color: '#9fd8ff', bpm: 152, beat: 1, bar: 4,
    melody: `${CIRCLE_A} ${CIRCLE_A} ${CIRCLE_B} ${CIRCLE_B} g1 f1 e1 d1 c4` },
  { id: 'chusteczka', title: 'Mam chusteczkę haftowaną', icon: '🎀', color: '#ffb3d1', bpm: 96, beat: 1, bar: 2,
    melody: `${SCARF} ${SCARF}` },
  { id: 'na-low', title: 'Pojedziemy na łów', icon: '🦌', color: '#b9d98a', bpm: 96, beat: 1, bar: 2,
    melody: `c0.5 d0.5 e0.5 f0.5 g1 e1 g1 e1 e0.5 e0.5 d0.5 d0.5 c2 ${HUNT_B} ${HUNT_B}` },
  { id: 'krakowiaczek', title: 'Krakowiaczek jeden', icon: '🐎', color: '#ff9f8a', bpm: 96, beat: 1, bar: 2,
    melody: `${KRAKOW_A} c0.5 e1.5 ${KRAKOW_A} c1 c1 ${KRAKOW_B} c0.5 e1.5 ${KRAKOW_B} c1 c1` },
  { id: 'karolinka', title: 'Poszła Karolinka', icon: '👗', color: '#f7b2e6', bpm: 152, beat: 1, bar: 4, key: 'F',
    melody: `${KAROLINKA_A} ${KAROLINKA_A} f1 g1 a1 a1 a2 C2 g1 g1 g1 g1 g2 a2 f1 f1 g1 g1 f4` },
  { id: 'baran', title: 'Czarny baran', icon: '🌾', color: '#e8d27a', bpm: 96, beat: 1, bar: 2, key: 'F',
    melody: `f0.5 f0.5 f1 f1 c1 d0.5 d0.5 d1 d1 c1 ${RAM_B} ${RAM_B}` },
  { id: 'bartosz', title: 'Bartoszu, Bartoszu', icon: '🎩', color: '#ffb27a', bpm: 100, beat: 1, bar: 2,
    melody: 'c0.5 e0.5 g1 c0.5 e0.5 g1 a0.5 a1 a0.5 g0.5 g0.5 e0.5 c0.5 a0.5 a1 a0.5 g0.5 g0.5 e0.5 c0.5 d0.5 f0.5 e0.5 d0.5 g1 c1 c0.5 c0.5 d1 c0.5 e1 g0.5 d0.5 f0.5 e0.5 d0.5 g1 c1 c0.5 c0.5 d1 c0.5 c1 c0.5' },
  { id: 'a-luli', title: 'A luli, kołysanka', icon: '🛏️', color: '#b8c4ff', bpm: 76, beat: 1, bar: 2,
    melody: `e0.5 g0.5 g1 g0.5 f1 d0.5 f0.5 a0.5 a1 a0.5 g1 e0.5 e0.5 g0.5 g1 e0.5 d1 f0.5 a0.75 g0.25 f1 d0.5 c1 c0.5 ${LULI_B} ${LULI_B}` },
  { id: 'chrystus-rodzi', title: 'Gdy się Chrystus rodzi', icon: '👼', color: '#cfe6ff', bpm: 104, beat: 1, bar: 4,
    melody: `${BORN_A} ${BORN_A} ${BORN_B} ${BORN_B} g1.5 g0.5 g2 a1.5 a0.5 a2 h1.5 h0.5 h2 a1 g1 a1 f1 e2 d2 c4` },
  { id: 'przybiezeli', title: 'Przybieżeli do Betlejem', icon: '🎁', color: '#ffb0a0', bpm: 92, beat: 1, bar: 2,
    melody: `${SHEPHERDS_A} ${SHEPHERDS_A} C1 g0.5 g0.5 a0.5 g0.5 f0.5 e0.5 f1 f0.5 f0.5 g0.5 f0.5 e0.5 d0.5 e1 f1 g2 e1 d1 c2` },
  { id: 'betlejem', title: 'Dzisiaj w Betlejem', icon: '🌟', color: '#ffe38a', bpm: 96, beat: 1, bar: 3,
    melody: `${TODAY_A} ${TODAY_A} ${TODAY_B} ${TODAY_B} ${TODAY_C} ${TODAY_C} g0.5 g0.5 a1 g1 f1 e1 d1 c3` },
  { id: 'zlobie', title: 'W żłobie leży', icon: '👶', color: '#ffd9b0', bpm: 88, beat: 1, bar: 3,
    melody: `${MANGER_A} ${MANGER_A} g1.5 e0.5 f0.5 g0.5 a0.5 g0.5 f0.5 e0.5 f1 f1.5 d0.5 e0.5 f0.5 g0.5 f0.5 e0.5 d0.5 e1 e0.5 f0.5 g1 f1 e0.5 d0.5 c2` },
  { id: 'aniol', title: 'Anioł pasterzom mówił', icon: '🕊️', color: '#d8e8f5', bpm: 100, beat: 1, bar: 4,
    melody: `c1 c1 d1 d1 e1 d1 c2 g1 g1 a1 a1 g1 f1 g2 g1 g1 a2 ${ANGEL_B} ${ANGEL_B} g2 e1 f1 e1 d1 c2` },
  { id: 'malusienki', title: 'Jezus malusieńki', icon: '🧸', color: '#e6c3a5', bpm: 84, beat: 1, bar: 3,
    melody: `${TINY_A} ${TINY_A} ${TINY_B} ${TINY_B}` },
  { id: 'brahms', title: 'Kołysanka Brahmsa', icon: '😴', color: '#a9b8f5', bpm: 88, beat: 1, bar: 3, pickup: 1,
    melody: 'e0.5 e0.5 g1.5 e0.5 e1 g2 e0.5 g0.5 C1 h1.5 a0.5 a1 g1 d0.5 e0.5 f1 d1 d0.5 e0.5 f2 d0.5 f0.5 h0.5 a0.5 g1 h1 C2 c0.5 c0.5 C2 a0.5 f0.5 g2 e0.5 c0.5 f1 g1 a1 g2 c0.5 c0.5 C2 a0.5 f0.5 g2 e0.5 c0.5 f1 e1 d1 c3' },
  { id: 'menuet', title: 'Menuet', icon: '🎹', color: '#f0c8f0', bpm: 108, beat: 1, bar: 3,
    melody: `${MINUET_A} d1 c0.5 d0.5 e0.5 c0.5 d3 ${MINUET_A} d1 e0.5 d0.5 c0.5 d0.5 c3` },
  { id: 'largo', title: 'Z Nowego Świata', icon: '🌅', color: '#ffc08f', bpm: 72, beat: 1, bar: 4,
    melody: `${LARGO_A} d0.75 e0.25 g0.75 e0.25 d2 ${LARGO_A} d0.5 e0.5 d0.75 c0.25 c2 ${LARGO_B} ${LARGO_B} ${LARGO_A} d0.75 e0.25 g0.75 e0.25 d2 ${LARGO_A} d0.5 e0.5 d0.75 c0.25 c2` },
  { id: 'labedzie', title: 'Taniec małych łabędzi', icon: '🦢', color: '#a8dcf0', bpm: 102, beat: 1, bar: 4, key: 'F',
    melody: `-0.5 ${SWANS} a2.5 ${SWANS} a2` },
  { id: 'kotki', title: 'Aaa, kotki dwa', icon: '🐈', color: '#c5b6f0', bpm: 100, beat: 1, bar: 4, base: 2, key: 'F',
    melody: `${KITTENS} ${KITTENS}` },
  { id: 'pociag', title: 'Jedzie pociąg z daleka', icon: '🚂', color: '#ff9c8f', bpm: 116, beat: 1, bar: 4, key: 'F',
    melody: `${TRAIN_A} ${TRAIN_A} ${TRAIN_B} ${TRAIN_B}` },
  { id: 'wsrod', title: 'Wśród nocnej ciszy', icon: '🌌', color: '#8f9be8', bpm: 84, beat: 1, bar: 2, key: 'F',
    melody: `${NIGHT_A} ${NIGHT_A} ${NIGHT_C} ${NIGHT_C}` },
  { id: 'lulajze', title: 'Lulajże, Jezuniu', icon: '💤', color: '#bcd0ff', bpm: 88, beat: 1, bar: 3, base: 1, key: 'F',
    melody: `a1 a1 a1 b1 b1.5 a0.5 g1 g1 g1 b1 a2 f1 f1 f1 g1 g1.5 f0.5 e1 d1 e1 g1 f2 ${LULLAY_B} ${LULLAY_B}` },
  { id: 'kanon', title: 'Kanon Pachelbela', icon: '🎻', color: '#e9c39b', bpm: 88, beat: 1, bar: 4, base: 2,
    melody: `${CANON} ${CANON} C4` },
];
