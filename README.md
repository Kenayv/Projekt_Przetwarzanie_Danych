# ZGUBA – mapa rzeczy zgubionych i znalezionych

Stronę i API serwuje jeden program (ASP.NET Core). Wszystkie dane są w bazie
SQLite. Schemat bazy: [baza-danych.svg](baza-danych.svg).

## Wymagania

- .NET SDK 10
- publiczny token Mapbox (zaczyna się od `pk.`) i połączenie z internetem

## Uruchomienie

1. Skopiuj `Frontend\Src\mapbox.example.js` jako `Frontend\Src\mapbox.local.js`
   i wpisz w nim swój token. Nie używaj tokenu sekretnego (`sk.`), bo kod strony
   jest widoczny w przeglądarce.
2. W głównym folderze projektu wpisz:

   ```powershell
   cd Backend\Src
   dotnet run
   ```

3. Otwórz <http://127.0.0.1:8000/mapa.html>.

Zatrzymanie: `Ctrl+C`. Po zmianach w plikach strony odśwież ją przez `Ctrl+F5`,
a po zmianach w backendzie uruchom program ponownie.

Nie otwieraj strony dwuklikiem, przez Live Server ani `python -m http.server`,
ponieważ bez backendu nie ma dostępu do bazy.

## Jak korzystać

- **Konto:** przyciski „Zarejestruj się” i „Zaloguj się” (hasło ma co najmniej
  8 znaków).
- **Dodawanie zgłoszenia:** po zalogowaniu kliknij dwa razy prawym przyciskiem
  myszy w miejscu na mapie albo użyj przycisku w panelu lokalizacji.
- **Moje zgłoszenia:** podgląd, edycja i usuwanie własnych ogłoszeń.
- **Wiadomości:** kliknij ogłoszenie i wybierz „Wyślij wiadomość”. Czerwona
  kropka oznacza nieprzeczytane wiadomości. Do własnych i przykładowych ogłoszeń
  nie można pisać.

## Dane

- Baza `Database\app.db` tworzy się i aktualizuje sama przy starcie. Przykładowe
  zgłoszenia pochodzą z `Frontend\Src\zgloszenia.json`.
- Hasła są zapisywane jako skróty, a sesja w ciasteczku `HttpOnly`.
- Usunięte zgłoszenie dostaje status `Closed`. Usunięta rozmowa znika tylko
  u osoby, która ją usunęła.
- `app.db` i `mapbox.local.js` nie trafiają do Git.

### Import starych danych z przeglądarki

Zarejestruj konto z tym samym e-mailem co wcześniej i potwierdź import. Działa to
tylko, jeśli strona była wcześniej otwierana pod adresem `http://127.0.0.1:8000`.
Stare rozmowy trafiają do archiwum tylko do odczytu.

## Struktura

| Folder | Zawartość |
|---|---|
| `Backend\Src` | API, modele i migracje |
| `Frontend\Src` | strona, skrypty, style i ikony |
| `Database` | plik bazy i jej opis |

## Ograniczenia

Brak resetu hasła (nie ma serwera e-mail) i zmiany języka.
