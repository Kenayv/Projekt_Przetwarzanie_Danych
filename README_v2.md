# 📚 README - Projekt ZGUBA v2.0.0

## 🎯 Czym jest ZGUBA?

**ZGUBA** to aplikacja internetowa do rejestracji i lokalizacji zgubionych oraz znalezionych przedmiotów. Umożliwia użytkownikom:
- 🗺️ Przeglądanie mapy z zgłoszeniami
- 📍 Zlokalizowanie swoją pozycję GPS
- 📋 Dodawanie nowych zgłoszeń z lokalizacją
- 💬 Komunikację między użytkownikami
- 📱 Pełne wsparcie urządzeń mobilnych

---

## ✨ NOWOŚCI W v2.0.0

### 🎁 Główne ulepszenia

- **20 rozbudowanych kategorii** (zamiast 9)
- **Panel geolokalizacji** na mapie
- **Formularz do dodawania zgłoszeń** z automatycznym uzupełnieniem
- **Udostępnianie lokalizacji** (Web Share API)
- **Responsywny design** dla wszystkich urządzeń
- **Pełna dokumentacja** dla użytkowników i programistów

---

## 🗂️ Struktura projektu

```
Projekt_Przetwarzanie_Danych-main/
├── Backend/
│   └── Src/
│       ├── Models/
│       │   ├── Category.cs         ← 🔄 ZAKTUALIZOWANY
│       │   ├── Listing.cs
│       │   ├── User.cs
│       │   ├── Message.cs
│       │   ├── UserSettings.cs
│       │   └── Enums.cs
│       ├── Controllers/
│       ├── Data/
│       ├── Migrations/
│       └── Program.cs
│
├── Frontend/
│   └── Src/
│       ├── mapa.html               ← 🔄 ZAKTUALIZOWANY
│       ├── mapa.js                 ← 🔄 ZAKTUALIZOWANY
│       ├── mapa.css                ← 🔄 ZAKTUALIZOWANY
│       ├── index.html
│       ├── chat.html
│       ├── filtry.js
│       └── assets/
│           ├── markery/
│           ├── icons/
│           └── favicon/
│
├── Database/
│   └── app.db
│
├── 📄 RAPORT_KONCOWY.md           ← ✨ NOWY
├── 📄 ZMIANY.md                    ← ✨ NOWY
├── 📄 INSTRUKCJA_MOBILNA.md        ← ✨ NOWY
├── 📄 ARCHITEKTURA.md              ← ✨ NOWY
├── 📄 PODSUMOWANIE.md              ← ✨ NOWY
├── 📄 QUICK_START.md               ← ✨ NOWY
└── README.md
```

---

## 🚀 Szybki start

### Wymogi
- **Backend:** .NET 10.0+, C#
- **Frontend:** Nowoczesna przeglądarka (Chrome, Firefox, Safari, Edge)
- **Mapbox token:** Publiczny token z https://mapbox.com
- **GPS:** Urządzenie z lokalizacją (dla pełnych funkcji)

### Instalacja Backend

```bash
cd Backend/Src
dotnet build
dotnet ef database update
dotnet run
```

Aplikacja będzie dostępna na: `http://localhost:5000`

### Uruchomienie Frontend

```bash
# Opcja 1: Plik lokalnie
open Frontend/Src/mapa.html
# lub
file:///path/to/Frontend/Src/mapa.html

# Opcja 2: Serwer HTTP
cd Frontend/Src
python -m http.server 8000
# Otwórz: http://localhost:8000/mapa.html
```

### Mapbox Token

1. Otwórz `Frontend/Src/mapbox.example.js`
2. Dodaj swój publiczny token: `window.MAPBOX_TOKEN = "pk.xxx"`

---

## 📖 Dokumentacja

### Dla użytkowników końcowych
- **[INSTRUKCJA_MOBILNA.md](INSTRUKCJA_MOBILNA.md)** - Przewodnik po aplikacji
  - Objaśnienie każdego przycisku
  - Instrukcje krok po kroku
  - Rozwiązywanie problemów
  - Porady i triki

