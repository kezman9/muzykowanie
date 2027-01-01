import type { ReactNode } from 'react';
import type { AnimalId, SkinId } from '../core';

/** Miejsce na czapkę (środek jej dolnej krawędzi i szerokość) oraz oczy. */
const FIT: Record<AnimalId, { x: number; y: number; w: number; eyes: [number, number, number] }> = {
  owl: { x: 50, y: 27, w: 38, eyes: [15, 45, 16] },
  hedgehog: { x: 50, y: 33, w: 44, eyes: [13, 56, 11] },
  fox: { x: 50, y: 30, w: 36, eyes: [15, 48, 12] },
  bear: { x: 50, y: 27, w: 42, eyes: [15, 48, 12] },
  frog: { x: 50, y: 33, w: 28, eyes: [22, 28, 15] },
  rabbit: { x: 50, y: 42, w: 36, eyes: [14, 58, 12] },
};

/** Strój zwierzątka do wybranego wyglądu instrumentu. */
export function outfit(animal: AnimalId, skin: SkinId): ReactNode {
  const { x, y, w, eyes: [dx, ey, er] } = FIT[animal];
  const hat = (children: ReactNode) => <g transform={`translate(${x} ${y}) scale(${w / 40})`}>{children}</g>;
  switch (skin) {
    case 'classic':
      return null;
    case 'winter':
      return (
        <>
          {hat(
            <>
              <path d="M-19 -4Q-18 -25 0 -25Q18 -25 19 -4Z" fill="#d8434e" />
              <path d="M-9 -22V-6M0 -24V-6M9 -22V-6" stroke="#fff" strokeWidth="2.5" />
              <rect x="-22" y="-7" width="44" height="9" rx="4.5" fill="#fff" />
              <circle cy="-27" r="6" fill="#fff" />
            </>,
          )}
          <path d="M20 84Q50 98 80 84L82 92Q50 106 18 92Z" fill="#d8434e" />
          <path d="M64 92L72 91L74 104L64 105Z" fill="#d8434e" />
        </>
      );
    case 'ocean':
      return (
        <>
          <path d={`M${50 + dx + er} ${ey}H95V8`} fill="none" stroke="#ff7a45" strokeWidth="6" />
          {[-1, 1].map((side) => (
            <circle key={side} cx={50 + side * dx} cy={ey} r={er + 1} fill="#9fe6ff" fillOpacity="0.4" stroke="#14607a" strokeWidth="4.5" />
          ))}
          {dx > er + 2 && <path d={`M${50 - dx + er + 1} ${ey}H${50 + dx - er - 1}`} stroke="#14607a" strokeWidth="5" />}
        </>
      );
    case 'candy':
      return hat(
        <>
          <path d="M0 -10L-21 -22Q-25 -10 -21 2ZM0 -10L21 -22Q25 -10 21 2Z" fill="#ff5f9e" />
          <circle cx="-14" cy="-10" r="2.5" fill="#fff" stroke="none" />
          <circle cx="14" cy="-10" r="2.5" fill="#fff" stroke="none" />
          <circle cy="-10" r="6" fill="#7fe3c4" />
        </>,
      );
    case 'space':
      return (
        <>
          <path d="M50 2V-8" />
          <circle cx="50" cy="-9" r="4.5" fill="#ff7fd0" />
          <circle cx="50" cy="50" r="49" fill="#bfeaff" fillOpacity="0.12" stroke="#eef2ff" strokeWidth="6" />
          <circle cx="50" cy="50" r="52" fill="none" strokeWidth="2.5" />
          <path d="M18 38Q22 20 38 12" fill="none" stroke="#fff" strokeWidth="5" />
        </>
      );
    case 'gold':
      return hat(
        <>
          <path d="M-20 2L-23 -20L-10 -10L0 -26L10 -10L23 -20L20 2Z" fill="#ffd93b" />
          <circle cy="-6" r="3.5" fill="#d6343f" strokeWidth="2" />
          <circle cx="-11" cy="-4" r="2.5" fill="#3f9bff" strokeWidth="2" />
          <circle cx="11" cy="-4" r="2.5" fill="#3f9bff" strokeWidth="2" />
        </>,
      );
  }
}
