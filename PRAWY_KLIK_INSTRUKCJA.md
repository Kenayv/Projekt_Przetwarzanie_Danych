# 🎯 Prawy klik na mapę - Instrukcja

## Funkcjonalność

Po kliknięciu **prawym przyciskiem myszy** na mapę:
1. Automatycznie otwiera się formularz dodawania ogłoszenia
2. Pobiera współrzędne geograficzne (lat/lon) z miejsca kliknięcia
3. Automatycznie pobiera nazwę miasta (Nominatim reverse geocoding)
4. Ustawia dzisiejszą datę
5. Wszystko jest już gotowe do wypełnienia i wysłania

## Instrukcja użytkownika

### 1. Znalezienie miejsca na mapie
```
1. Otwórz aplikację ZGUBA
2. Przeglądaj mapę i znajdź miejsce gdzie zgubiłeś/znalazłeś przedmiot
3. Kliknij PRAWY przycisk myszy na tym miejscu
```

### 2. Co się dzieje automatycznie
✅ Formularz się otwiera  
✅ Współrzędne pobierane z kliknięcia  
✅ Miasto pobierane z Nominatim API  
✅ Data ustawiana na dzisiaj  

### 3. Wypełnij pozostałe pola
- **Typ:** Zgubione / Znalezione
- **Kategoria:** 20 kategorii do wyboru
- **Tytuł:** Nazwa przedmiotu (max 200 znaków)
- **Opis:** Szczegóły (max 2000 znaków)

### 4. Kliknij "Dodaj ogłoszenie"

---

## Implementacja techniczna

### Kod w mapa.js (linie ~246-275)

```javascript
// Prawy klik na mapę - dodaj ogłoszenie z współrzędnymi
mapa.on("contextmenu", (e) => {
    e.preventDefault();
    
    // Pobierz współrzędne z kliknięcia
    const { lng, lat } = e.lngLat;
    
    // Wstaw do formularza
    document.getElementById("zglLat").value = lat.toFixed(6);
    document.getElementById("zglLon").value = lng.toFixed(6);
    document.getElementById("zglLokalizacjaText").textContent = 
        `📍 ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    
    // Pobierz miasto z tych współrzędnych (Nominatim)
    const urlReverse = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
    fetch(urlReverse)
        .then(res => res.json())
        .then(data => {
            const miasto = data.address?.city || data.address?.town || data.address?.village || "Nieznane";
            document.getElementById("zglMiasto").value = miasto;
        })
        .catch(err => console.warn("Błąd reverse geocoding:", err));
    
    // Ustaw dzisiejszą datę
    const dzisiaj = new Date().toISOString().split('T')[0];
    document.getElementById("zglData").value = dzisiaj;
    
    // Otwórz modal
    uaktualnijFormularz();
    modalZgloszenie.classList.add("pokazany");
});
```

### CSS (mapa.css)

Mapa ma teraz wskaźnik myszy `cursor: crosshair` i tooltip:

```css
#mapa {
    cursor: crosshair;
}
#mapa::after {
    content: "💡 Klik prawy: dodaj ogłoszenie";
    position: absolute;
    bottom: 20px;
    left: 50%;
    background: rgba(23, 23, 23, 0.9);
    color: white;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 12px;
    z-index: 5;
    pointer-events: none;
    white-space: nowrap;
}
```

---

## Co się dzieje za kulisami?

| Krok | Akcja | API/Kod |
|------|-------|---------|
| 1 | Użytkownik klika prawy przycisk | `mapa.on("contextmenu", ...)` |
| 2 | Pobierz lat/lon z kliknięcia | `e.lngLat` z Mapbox |
| 3 | Wstaw do formularza | `document.getElementById("zgl...").value = ...` |
| 4 | Pobierz nazwę miasta | `fetch()` do Nominatim API |
| 5 | Ustaw datę | `new Date().toISOString()` |
| 6 | Otwórz modal | `classList.add("pokazany")` |

---

## Troubleshooting

### ❌ Prawy klik nie działa
- Sprawdź DevTools Console (F12)
- Upewnij się że JavaScript jest włączony
- Spróbuj odświeżyć stronę (Ctrl+Shift+R)

### ❌ Miasto się nie pokazuje
- Nominatim czasem timeout'uje
- Możesz ręcznie wpisać miasto
- To pole nie jest obowiązkowe

### ❌ Współrzędne są NULL
- Sprawdź DevTools (F12)
- Plik mapa.js może mieć błędy
- Skontaktuj się z supportem

---

## Notatki dla programistów

### Event `contextmenu`
- Mapbox przekazuje `e.lngLat` z dokładnymi współrzędnymi
- `e.preventDefault()` zapobiega otwarciu natywnego menu kontekstowego
- Współrzędne są w formacie `{lng, lat}` (WARNING: odwrotna kolejność!)

### Nominatim API
- Publiczne, darmowe
- Bez klucza API
- Rate limit: ~1 req/sec
- Fallback: "Nieznane" jeśli się nie uda

### localStorage
- Wszystkie ogłoszenia zapisywane w `localStorage`
- Klucz: `"wszystkie_zgloszenia"`
- Dane przechowywane lokalnie na urządzeniu

---

**Status:** ✅ Gotowe do produkcji  
**Ostatnia aktualizacja:** 26.12.2024  
**Wersja:** 2.1.0 (nowa funkcjonalność)
