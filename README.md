# Kwiaty — aplikacja web do opieki nad roślinami

## Co robi
- Robisz zdjęcie kwiatka → aplikacja rozpoznaje roślinę (symulacja API; wstaw klucz Plant.id/OpenRouter w `js/plant-api.js`).
- Zapisuje nazwę i częstotliwość podlewania w localStorage przeglądarki.
- Przy każdym otwarciu oblicza, które rośliny trzeba podlać.
- Przycisk „Podlałem” aktualizuje datę ostatniego podlania.

## Uruchomienie
Otwórz `index.html` w przeglądarce — nie wymaga budowania, serwera ani konta.

Dane zostają na Twoim urządzeniu (localStorage). Kasowanie danych przeglądarki usunie rośliny.

## Klucz API
W pliku `js/plant-api.js` jest placeholder z symulacją. Podmień funkcję `rozpoznajRoślina` na prawdziwe wywołanie do wybranego API, gdy będziesz miał klucz.

## Technologie
HTML5 + CSS3 + JavaScript (vanilla), mobile-first, bez frameworków.
