# 💾 Backend Integration - Zapisywanie Ogłoszeń

## Gdzie są zapisywane ogłoszenia?

### 🔄 Trójpoziomowy system przechowywania

1. **localStorage** (Przeglądarka)
   - Zapisywane natychmiast
   - Offline dostęp
   - Max ~1MB
   - Klucz: `"wszystkie_zgloszenia"`

2. **Backend API** (Serwer)
   - POST `/listing` - dodaje nowe ogłoszenie
   - GET `/listing` - pobiera wszystkie ogłoszenia
   - Zapisywane w bazie danych

3. **zgloszenia.json** (Plik statyczny)
   - Dane startowe
   - Nie zmienia się automatycznie

---

## 🔧 Backend Endpoint

### POST `/listing` - Dodaj nowe ogłoszenie

**URL:**
```
http://localhost:5000/listing
```

**Method:** `POST`

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "type": "zgubione",
  "category": "telefon",
  "title": "Zagubiony iPhone 15",
  "description": "Czarny iPhone 15 w etui",
  "date": "2024-12-26",
  "city": "Warszawa",
  "latitude": 52.2297,
  "longitude": 21.0122
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "type": "zgubione",
  "category": "telefon",
  "title": "Zagubiony iPhone 15",
  "description": "Czarny iPhone 15 w etui",
  "date": "2024-12-26",
  "city": "Warszawa",
  "latitude": 52.2297,
  "longitude": 21.0122,
  "createdAt": "2024-12-26T20:00:00Z"
}
```

### GET `/listing` - Pobierz wszystkie ogłoszenia

**URL:**
```
http://localhost:5000/listing
```

**Method:** `GET`

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "type": "zgubione",
    "category": "telefon",
    "title": "Zagubiony iPhone 15",
    ...
  },
  {
    "id": 2,
    "type": "znalezione",
    "category": "klucze",
    "title": "Znalezione klucze",
    ...
  }
]
```

---

## 📂 Kod Backend (C# / ASP.NET Core)

**Plik:** `Backend/Src/Controllers/ListingController.cs`

```csharp
[HttpPost(Name = "CreateListing")]
public async Task<ActionResult<Listing>> Post([FromBody] CreateListingRequest request)
{
    if (!ModelState.IsValid)
    {
        return BadRequest(ModelState);
    }

    var listing = new Listing
    {
        Type = request.Type,
        Category = request.Category,
        Title = request.Title,
        Description = request.Description,
        Date = request.Date,
        City = request.City,
        Latitude = request.Latitude,
        Longitude = request.Longitude,
        CreatedAt = DateTime.UtcNow
    };

    context.Listings.Add(listing);
    await context.SaveChangesAsync();

    return CreatedAtAction(nameof(Get), new { id = listing.Id }, listing);
}
```

---

## 🌐 Kod Frontend (JavaScript)

**Plik:** `Frontend/Src/mapa.js`

### Wysłanie ogłoszenia

```javascript
function wyslijZgloszeniaNaBackend(dane) {
    const payload = {
        type: dane.type,
        category: dane.category,
        title: dane.title,
        description: dane.description,
        date: dane.date,
        city: dane.city,
        latitude: dane.latitude,
        longitude: dane.longitude
    };

    fetch("http://localhost:5000/listing", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    })
        .then(res => res.ok ? res.json() : Promise.reject(res))
        .then(data => console.log("✅ Ogłoszenie zapisane na serwerze:", data))
        .catch(err => console.warn("⚠️ Błąd wysyłania:", err));
}
```

### Pobranie ogłoszeń

```javascript
async function pobierzZgloszenia() {
    // Pobierz z localStorage
    let daneLokalne = [];
    try {
        const plik = localStorage.getItem("wszystkie_zgloszenia");
        daneLokalne = plik ? JSON.parse(plik) : [];
    } catch (err) {
        console.warn("Błąd odczytu magazynu:", err);
    }

    // Pobierz z backend'u
    let daneZBackendu = [];
    try {
        const odpowiedz = await fetch("http://localhost:5000/listing");
        if (odpowiedz.ok) {
            daneZBackendu = await odpowiedz.json();
        }
    } catch (err) {
        console.warn("Backend niedostępny:", err);
    }

    // Połącz dane z wszystkich źródeł
    zgloszenia = [...daneLokalne, ...daneZBackendu];
    odswiez();
}
```

---

## 🚀 Instrukcja Setup

### 1. Backend
```bash
cd Backend/Src
dotnet build
dotnet ef database update  # Aktualizuje bazę danych
dotnet run
```

Backend będzie dostępny na: `http://localhost:5000`

### 2. Frontend
```bash
cd Frontend/Src
# Otwórz mapa.html w przeglądarce
# lub uruchom serwer HTTP:
python -m http.server 8000
```

Frontend będzie dostępny na: `http://localhost:8000`

### 3. Test
```bash
# Otwórz mapa.html
# Kliknij prawy przycisk na mapę
# Dodaj ogłoszenie
# Sprawdź DevTools (F12) → Console
```

---

## 📊 Przepływ danych

```
Użytkownik
    ↓
Klik prawy / Przycisk "Dodaj"
    ↓
Formularz mapa.html
    ↓
mapa.js - formZgloszenie.addEventListener("submit")
    ↓
Zapis w localStorage
    ↓
wyslijZgloszeniaNaBackend()
    ↓
POST http://localhost:5000/listing
    ↓
Backend (C#)
    ↓
Zapis w bazie danych (AppDbContext)
    ↓
✅ Response 201 Created
    ↓
Przeładowanie mapy
    ↓
pobierzZgloszenia()
    ↓
Merge: localStorage + backend + JSON
    ↓
Wyświetlenie na mapie 🗺️
```

---

## 🔍 Troubleshooting

### ❌ Backend niedostępny
```
⚠️ Backend niedostępny, używam lokalnych danych
```
- Sprawdzić czy backend jest uruchomiony (`dotnet run`)
- Sprawdzić czy port 5000 jest dostępny
- Sprawdzić DevTools → Network

### ❌ CORS error
```
Access to XMLHttpRequest blocked by CORS policy
```
- Dodaj CORS do Program.cs:
```csharp
builder.Services.AddCors(options => {
    options.AddPolicy("AllowFrontend", policy => 
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader()
    );
});
app.UseCors("AllowFrontend");
```

### ❌ Dane nie zapisują się
1. Sprawdzić Console (F12) → Network
2. Sprawdzić Backend logs
3. Sprawdzić czy baza danych jest zainicjalizowana (`dotnet ef database update`)

---

## 📝 Notatki

- **localStorage** zawsze zapisuje (offline support)
- **Backend** próbuje wysyłać, ale jeśli nie uda się - nie tracimy danych
- **Duplikaty** są usuwane w `pobierzZgloszenia()`
- **HTTPS** wymagane do produkcji (Geolocation API)

---

**Status:** ✅ Gotowe do testowania  
**Ostatnia aktualizacja:** 26.12.2024  
**Wersja:** 2.2.0 (backend integration)
