import type { ReactNode } from 'react';
import type { InstrumentId, SkinId } from '../core';
import type { Point } from './geometry';

const INK = '#3b2a20';

/** Kolory obudowy. Kolory dźwięków nie zależą od wyglądu, żeby nie mylić dzieci. */
export interface Palette {
  body: string;
  light: string;
  /** Wnętrza, gryf i okucia. */
  dark: string;
  /** Otwory i najciemniejsze miejsca. */
  deep: string;
  /** Ustnik fletu i ozdobne pierścienie. */
  accent: string;
  ring: string;
  /** Naciąg bębnów. */
  head: string;
}

const CLASSIC: Record<InstrumentId, Palette> = {
  piano: { body: '#8b4a2f', light: '#a9623f', dark: '#5d2e1e', deep: '#5d2e1e', accent: '#ffcf70', ring: '#ff8a5c', head: '#fffaf0' },
  xylophone: { body: '#c98549', light: '#e0a368', dark: '#8b5630', deep: '#5d2e1e', accent: '#ffcf70', ring: '#ff8a5c', head: '#fffaf0' },
  guitar: { body: '#ef9a45', light: '#ffbb66', dark: '#7a4526', deep: '#5d2e1e', accent: '#ffcf70', ring: '#c46a2a', head: '#fffaf0' },
  drums: { body: '#8b4a2f', light: '#ffbb66', dark: INK, deep: '#5d2e1e', accent: '#ffcf70', ring: '#ff8a5c', head: '#fffaf0' },
  sax: { body: '#f5b52e', light: '#ffd766', dark: '#7a4526', deep: '#9b5a12', accent: '#ffcf70', ring: '#ff8a5c', head: '#fffaf0' },
  flute: { body: '#7bc6a4', light: '#b9ead4', dark: '#7a4526', deep: '#5d2e1e', accent: '#ffcf70', ring: '#ff8a5c', head: '#fffaf0' },
};

const THEMES: Record<Exclude<SkinId, 'classic'>, Palette> = {
  winter: { body: '#8fc7ee', light: '#e3f4ff', dark: '#3f6f9e', deep: '#274c73', accent: '#ffffff', ring: '#d8434e', head: '#eef8ff' },
  ocean: { body: '#1f9fae', light: '#7fe0d8', dark: '#14607a', deep: '#0e4358', accent: '#ff9e7a', ring: '#ffd27a', head: '#dcf8f5' },
  candy: { body: '#ff9ccb', light: '#ffe0ef', dark: '#c2467f', deep: '#8a2c5a', accent: '#a8ecd6', ring: '#fff3a6', head: '#fff0f7' },
  space: { body: '#4b3a8f', light: '#8b78dd', dark: '#2a2160', deep: '#16103a', accent: '#62e0f0', ring: '#ff7fd0', head: '#e9e4ff' },
  gold: { body: '#f2b91c', light: '#fff0a3', dark: '#a8690a', deep: '#6b3f05', accent: '#fff7cf', ring: '#d6343f', head: '#fff8df' },
};

export const paletteOf = (instrument: InstrumentId, skin: SkinId): Palette =>
  skin === 'classic' ? CLASSIC[instrument] : THEMES[skin];

const flake = (
  <g stroke="#fff" strokeWidth="7" strokeLinecap="round">
    {[0, 60, 120].map((a) => (
      <path key={a} d="M0 -40V40M-11 -33L0 -22L11 -33M-11 33L0 22L11 33" fill="none" transform={`rotate(${a})`} />
    ))}
  </g>
);
const star = (fill: string) => (
  <path d="M0 -42L12 -14L42 -11L19 9L26 40L0 23L-26 40L-19 9L-42 -11L-12 -14Z" fill={fill} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
);

