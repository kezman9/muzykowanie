# Zasady pracy w tym repo

Polska aplikacja PWA do nauki gry na instrumentach dla dzieci. Najpierw przeczytaj
`docs/ARCHITECTURE.md` i `docs/MODULES.md`.

## Polecenia

- `npm run dev`: serwer deweloperski
- `npx vitest run src/modules/<moduł>`: testy jednego modułu
- `npm run typecheck`: sprawdzenie typów
- `npm run build`: wersja produkcyjna w `dist`

## Reguły

- Podczas pracy uruchamiaj testy tylko zmienianego modułu. Całość sprawdza GitHub Actions.
- Moduły importują się wyłącznie przez `index.ts`, w kierunku opisanym w `docs/MODULES.md`.
- Teksty w interfejsie tylko po polsku. Siódmy dźwięk to H, nie B.
- Dźwięk tylko z Web Audio API, bez plików audio.
- Cele dotykowe mają co najmniej 48 px.
- Piosenki tylko z domeny publicznej, bez słów, ze źródłem nut w `docs/SONGS.md`.
- Nigdy nie commituj `.env` ani tokenów.
- Push do `main` od razu publikuje stronę.
- Domek na ekranie startowym prowadzi do Polany (https://kezman9.github.io/), wspólnej strony z grami. Zostaw go tam i nie dodawaj w trakcie gry.
