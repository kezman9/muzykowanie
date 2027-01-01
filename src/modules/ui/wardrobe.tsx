import { useRef } from 'react';
import { instrumentInfo, type InstrumentId, type SkinId } from '../core';
import { isUnlocked, nextSkin, SKINS, songCount, unlockedCount, type SkinInfo } from '../skins';
import { PERFECT_ACCURACY } from '../stats';
import { Animal } from '../visualizers';
import { Button, InstrumentThumb } from './components';

const SKIN_TOTAL = SKINS.length - 1;

/** Przycisk z wieszakiem i szafa z wyglądami jednego instrumentu. */
export function Wardrobe({ instrument, skin, perfect, onSkin }: {
  instrument: InstrumentId;
  skin: SkinId;
  /** Liczba różnych piosenek zagranych idealnie na tym instrumencie. */
  perfect: number;
  onSkin(skin: SkinId): void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { name, animal } = instrumentInfo(instrument);
  const next = nextSkin(perfect);
  return (
    <>
      <Button tone="pink" aria-label={`Szafa, zdobyte wyglądy: ${unlockedCount(perfect)} z ${SKIN_TOTAL}`} onClick={() => dialog.current?.showModal()} className="shrink-0 px-3">
        <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9.500 6.500a2.500 2.500 0 1 1 3.700 2.200c-.8.400-1.200 1-1.200 1.800v.5L21.500 17c1 .7.500 2-.7 2H3.200c-1.200 0-1.700-1.300-.7-2L12 11" />
        </svg>
        <span aria-hidden>{unlockedCount(perfect)}/{SKIN_TOTAL}</span>
      </Button>
      <dialog ref={dialog} aria-label={`Szafa: ${name}`} onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto max-h-[94dvh] w-[min(56rem,96vw)] overflow-auto rounded-3xl border-4 border-line bg-card p-0 text-ink backdrop:bg-[#10263ab0]">
        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center gap-3">
            <h2 className="grow text-2xl font-extrabold">Szafa: {name}</h2>
            <Button onClick={() => dialog.current?.close()}>Zamknij</Button>
          </div>
          <p className="font-semibold">
            {next
              ? `Zagraj piosenkę na co najmniej ${PERFECT_ACCURACY}%. Do następnego wyglądu brakuje: ${songCount(next.songs - perfect)}.`
              : 'Masz już wszystkie wyglądy. Brawo!'}
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {SKINS.map((s) => {
              const open = isUnlocked(s, perfect);
              return (
                <li key={s.id}>
                  <button type="button" disabled={!open} aria-pressed={s.id === skin} onClick={() => onSkin(s.id)}
                    className={`chunky relative flex w-full flex-col items-center rounded-2xl p-2 ${s.id === skin ? 'bg-[#ffd24d] text-[#2b2110]' : 'bg-field text-ink'}`}>
                    <span className={`flex w-full items-center gap-2 ${open ? '' : 'opacity-35 grayscale'}`}>
                      <InstrumentThumb id={instrument} skin={s.id} className="min-w-0 grow" />
                      <Animal id={animal} skin={s.id} className="size-14 shrink-0" />
                    </span>
                    <span className="text-lg font-extrabold">{s.name}</span>
                    <span className="text-base font-semibold">{s.id === skin ? 'Założony' : open ? 'Załóż' : `Jeszcze ${songCount(s.songs - perfect)}`}</span>
                    {!open && <span className="absolute left-2 top-1 text-3xl" aria-hidden>🔒</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </dialog>
    </>
  );
}

/** Nagroda na ekranie wyniku albo informacja, ile jeszcze brakuje. */
export function SkinReward({ instrument, unlocked, perfect, worn, onWear }: {
  instrument: InstrumentId;
  unlocked: SkinInfo | null;
  perfect: number;
  worn: boolean;
  onWear(skin: SkinId): void;
}) {
  const next = nextSkin(perfect);
  if (unlocked) {
    return (
      <section className="star-in flex flex-wrap items-center justify-center gap-4 rounded-3xl border-3 border-line bg-[#ffd24d] p-4 text-[#2b2110]">
        <InstrumentThumb id={instrument} skin={unlocked.id} className="w-40" />
        <div className="flex flex-col items-center gap-2">
          <p className="text-xl font-extrabold">Nowy wygląd: {unlocked.name}!</p>
          {worn ? <p className="text-lg font-bold">Założony</p> : <Button tone="pink" onClick={() => onWear(unlocked.id)}>Załóż</Button>}
        </div>
      </section>
    );
  }
  return next && <p className="text-lg font-semibold">Do wyglądu „{next.name}” brakuje: {songCount(next.songs - perfect)} na co najmniej {PERFECT_ACCURACY}%</p>;
}
