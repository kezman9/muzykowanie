# Moduły

Każdy moduł leży w `src/modules/<nazwa>/` i udostępnia publiczne API przez `index.ts`.
Testy jednego modułu: `npx vitest run src/modules/<nazwa>`.

| Moduł | Odpowiada za | Może importować |
|---|---|---|
| `core` | dźwięki, instrumenty, poziomy, strój gitary, bezpieczny zapis w `localStorage` | nic |
| `songs` | katalog 43 piosenek i grupy tematyczne, trzy poziomy, układy na instrumenty, walidacja | `core` |
| `audio-synth` | barwy sześciu instrumentów w Web Audio API, planowanie dźwięków | `core` |
| `rhythm-engine` | ocena trafień, czekanie na dziecko, progi i etykiety, wynik | `core` |
| `visualizers` | rysunki instrumentów i zwierzątek z wyglądami, nadchodzące nuty | `core`, `songs` |
| `duel-mode` | tury dwóch graczy, losowanie zestawu, porównanie | `core`, `songs`, `rhythm-engine` |
| `stats` | profile, historia prób, idealne piosenki, założone wyglądy | `core`, `songs`, `rhythm-engine` |
| `skins` | wyglądy instrumentów, progi odblokowania | `core` |
| `ui` | ekrany, nawigacja, motywy, ustawienia, pętla gry | wszystkie |

## Zapis piosenek

Melodia to tekst: litera dźwięku i długość, np. `c1 c1 g1 g1 a1 a1 g2`.
Małe `c`–`h` to dolna oktawa, wielkie `C D E` to górne dźwięki, `cis dis fis gis b` to czarne
klawisze, a `-` to pauza. Pole `base` przesuwa początek klawiatury na D lub E.
Długość liczona jest w jednostkach piosenki, a `beat` mówi, ile jednostek ma jedno uderzenie.

## Poziomy

- **Łatwy:** pojedyncze nuty na uderzeniach, bez drobnych nut. Piosenka czeka na dziecko.
- **Średni:** pełna melodia i dwudźwięk na początku co drugiego taktu.
- **Trudny:** dwudźwięki na uderzeniach, a długie nuty dostają dodatkową odpowiedź.
- **Perkusja** gra rytm, a melodia leci cicho w tle.
- **Gitara:** progi ustawia aplikacja (łatwy), dziecko dotyka (średni) lub trzyma (trudny).

## Wyglądy instrumentów

Każdy instrument ma wygląd zwykły i pięć do zdobycia: Zimowy, Podwodny, Cukierkowy, Kosmiczny i Złoty.

- Odblokowują je różne piosenki zagrane na tym instrumencie z dokładnością co najmniej 90%,
  na dowolnym poziomie: kolejno 1, 3, 5, 8 i 12 piosenek.
- Liczy się „Graj” i „Powtarzaj za mną”. Podgląd i gra we dwoje nie liczą się.
- Każdy profil zbiera osobno. Zdobycze gościa przejmuje pierwszy profil.
- Wygląd zmienia obudowę, ozdoby i strój zwierzątka, nigdy kolory dźwięków.
- Nowy motyw: `SKIN_IDS` w `core`, próg w `skins`, rysunki w `visualizers/skins.tsx` i `Outfit.tsx`.
