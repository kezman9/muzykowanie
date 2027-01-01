# Muzykowanie

Leśna orkiestra dla dzieci: pianino, ksylofon, gitara, perkusja, saksofon i flet.
Aplikacja działa w przeglądarce, po polsku i bez reklam.

**Zagraj:** https://kezman9.github.io/muzykowanie/

Na tablecie z Androidem otwórz adres w Chrome i wybierz z menu „Dodaj do ekranu głównego”.

## Co potrafi

- swobodne granie na sześciu instrumentach,
- 43 melodie z domeny publicznej, każda w trzech układach ([źródła](docs/SONGS.md)),
- podgląd piosenki i tryb „Powtarzaj za mną”,
- gra we dwoje z porównaniem wyników,
- pięć wyglądów do zdobycia dla każdego instrumentu,
- profile dzieci i statystyki zapisane tylko na urządzeniu.

## Dla programistów

```
npm install
npm run dev
```

Opis budowy: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/MODULES.md](docs/MODULES.md).
Każdy push do `main` uruchamia testy i publikuje stronę.
