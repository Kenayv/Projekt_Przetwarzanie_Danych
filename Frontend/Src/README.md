# Projekt_Przetwarzanie_Danych

## Uruchomienie

Instrukcja krok po kroku: [URUCHOMIENIE.txt](URUCHOMIENIE.txt). W skrócie:
utwórz `mapbox.local.js` z publicznym tokenem (`pk.`), a następnie z katalogu
`Backend\Src` uruchom `dotnet run` i otwórz `http://127.0.0.1:8000/mapa.html`.

## Gdzie są dane

Wszystko zapisuje backend w bazie SQLite (`Database\app.db`):

- konta i hasła (skróty), sesja w ciasteczku `HttpOnly`,
- zgłoszenia (usunięcie oznacza status `Closed`),
- wiadomości i stan przeczytania (usunięcie rozmowy ukrywa ją tylko usuwającemu),
- ustawienia konta (motyw).

`localStorage` służy już tylko do jednorazowego importu starych danych.

Dodawanie zgłoszeń i pisanie wiadomości wymaga logowania. Do przykładowych
zgłoszeń nie można wysyłać wiadomości. Aby dodać zgłoszenie w wybranym punkcie,
kliknij go szybko dwa razy prawym przyciskiem myszy.
