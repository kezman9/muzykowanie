import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { INSTRUMENTS, LEVELS, type InstrumentId, type Level, type SkinId } from '../core';
import { InstrumentView, VIEW } from '../visualizers';

type Tone = 'plain' | 'primary' | 'sun' | 'sky' | 'pink';
const TONES: Record<Tone, string> = {
  plain: 'bg-card text-ink',
  primary: 'bg-[#6fdc7c] text-[#1f2a1c]',
  sun: 'bg-[#ffd24d] text-[#2b2110]',
  sky: 'bg-[#8fd0ff] text-[#10263a]',
  pink: 'bg-[#ffa3c4] text-[#3a1022]',
};

export function Button({ tone = 'plain', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return (
    <button
      type="button"
      className={`chunky inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-2xl px-4 py-1.5 text-lg font-bold ${TONES[tone]} ${className}`}
      {...props}
    />
  );
}

export function BackButton({ onClick }: { onClick(): void }) {
  return (
    <Button tone="sky" aria-label="Wróć" onClick={onClick} className="shrink-0 px-3">
      <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M20 12H5M11 5l-7 7 7 7" />
      </svg>
    </Button>
  );
}

/** Wyjście do Polany, wspólnej strony z grami. Tylko na ekranie startowym. */
export const PolanaLink = () => (
  <a href="https://kezman9.github.io/" aria-label="Wróć do Polany" title="Wróć do Polany"
    className={`chunky inline-flex size-12 shrink-0 items-center justify-center rounded-2xl ${TONES.sky}`}>
    <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />
    </svg>
  </a>
);

export function Screen({ title, onBack, actions, children }: { title: string; onBack(): void; actions?: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-4 p-4 pb-10">
      <header className="flex flex-wrap items-center gap-3">
        <BackButton onClick={onBack} />
        <h1 className="grow text-2xl font-extrabold text-ink sm:text-3xl">{title}</h1>
        {actions}
      </header>
      {children}
    </main>
  );
}

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <section className={`rounded-3xl border-3 border-line bg-card p-4 text-ink ${className}`}>{children}</section>
);

export function Stars({ count, className = 'size-5' }: { count: number; className?: string }) {
  return (
    <span className="inline-flex" role="img" aria-label={`Gwiazdki: ${count} z 3`}>
      {[1, 2, 3].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.700 21.200l1.500-7L2 9.400l7-.8z" fill={n <= count ? '#ffc929' : 'transparent'} stroke={n <= count ? '#6b4a00' : 'currentColor'} strokeWidth="1.6" strokeLinejoin="round" opacity={n <= count ? 1 : 0.55} />
        </svg>
      ))}
    </span>
  );
}

export function Choice<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: readonly { id: T; name: string }[];
  onChange(value: T): void;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-2xl border-3 border-line bg-card p-1">
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}
          className={`min-h-12 rounded-xl px-4 text-lg font-bold ${o.id === value ? 'bg-[#ffd24d] text-[#2b2110]' : 'text-ink'}`}>
          {o.name}
        </button>
      ))}
    </div>
  );
}

export const LevelChoice = ({ value, onChange }: { value: Level; onChange(level: Level): void }) => (
  <Choice label="Poziom" value={value} options={LEVELS} onChange={onChange} />
);

const noop = () => {};
export function InstrumentThumb({ id, skin = 'classic', className }: { id: InstrumentId; skin?: SkinId; className?: string }) {
  return (
    <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className={`pointer-events-none ${className ?? ''}`} aria-hidden>
      <InstrumentView instrument={id} base={0} blacks={false} skin={skin} pressedMask={0} hintMask={0} fret={0} hintFret={null} labels={false}
        onPress={noop} onRelease={noop} onFretDown={noop} onFretUp={noop} />
    </svg>
  );
}

export function InstrumentTabs({ value, onChange }: { value: InstrumentId; onChange(id: InstrumentId): void }) {
  return (
    <div role="group" aria-label="Instrument" className="flex gap-1.5 overflow-x-auto p-1">
      {INSTRUMENTS.map((i) => (
        <button key={i.id} type="button" aria-label={i.name} aria-pressed={i.id === value} onClick={() => onChange(i.id)}
          className={`chunky flex h-12 w-18 shrink-0 items-center justify-center rounded-2xl ${i.id === value ? 'bg-[#ffd24d]' : 'bg-card'}`}>
          <InstrumentThumb id={i.id} className="w-14" />
        </button>
      ))}
    </div>
  );
}