### Dla programistów
- **[QUICK_START.md](QUICK_START.md)** - Instrukcja wdrożenia
  - 7 faz implementacji
  - Checklist dla każdej fazy
  - Troubleshooting
  - Szacunkowy czas

- **[ZMIANY.md](ZMIANY.md)** - Szczegółowy opis zmian
  - Pliki zmienione
  - Nowe funkcje
  - Kategorie
  - Wymagania techniczne

- **[ARCHITEKTURA.md](ARCHITEKTURA.md)** - Dokumentacja techniczna
  - Przepływ danych
  - Struktura bazy danych
  - Integracja API
  - Performance tips
  - Security notes

### Ogólne
- **[PODSUMOWANIE.md](PODSUMOWANIE.md)** - Przegląd zmian
- **[RAPORT_KONCOWY.md](RAPORT_KONCOWY.md)** - Raport końcowy projektu

---

## 🌟 Główne funkcje

### 🗺️ Mapa Interaktywna
- Wyświetlanie wszystkich zgłoszeń
- 2D i 3D widoki
- Markery z kategoriami
- Popup z informacjami o przedmiocie
- Zoom i pan

### 📍 Geolokalizacja
- Śledzenie pozycji GPS na żywo
- Wyświetlanie współrzędnych
- Reverse geocoding (pobieranie nazwy miasta)
- Marker użytkownika na mapie
- Wycentrowanie mapy do użytkownika

### 📋 Dodawanie zgłoszeń
- Formularz z 20 kategoriami
- Automatyczne uzupełnianie lokalizacji
- Automatyczne pobieranie miasta
- Walidacja danych
- Zapis offline (localStorage)

### 💬 Czat
- Komunikacja między użytkownikami
- Przechowywanie w localStorage
- Modalny widget czatu

### 🔍 Wyszukiwanie i filtry
- Szukanie po tytule/opisie/mieście
- Filtrowanie po kategoriach
- Przełączanie Zgubione/Znalezione

---

## 🎨 20 Kategorii

```
1. Zwierzęta domowe       11. Okulary
2. Telefony i smartfony   12. Klucze
3. Torebki i plecaki      13. Dokumenty
4. Plecaki i walizki      14. Elektronika
5. Portfele i portmonetki 15. Ubrania i obuwie
6. Rowery i hulajnogi     16. Akcesoria mody
7. Pojazdy                17. Książki i czasopisma
8. Papierosy elektroniczne 18. Artykuły sportowe
9. Rolki i łyżwy          19. Instrument muzyczny
10. Biżuteria              20. Inne przedmioty
```

---

## 🔐 Bezpieczeństwo

- ✅ Dane przechowywane lokalnie (localStorage)
- ✅ Reverse geocoding z publicznego API (Nominatim)
- ✅ HTTPS rekomendowany na produkcji
- ✅ Walidacja formularza po stronie klienta
- ✅ Brak automatycznego wysyłania danych GPS

### RODO / Privacy
- Lokalizacja zbierana tylko po wyrażeniu zgody użytkownika
- Dane mogą być usunięte przez wyczyszczenie localStorage
- Aplikacja nie śledzi użytkownika bez jego wiedzy

---

## 📱 Responsywność

| Rozmiar | Breakpoint | Layout |
|---------|-----------|--------|
| Desktop | > 1050px | Panel boczny (400px) + Mapa |
| Tablet  | 760-1050px | Panel węży (350px) + Mapa |
| Mobile  | < 760px | Mapa (43vh) + Panel pod spodem |
| Phone   | < 450px | Wszystko w pionie, pełna szerokość |

---

## 🛠️ Techniczny stos

### Backend
- **Language:** C#
- **Framework:** ASP.NET Core 10
- **ORM:** Entity Framework Core
- **Database:** SQLite
- **API:** RESTful

### Frontend
- **Language:** Vanilla JavaScript (ES6+)
- **CSS:** Vanilla CSS3
- **Map Library:** Mapbox GL JS v3.17.0
- **API:** Nominatim (OpenStreetMap)

### APIs
- **Geolocation API** - GPS
- **Web Share API** - Udostępnianie
- **localStorage** - Offline storage
- **Nominatim API** - Reverse geocoding

