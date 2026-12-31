# Plan wdrożenia

## Ustalenia

- Dzieci w różnym wieku: ikony i kolory plus krótkie napisy.
- Głównie tablet z Androidem, czasem telefon z Androidem. Klawiatura do testów na komputerze.
- Nazwy dźwięków po polsku: C D E F G A H.
- Styl „Leśna orkiestra”: każdy instrument ma swoje zwierzątko. Własne grafiki SVG.
- Poziom łatwy czeka na dziecko, średni i trudny płyną dalej.
- Proste profile dzieci z osobnymi statystykami.
- Po piosence gwiazdki, a liczby pod przyciskiem dla rodzica.
- Bez słów piosenek, reklam i zewnętrznych plików dźwiękowych.

## Kroki

Po każdym kroku uruchamiane są testy tylko zmienianego modułu.

1. Dokumenty, szkielet projektu, repozytorium.
2. `core` i `songs`: dźwięki, katalog, poziomy, walidacja.
3. `rhythm-engine`: ocena, czekanie, trzymanie, wynik.
4. `audio-synth`: sześć barw i planowanie dźwięków.
5. `stats` i `duel-mode`.
6. `visualizers`: instrumenty, zwierzątka, nadchodzące nuty.
7. `ui`: ekrany, pętla gry, ustawienia, motywy.
8. PWA, GitHub Actions, GitHub Pages.
9. Sprawdzenie w przeglądarce w rozmiarze tabletu i telefonu.

## Poza zakresem pierwszej wersji

- Słowa piosenek (karaoke), dmuchanie w mikrofon, półtony, synchronizacja między urządzeniami.
