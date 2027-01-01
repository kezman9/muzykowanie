import type { ReactNode } from 'react';
import type { AnimalId, SkinId } from '../core';
import { outfit } from './Outfit';

const INK = '#3b2a20';

export const ANIMAL_NAMES: Record<AnimalId, string> = {
  owl: 'Sowa', hedgehog: 'Jeż', fox: 'Lis', bear: 'Miś', frog: 'Żaba', rabbit: 'Królik',
};

const eye = (x: number, y: number, r = 5.5) => (
  <>
    <circle cx={x} cy={y} r={r} fill={INK} />
    <circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.36} fill="#fff" />
  </>
);
const cheeks = (y: number, dx = 24) => (
  <g fill="#ff8f8f" opacity="0.6">
    <circle cx={50 - dx} cy={y} r="5" />
    <circle cx={50 + dx} cy={y} r="5" />
  </g>
);
const smile = (y: number, w = 9) => (
  <path d={`M${50 - w} ${y} Q50 ${y + w * 1.7} ${50 + w} ${y} Z`} fill="#b8324a" stroke={INK} strokeWidth="2" />
);

const SPIKES = Array.from({ length: 34 }, (_, i) => {
  const a = Math.PI * 0.86 + (i / 33) * Math.PI * 1.28;
  const r = i % 2 ? 34 : 47;
  return `${50 + Math.cos(a) * r},${53 + Math.sin(a) * r}`;
}).join(' ');

const FACES: Record<AnimalId, ReactNode> = {
  owl: (
    <>
      <path d="M18 14 L34 24 Q50 16 66 24 L82 14 Q90 40 86 62 Q80 94 50 94 Q20 94 14 62 Q10 40 18 14Z" fill="#a9713f" />
      <path d="M30 70 Q50 58 70 70 Q68 90 50 90 Q32 90 30 70Z" fill="#f2d3a4" stroke="none" />
      <circle cx="35" cy="45" r="16" fill="#fff4dc" />
      <circle cx="65" cy="45" r="16" fill="#fff4dc" />
      {eye(36, 45, 8)}
      {eye(64, 45, 8)}
      <path d="M44 55 L56 55 L50 67Z" fill="#ffae2b" />
    </>
  ),
  hedgehog: (
    <>
      <polygon points={SPIKES} fill="#7d5a45" strokeLinejoin="round" />
      <ellipse cx="50" cy="61" rx="32" ry="28" fill="#f3d2a8" />
      {eye(38, 56)}
      {eye(62, 56)}
      {cheeks(67, 22)}
      <ellipse cx="50" cy="65" rx="6" ry="5" fill={INK} />
      {smile(73, 7)}
    </>
  ),
  fox: (
    <>
      <path d="M14 10 L38 26 Q50 22 62 26 L86 10 Q92 38 84 56 L50 92 L16 56 Q8 38 14 10Z" fill="#ff8a34" />
      <path d="M14 52 Q32 48 50 70 Q68 48 86 52 L50 92Z" fill="#fff5e6" />
      <path d="M20 20 L32 29 L21 36Z M80 20 L68 29 L79 36Z" fill="#6b3b22" stroke="none" />
      {eye(35, 48)}
      {eye(65, 48)}
      <ellipse cx="50" cy="72" rx="7" ry="5.5" fill={INK} />
      <path d="M43 80 Q50 87 57 80" fill="none" strokeWidth="2.5" />
    </>
  ),
  bear: (
    <>
      <circle cx="22" cy="24" r="14" fill="#9a623a" />
      <circle cx="78" cy="24" r="14" fill="#9a623a" />
      <circle cx="22" cy="24" r="6.5" fill="#e2ac7c" stroke="none" />
      <circle cx="78" cy="24" r="6.5" fill="#e2ac7c" stroke="none" />
      <circle cx="50" cy="54" r="39" fill="#9a623a" />
      <ellipse cx="50" cy="69" rx="20" ry="17" fill="#f1cfa3" />
      {eye(35, 48)}
      {eye(65, 48)}
      {cheeks(62, 30)}
      <ellipse cx="50" cy="61" rx="8" ry="6" fill={INK} />
      {smile(71, 8)}
    </>
  ),
  frog: (
    <>
      <circle cx="28" cy="28" r="17" fill="#5cc24a" />
      <circle cx="72" cy="28" r="17" fill="#5cc24a" />
      <ellipse cx="50" cy="60" rx="43" ry="33" fill="#5cc24a" />
      <circle cx="28" cy="27" r="11" fill="#fff" />
      <circle cx="72" cy="27" r="11" fill="#fff" />
      {eye(30, 28, 6)}
      {eye(70, 28, 6)}
      {cheeks(60, 31)}
      <path d="M24 64 Q50 92 76 64Z" fill="#b8324a" />
      <path d="M38 78 Q50 70 62 78 Q50 84 38 78Z" fill="#ff8f8f" stroke="none" />
    </>
  ),
  rabbit: (
    <>
      <ellipse cx="34" cy="24" rx="10.5" ry="23" fill="#e9e3ee" transform="rotate(-9 34 24)" />
      <ellipse cx="66" cy="24" rx="10.5" ry="23" fill="#e9e3ee" transform="rotate(9 66 24)" />
      <ellipse cx="34" cy="25" rx="4.5" ry="15" fill="#ffb3c4" stroke="none" transform="rotate(-9 34 25)" />
      <ellipse cx="66" cy="25" rx="4.5" ry="15" fill="#ffb3c4" stroke="none" transform="rotate(9 66 25)" />
      <ellipse cx="50" cy="64" rx="35" ry="31" fill="#e9e3ee" />
      {eye(36, 58)}
      {eye(64, 58)}
      {cheeks(69, 24)}
      <path d="M44 66 L56 66 L50 73Z" fill="#ff7d9b" />
      <rect x="44" y="79" width="12" height="9" rx="2" fill="#fff" />
      <path d="M38 76 Q44 82 50 74 Q56 82 62 76" fill="none" strokeWidth="2.5" />
    </>
  ),
};

export function Animal({ id, skin = 'classic', className = '', label }: { id: AnimalId; skin?: SkinId; className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`overflow-visible ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label}>
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        {FACES[id]}
        {outfit(id, skin)}
      </g>
    </svg>
  );
}
