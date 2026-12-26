# 🏗️ Architektura i Integracja Nowych Funkcji

## 📐 Omówienie ogólne

Projekt ZGUBA otrzymał znaczne ulepszenia w warstwie geolokalizacji i zarządzania kategoriami. Poniższy dokument wyjaśnia architekturę zmian.

---

## 🔗 Przepływ danych

```
┌────────────────────────────────────────────────────────────┐
│                     UŻYTKOWNIK                             │
│                  (Przeglądarka)                            │
└────────────────────────────────────────────────────────────┘
                           ↓
                    
     ┌──────────────────────────────────┐
     │   Geolocation API (GPS)          │
     │   navigator.geolocation          │
     │   .watchPosition()               │
     └──────────────────────────────────┘
                    ↓                      ↓
        ┌──────────────────┐    ┌────────────────────┐
        │  Współrzędne GPS │    │  Nominatim API     │
        │  Lat / Lon       │    │  (OpenStreetMap)   │
        │                  │    │  Reverse Geocoding │
        └──────────────────┘    └────────────────────┘
                    ↓                      ↓
        ┌───────────────────────────────────────────────┐
        │      Panel Lokalizacji (mapa.html)           │
        │  - Status lokalizacji                        │
        │  - Wyświetlanie Lat/Lon                     │
        │  - 3 przyciski akcji                        │
        └───────────────────────────────────────────────┘
              ↓              ↓              ↓
         (🎯)         (📍)          (➕)
       Wycentruj    Udostępnij    Nowe Zgł.
            ↓            ↓             ↓
        [Fly To]   [Share API]  [Modal Form]
            ↓            ↓             ↓
        Mapa      OS Share       localStorage
        (Mapbox)  Dialogs        
                                       ↓
                              ┌────────────────────┐
                              │  Form Data         │
                              │  - Typ             │
                              │  - Kategoria       │
                              │  - Tytuł           │
                              │  - Opis            │
                              │  - Data            │
                              │  - Miasto          │
                              │  - Lat/Lon         │
                              └────────────────────┘
                                       ↓
                              ┌────────────────────┐
                              │  localStorage      │
                              │  ("wszystkie_      │
                              │   zgloszenia")     │
                              └────────────────────┘
                                       ↓
                              ┌────────────────────┐
                              │  mapa.js           │
                              │  pobierzZgloszenia()│
                              │  Połącza:          │
                              │  - dane lokalne    │
                              │  - dane z JSON     │
                              └────────────────────┘
                                       ↓
                              ┌────────────────────┐
                              │  Mapbox GL JS      │
                              │  - Rysuje markery  │
                              │  - Otwiera popup   │
                              │  - Chat            │
                              └────────────────────┘
```

---

## 🗄️ Struktura bazy danych - Backend

### Model: Category (zmieniony)

```csharp
public class Category
{
    public int Id { get; set; }                  // PK
    public string Name { get; set; }             // np. "Telefony i smartfony"
    public string? Description { get; set; }     // Opis
    public string? IconName { get; set; }        // NOWE: "telefon.png"
    public List<Listing> Listings { get; set; }  // FK relationship
}
```

### Model: Listing (bez zmian, ale powiązane)

```csharp
public class Listing
{
    public int Id { get; set; }
    public int CategoryId { get; set; }         // FK → Category
    public Category Category { get; set; }      // Navigation property
    
    // Lokalizacja (używana przez nowy panel)
    public double Latitude { get; set; }        // Współrzędna
    public double Longitude { get; set; }       // Współrzędna
    public string? EventCity { get; set; }      // Miasto z reverse geocoding
    
    // ... pozostałe pola
}
```

### Stała: PredefinedCategories

```csharp
public static class PredefinedCategories
{
    public static readonly Category[] Default = new[] {
        new Category { Id = 1, Name = "Zwierzęta domowe", ... },
        new Category { Id = 2, Name = "Telefony i smartfony", ... },
        // ... 20 kategorii
    };
}
```

---

## 📊 Struktura danych - Frontend

### localStorage Schema

```javascript
// Klucz: "wszystkie_zgloszenia"
// Wartość: JSON array
[
    {
        "id": 1,
        "type": "zgubione",
        "category": "telefon",
        "title": "iPhone 15 Pro",
        "description": "Czarny iPhone 15 Pro...",
        "date": "2024-12-26T19:40:00",
        "city": "Warszawa",
        "latitude": 52.2297,
        "longitude": 21.0122
    },
    // ... więcej zgłoszeń
]
```

### Panel Lokalizacji - State

