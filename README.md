# Kwiaty — aplikacja web do opieki nad roślinami

## Co robi
- Robisz zdjęcie kwiatka → aplikacja rozpoznaje roślinę przez OpenRouter (model wizyjny `google/gemini-2.0-flash-exp:free`).
- Zapisuje nazwę i częstotliwość podlewania w localStorage przeglądarki.
- Przy każdym otwarciu oblicza, które rośliny trzeba podlać.
- Przycisk „Podlałem” aktualizuje datę ostatniego podlania.

## Repozytorium
https://github.com/KrzysztofBuroszek/kwiaty

## Uruchomienie
Otwórz `index.html` w przeglądarce — nie wymaga budowania, serwera ani konta.

Dane zostają na Twoim urządzeniu (localStorage). Kasowanie danych przeglądarki usunie rośliny.

## Klucz API OpenRouter
Klucz jest w pliku `js/config.local.js`, który ładuje się przy starcie aplikacji. Plik jest na `.gitignore` i nie trafia do repozytorium (bezpieczeństwo).

Jeśli chcesz zmienić klucz, edytuj `js/config.local.js` lokalnie.

## Technologie
HTML5 + CSS3 + JavaScript (vanilla), mobile-first, bez frameworków.

## Testy
```
npm test
```
Wszystkie 8 testów (storage + UI) przechodzą.
