# Architektura

Muzykowanie to statyczna aplikacja PWA (React, Vite, TypeScript, Tailwind CSS).
Nie ma serwera: profile, wyniki i ustawienia są w `localStorage` urządzenia.

## Warstwy i zależności

```
ui ──► visualizers ──► songs ──► core
 │                      ▲
 ├──► audio-synth ──────┼──────► core
 ├──► rhythm-engine ────┼──────► core
 ├──► duel-mode ──► rhythm-engine, songs
 ├──► skins ─────► core
 └──► stats ─────► rhythm-engine, songs
```

- Strzałki idą tylko w dół, bez cykli.
- Moduł importuje inny moduł wyłącznie przez jego `index.ts`.
- Reguły pilnuje test `src/modules/core/boundaries.test.ts`.
- React występuje tylko w `ui` i `visualizers`. Pozostałe moduły to czysty TypeScript.

## Przepływ danych podczas gry

1. `songs` zamienia zapis piosenki na aranżację (`Arrangement`) dla instrumentu i poziomu.
2. `ui/usePlayer` tworzy `RhythmSession` z nutami i co klatkę wywołuje `advance(dt)`.
3. Dotyk lub klawiatura daje `press(key, fret)`. Sesja zwraca ocenę i odchylenie w ms.
4. `audio-synth` gra dźwięk od razu po dotknięciu, a podkład i demo planuje z wyprzedzeniem.
5. `visualizers` rysuje instrument i nadchodzące nuty na podstawie pozycji sesji.
6. Po końcu piosenki wynik trafia do `stats` lub `duel-mode`.

## Najważniejsze decyzje

| Decyzja | Powód |
|---|---|
| Pozycja piosenki jest liczona przez sesję, nie przez zegar audio | Na poziomie łatwym piosenka czeka na dziecko, więc czas musi umieć stanąć |
| Podkład planowany do 120 ms naprzód, nigdy poza nutę, na którą czekamy | Równy rytm bez dźwięków granych przed dzieckiem |
| Osiem białych klawiszy, zwykle C–C | Te same kolory i pozycje na każdym instrumencie |
| Czarne klawisze tylko na poziomie trudnym | Młodsze dzieci nie trafiają w nie przypadkiem |
| Poziomy powstają z melodii według reguł | 43 piosenki mają spójne trzy układy, a test pilnuje, że się różnią |
| Gitara w prawdziwym stroju, progi 1–3 | Cała gama C–C mieści się w pierwszej pozycji |
| Lekki service worker (`autoUpdate`) | Nowa wersja pojawia się sama, offline nie jest wymagany |

## Ocena rytmu

Odchylenie = moment dotknięcia − moment nuty − kompensacja opóźnienia.

| Ocena | Warunek domyślny | Waga |
|---|---|---|
| W sam raz | do 120 ms | 1 |
| Prawie! | do 220 ms | 0,8 |
| Za szybko / Za wolno | do 380 ms | 0,5 |
| Pominięta | później | 0 |

Podświetlenie klawisza pojawia się dopiero w oknie „W sam raz”, więc zawsze znaczy „teraz”.
Na poziomie łatwym piosenka czeka, dlatego zwłoka daje „Prawie!” zamiast „Za wolno”.
Progi i teksty można zmienić w Ustawieniach. Dodatkowe, błędne dotknięcia lekko obniżają
dokładność. Na saksofonie i flecie liczy się też długość trzymania.
