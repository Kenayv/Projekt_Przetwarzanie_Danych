# Projekt_Przetwarzanie_Danych

## Uruchomienie mapy

Skopiuj `mapbox.example.js` do `mapbox.local.js` i wpisz w nim publiczny
token Mapbox (`pk.`), ograniczony do odpowiednich adresów URL. Nie używaj
tokenu sekretnego: kod strony jest widoczny w przeglądarce. Plik lokalny jest
ignorowany przez Git.

Uruchom serwer plików statycznych w PowerShell z katalogu `Frontend\Src`:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Następnie otwórz `http://127.0.0.1:8000/mapa.html`. Mapa pobiera logikę z
`mapa.js`, a przykładowe zgłoszenia z `zgloszenia.json`. Dane są demonstracyjne
i trzeba edytować je ręcznie. Do mapy potrzebne jest połączenie z internetem
oraz działający token Mapbox.