```javascript
let biezacaLokalizacja = {
    lat: 52.2297,              // Latitude
    lon: 21.0122,              // Longitude
    miasto: "Warszawa"         // Reverse geocoded
};

let markerUzytkownika = null;  // Mapbox marker obiekt
```

---

## 🔄 Przepływ pracy - Dodawanie zgłoszenia

### Scenario: Użytkownik znalazł przedmiot i chce go zgłosić

```
1. Użytkownik klika ➕ (Dodaj zgłoszenie)
   ↓
2. mapa.js: btnZgloszenie.addEventListener('click')
   ↓
3. Funkcja uaktualnijFormularz() wypełnia:
   - zglLat.value = biezacaLokalizacja.lat
   - zglLon.value = biezacaLokalizacja.lon
   - zglMiasto.value = biezacaLokalizacja.miasto
   - zglData.value = current datetime
   ↓
4. modalZgloszenie.classList.add('pokazany')
   ↓
5. Modal pojawia się ze wstępnie wypełnionymi polami
   ↓
6. Użytkownik uzupełnia:
   - Typ: "znalezione"
   - Kategoria: "telefon"
   - Tytuł: "Samsung Galaxy S24"
   - Opis: "Czarny telefon, nowy..."
   ↓
7. Użytkownik klika [Dodaj zgłoszenie]
   ↓
8. formZgloszenie.addEventListener('submit')
   ↓
9. Funkcja zbiera dane formularza do obiektu `dane`
   ↓
10. Pobiera wszystkie_zgloszenia z localStorage
    ↓
11. Generuje nowy ID: Math.max(...ids) + 1
    ↓
12. Dodaje nowe zgłoszenie do tablicy
    ↓
13. Zapisuje do localStorage: JSON.stringify()
    ↓
14. Wyświetla alert: "Zgłoszenie dodane pomyślnie!"
    ↓
15. Czyszcze formularz: formZgloszenie.reset()
    ↓
16. Zamyka modal: modalZgloszenie.classList.remove('pokazany')
    ↓
17. Ponownie wczytuje zgłoszenia: pobierzZgloszenia()
    ↓
18. Nowe zgłoszenie pojawia się na mapie!
```

---

## 🌍 Integracja Geolokalizacji

### Inicjalizacja (zainicjujLokalizacje)

```javascript
// 1. Sprawdzenie dostępności
if (!navigator.geolocation) {
    statusLokalizacji.textContent = "Lokalizacja niedostępna";
    return;
}

// 2. Śledzenie na żywo
navigator.geolocation.watchPosition(
    success,  // Callback: aktualizuje biezacaLokalizacja
    error,    // Callback: obsługuje błędy
    options   // { enableHighAccuracy: true, timeout: 10000 }
);

// 3. Reverse geocoding
pobierzMiastoZLokalizacji(); // Nominatim API
```

### watchPosition vs getCurrentPosition

```
watchPosition()         |  getCurrentPosition()
─────────────────────────────────────────────
Ciągłe śledzenie  |  Jedno pobranie
Baterię | Lepsze dla "tutaj i teraz"
Idealnie dla live map | Idealnie dla staticcap
```

**Wybór:** `watchPosition()` - lepiej dla live tracking

### Nominatim Reverse Geocoding

```
API URL:
https://nominatim.openstreetmap.org/reverse?format=json&lat=52.2297&lon=21.0122

Odpowiedź:
{
    "address": {
        "city": "Warszawa",
        "town": null,
        "village": null,
        // ... więcej danych
    }
}

Fallback: Jeśli brak miasta → "Nieznane"
```

---

## 🎨 Style i Layout - CSS Architecture

### Panel Lokalizacji - Pozycjonowanie

```css
.panel-lokalizacji {
    position: absolute;      /* Pozycjonowanie na mapie */
    z-index: 1;              /* Poniżej modala */
    bottom: 20px;            /* Dolny lewy róg */
    left: 20px;
    
    display: flex;           /* Flex dla ułożenia */
    gap: 12px;               /* Przerwa między elementami */
}

/* Na mobilach */
@media (max-width: 450px) {
    .panel-lokalizacji {
        bottom: 12px;
        left: 12px;
        right: 12px;         /* Pełna szerokość */
        flex-wrap: wrap;     /* Elementy pod sobą */
    }
}
```

### Modal - Warstewanie Z-index

```css
.modal {
    z-index: 1000;          /* Ponad mapą */
    position: fixed;        /* Względem viewportu */
    inset: 0;               /* Pełny ekran */
}

.modal-content {
    animation: slideUp 0.3s ease;  /* Animacja */
    max-width: 500px;              /* Responsywny */
}
```