---

## 🚦 Obsługiwane przeglądarki

| Przeglądarka | Wersja min | Status |
|-------------|-----------|--------|
| Chrome | 90+ | ✅ Pełne wsparcie |
| Firefox | 88+ | ✅ Pełne wsparcie |
| Safari | 14+ | ✅ Pełne wsparcie |
| Edge | 90+ | ✅ Pełne wsparcie |
| IE 11 | - | ❌ Nie wspierany |
| Android Browser | 6+ | ✅ Pełne wsparcie |
| iOS Safari | 12+ | ✅ Pełne wsparcie |

---

## 🐛 Znane problemy

| Problem | Rozwiązanie |
|---------|-----------|
| Lokalizacja nie działa | Użyj HTTPS, włącz GPS na urządzeniu, sprawdź uprawnienia |
| Mapa się nie ładuje | Sprawdź Mapbox token w mapbox.example.js |
| Modal nie otwiera się | Odśwież stronę (F5), wyczyść cache (Ctrl+Shift+Del) |
| Nominatim timeout | Pobranie miasta jest opcjonalne - normalne |
| localStorage undefined | Sprawdź DevTools: F12 → Application → localStorage |

---

## 📊 Performance

- **Bundle size:** ~100KB (HTML + CSS + JS)
- **Mapa:** Lazy load na żądanie
- **GPS:** watchPosition interval ~5 sekund
- **localStorage:** ~1MB dostępne
- **API calls:** Minimalne (tylko Nominatim)

---

## 🔄 Możliwe rozszerzenia

```
[ ] Backend integration - wysyłanie zgłoszeń do API
[ ] User authentication - logowanie/rejestracja
[ ] User history - historia zgłoszeń
[ ] Push notifications - powiadomienia o nowych zgł.
[ ] Distance filtering - filtr po odległości
[ ] Heatmap - mapa ciepła zgłoszeń
[ ] Image upload - dodawanie zdjęć
[ ] Social media integration - udostępnianie
[ ] Export data - export PDF/Excel
[ ] Analytics - statystyki użytkowania
[ ] Offline PWA - Progressive Web App
[ ] Dark mode - ciemny motyw
[ ] Multilingual - wielojęzyczność
```

---

## 📞 Wsparcie

### Problemy techniczne
1. Sprawdź konsolę DevTools (F12 → Console)
2. Czytaj komunikaty błędów
3. Zapoznaj się z [QUICK_START.md](QUICK_START.md)
4. Skontaktuj się z zespołem

### Instrukcje dla użytkowników
Patrz: [INSTRUKCJA_MOBILNA.md](INSTRUKCJA_MOBILNA.md)

### Dokumentacja techniczna
Patrz: [ARCHITEKTURA.md](ARCHITEKTURA.md)

---

## 📄 Licencja

[Określ swoją licencję - MIT, Apache, itp.]

---

## 👥 Autorzy

- **Zespół Deweloperski ZGUBA**
- **Data:** 26.12.2024
- **Wersja:** 2.0.0

---

## 📈 Wersjonowanie

```
v1.0.0 - Początkowa wersja
v2.0.0 - Geolokalizacja, panel, 20 kategorii ← OBECNA WERSJA
v2.1.0 - [Planowane: Backend integration]
v3.0.0 - [Planowane: User authentication]
```

---

## 🎉 Podziękowania

Dziękujemy za korzystanie z aplikacji ZGUBA! 

Aby zgłosić błąd lub zasugerować ulepszenie, proszę otworzyć issue w repozytorium.

---

## 🔗 Przydatne linki

- 🗺️ [Mapbox GL JS Documentation](https://docs.mapbox.com/mapbox-gl-js/)
- 🌍 [Nominatim Reverse Geocoding](https://nominatim.org/release-docs/latest/api/Reverse/)
- 📍 [Geolocation API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)
- 📱 [Web Share API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share)
- 💾 [localStorage (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

---

**Ostatnia aktualizacja:** 26.12.2024
**Status:** ✅ Gotowy do produkcji
**Wersja:** 2.0.0

🚀 **POWODZENIA Z ZGUBAĄ!** 🎉