/** Ozdoba motywu, narysowana wokół punktu (0, 0) w kwadracie 100 na 100. */
const ORNAMENTS: Record<Exclude<SkinId, 'classic'>, ReactNode> = {
  winter: (
    <>
      <circle r="47" fill="#4f9bd8" stroke={INK} strokeWidth="5" />
      {flake}
    </>
  ),
  ocean: (
    <g stroke={INK} strokeWidth="5" strokeLinejoin="round">
      <path d="M22 0L48 -24V24Z" fill="#ff7a45" />
      <ellipse cx="-6" rx="38" ry="27" fill="#ffa24d" />
      <path d="M4 -24Q16 0 4 24" fill="none" stroke="#fff" strokeWidth="8" />
      <circle cx="-24" cy="-6" r="6" fill={INK} stroke="none" />
    </g>
  ),
  candy: (
    <g stroke={INK} strokeWidth="5" strokeLinejoin="round">
      <path d="M-20 0L-48 -22V22ZM20 0L48 -22V22Z" fill="#7fe3c4" />
      <circle r="28" fill="#ff5f9e" />
      <path d="M-14 -19Q6 0 -14 19M8 -25Q26 0 8 25" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    </g>
  ),
  space: (
    <g stroke={INK} strokeWidth="5">
      <circle r="27" fill="#ff9ad5" />
      <path d="M-20 -12Q0 -2 22 -14" fill="none" stroke="#ffd0ec" strokeWidth="7" strokeLinecap="round" />
      <ellipse rx="47" ry="13" fill="none" stroke="#ffe27a" strokeWidth="8" transform="rotate(-18)" />
    </g>
  ),
  gold: star('#ffd93b'),
};

export function Ornament({ skin, at, size }: { skin: SkinId; at: Point; size: number }) {
  if (skin === 'classic') return null;
  return <g transform={`translate(${at.x} ${at.y}) scale(${size / 100})`}>{ORNAMENTS[skin]}</g>;
}

/** Miejsca na ozdoby, z dala od klawiszy, liter i toru nut. */
export const ORNAMENT_SPOTS: Record<InstrumentId, readonly (Point & { size: number })[]> = {
  piano: [{ x: 20, y: 246, size: 46 }, { x: 980, y: 246, size: 46 }, { x: 20, y: 464, size: 46 }, { x: 980, y: 464, size: 46 }],
  xylophone: [{ x: 22, y: 208, size: 46 }, { x: 980, y: 270, size: 46 }, { x: 980, y: 404, size: 46 }, { x: 24, y: 466, size: 46 }],
  guitar: [{ x: 235, y: 75, size: 62 }, { x: 250, y: 402, size: 62 }, { x: 590, y: 100, size: 54 }, { x: 596, y: 322, size: 54 }, { x: 430, y: 210, size: 96 }],
  drums: [],
  sax: [{ x: 48, y: 330, size: 62 }, { x: 88, y: 190, size: 50 }],
  flute: [{ x: 290, y: 232, size: 50 }, { x: 490, y: 232, size: 50 }, { x: 690, y: 232, size: 50 }, { x: 890, y: 232, size: 50 }, { x: 190, y: 346, size: 50 }, { x: 390, y: 346, size: 50 }, { x: 590, y: 346, size: 50 }, { x: 790, y: 346, size: 50 }],
};

/** Deseń nakładany na obudowę. */
export function SkinPattern({ id, skin }: { id: string; skin: SkinId }) {
  const marks: Record<SkinId, ReactNode> = {
    classic: null,
    winter: <g fill="#fff" opacity="0.75"><circle cx="12" cy="14" r="5" /><circle cx="42" cy="34" r="6.5" /><circle cx="18" cy="48" r="3.5" /></g>,
    ocean: <path d="M0 18Q15 4 30 18T60 18M0 48Q15 34 30 48T60 48" fill="none" stroke="#fff" strokeWidth="5" opacity="0.35" />,
    candy: <path d="M-10 20L20 -10M-10 50L50 -10M10 70L70 10M40 70L70 40" stroke="#fff" strokeWidth="11" opacity="0.5" />,
    space: <g fill="#fff"><path d="M14 6L17 13L24 16L17 19L14 26L11 19L4 16L11 13Z" /><circle cx="44" cy="40" r="3.5" /><circle cx="48" cy="10" r="2.5" /><circle cx="20" cy="50" r="2.5" /></g>,
    gold: <path d="M30 0L60 30L30 60L0 30Z" fill="none" stroke="#fff6c4" strokeWidth="4" opacity="0.75" />,
  };
  return (
    <pattern id={id} width="60" height="60" patternUnits="userSpaceOnUse">{marks[skin]}</pattern>
  );
}