### Responsywność - Breakpoints

```
> 760px   :  Desktop layout (panel boczny)
<= 760px  :  Tablet layout  (panel pod mapą)
<= 450px  :  Mobile layout  (pełny ekran)
```

---

## 🔐 Bezpieczeństwo

### Dane Personalne
- ✅ Lokalizacja: Zbierana LOKALNIE, nie wysyłana automatycznie
- ✅ localStorage: Danych przechowywane w przeglądarce użytkownika
- ✅ Reverse Geocoding: Bezpłatne, publiczne API Nominatim

### CORS (Cross-Origin Resource Sharing)
- Nominatim API: Pozwala na zapytania z przeglądarki
- Mapbox GL JS: Publiczny token (ograniczony)

### Input Validation
- maxlength na polach (200 znaków tytuł, 2000 opis)
- Type="text", type="number", type="datetime-local"
- Przeglądarka waliduje format

---

## 🚀 Performance Optimizations

### Lazy Loading
```javascript
// Dane ładowane asynchronicznie
async function pobierzZgloszenia() {
    // Lokalne dane - szybkie
    // Zdalne dane - czeka na fetch
}
```

### Caching
```javascript
// Nominatim cache (sesja)
// Każde miasto pobierane raz
biezacaLokalizacja.miasto = "Warszawa"  // Cache
```

### Debouncing
```javascript
// watchPosition callback: nie każdy tick
// Interval: enableHighAccuracy
```

---

## 📱 Responsywność - Strategie

### Desktop (> 1050px)
- Panel boczny: 400px
- Mapa: Reszta przestrzeni
- Panel lokalizacji: Dolny lewy róg

### Tablet (760-1050px)
- Panel boczny: 350px (węższy)
- Mapa: Reszta

### Mobile (< 760px)
- Mapa: 43vh na górze
- Panel: Pełna szerokość pod mapą
- Panel lokalizacji: Pełna szerokość, flexible

### Phone (< 450px)
- Wszystko w pionie
- Modal: 95% szerokości
- Przyciski: Stacked/flex

---

## 🔧 Wymagane biblioteki

### Frontend
```html
<!-- Mapbox GL JS (mapa) -->
<script src="https://api.mapbox.com/mapbox-gl-js/v3.17.0/mapbox-gl.js"></script>
<link href="https://api.mapbox.com/mapbox-gl-js/v3.17.0/mapbox-gl.css" rel="stylesheet" />

<!-- Żadne inne biblioteki nie wymagane -->
```

### Backend
```xml
<!-- Entity Framework (ORM) -->
<PackageReference Include="Microsoft.EntityFrameworkCore" Version="10.0.0" />
<PackageReference Include="Microsoft.EntityFrameworkCore.Sqlite" Version="10.0.0" />
```

### APIs
- **Mapbox GL JS** - Mapa i markery
- **Geolocation API** - GPS (wbudowany w przeglądarki)
- **Nominatim** - Reverse Geocoding (OpenStreetMap)
- **Web Share API** - Udostępnianie (opcjonalne, z fallbackiem)

---

## 🐛 Testing Checklist

### Desktop Browser (Chrome)
- [ ] Lokalizacja działa po zatwierdzeniu
- [ ] Panel lokalizacji pojawia się
- [ ] 3 przyciski działają
- [ ] Modal otwiera się / zamyka
- [ ] Formularz waliduje dane
- [ ] Zgłoszenia pojawiają się na mapie

### Mobile Browser (Chrome Android)
- [ ] Geolocation prompt pojawia się
- [ ] Panel lokalizacji responsywny
- [ ] Przyciski dostępne do dotknięcia (> 44px)
- [ ] Modal na pełnym ekranie
- [ ] Keyboard nie zasłania formy

### Safari (iOS)
- [ ] HTTPS wymagany (testuj na produkcji)
- [ ] Lokalizacja działa
- [ ] Web Share API pracuje

### Firefox
- [ ] Wszystkie funkcje pracują
- [ ] DevTools dostępne do debugowania

---

## 📚 Dokumentacja Powiązana

- **ZMIANY.md** - Szczegółowy opis zmian
- **INSTRUKCJA_MOBILNA.md** - Instrukcja dla użytkowników
- **Backend/Src/README.md** - API dokumentacja
- **Frontend/Src/URUCHOMIENIE.txt** - Uruchomienie projektu

---

**Autor:** Zespół Deweloperski ZGUBA
**Data:** 26.12.2024
**Wersja:** 2.0.0
