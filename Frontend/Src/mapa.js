"use strict";

if (
    typeof mapboxgl === "undefined" ||
    typeof window.MAPBOX_TOKEN !== "string" ||
    !window.MAPBOX_TOKEN.startsWith("pk.")
) {
    console.error("Nie udało się uruchomić mapy: sprawdź Mapbox i publiczny token w mapbox.local.js.");
    document.getElementById("lista").textContent =
        "Nie udało się uruchomić mapy. Sprawdź połączenie z internetem i publiczny token w mapbox.local.js.";
    document.getElementById("liczba").textContent = "Błąd mapy";
} else {
    mapboxgl.accessToken = window.MAPBOX_TOKEN;

    const mapa = new mapboxgl.Map({
        container: "mapa",
        style: "mapbox://styles/mapbox/standard",
        center: [21.0122, 52.2297],
        zoom: 13.1,
        pitch: 58,
        bearing: -17,
        antialias: true,
        config: {
            basemap: {
                lightPreset: "night",
                show3dObjects: true,
                theme: "monochrome",
            },
        },
    });
    mapa.addControl(
        new mapboxgl.NavigationControl({ visualizePitch: true }),
        "bottom-right",
    );

    const lista = document.getElementById("lista");
    const liczba = document.getElementById("liczba");
    const szukaj = document.getElementById("szukaj");
    const btnZgubione = document.getElementById("wybor-zgubione");
    const btnZnalezione = document.getElementById("wybor-znalezione");
    const btn2d = document.getElementById("tryb-2d");
    const btn3d = document.getElementById("tryb-3d");
    const filtry = document.getElementById("filtry");

    // Elementy lokalizacji
    const statusLokalizacji = document.getElementById("statusLokalizacji");
    const wspolrzedneLokalizacji = document.getElementById("wspolrzedneLokalizacji");
    const btnCentruj = document.getElementById("btnCentruj");
    const btnZgloszenie = document.getElementById("btnZgloszenie");
    
    // Elementy modala
    const modalZgloszenie = document.getElementById("modalZgloszenie");
    const formZgloszenie = document.getElementById("formZgloszenie");
    const btnZamknijModal = document.getElementById("btnZamknijModal");
    const btnAnuluj = document.getElementById("btnAnuluj");
    const zglLat = document.getElementById("zglLat");
    const zglLon = document.getElementById("zglLon");
    const zglLokalizacjaText = document.getElementById("zglLokalizacjaText");
    const zglMiasto = document.getElementById("zglMiasto");
    const zglData = document.getElementById("zglData");

    let zgloszenia = [];
    let wybranyTyp = "zgubione";
    let aktywneMarkery = [];
    let biezacaLokalizacja = { lat: null, lon: null, miasto: null };
    let markerUzytkownika = null;
    let edytowaneId = null;
    let poprzedniPrawyKlik = null;
    let numerOdswiezenia = 0;
    let ostatnieGeokodowanie = null;
    let numerGeokodowania = 0;

    function maLokalizacje() {
        return Number.isFinite(biezacaLokalizacja.lat) && Number.isFinite(biezacaLokalizacja.lon);
    }

    const ikonyKategorii = {
        zwierzeta: "01_zwierzeta_domowe.png",
        zwierze: "02_inne_zwierzeta.png",
        telefon: "03_telefony_i_smartfony.png",
        torebka: "04_torebki_i_plecaki.png",
        plecak: "05_plecaki_i_walizki.png",
        portfel: "06_portfele_i_portmonetki.png",
        rower: "07_rowery_i_hulajnogi.png",
        auto: "08_pojazdy.png",
        epapieros: "09_papierosy_elektroniczne.png",
        rolki: "10_rolki_i_lyzwy.png",
        klucze: "11_klucze.png",
        dokument: "12_dokumenty.png",
        komputer: "13_elektronika.png",
        biuteria: "14_bizuteria.png",
        okulary: "15_okulary.png",
        ubrania: "16_ubrania_i_obuwie.png",
        akcesoria: "17_akcesoria_mody.png",
        ksiazki: "18_ksiazki_i_czasopisma.png",
        sport: "19_artykuly_sportowe.png",
        instrument: "19_artykuly_sportowe.png",
        inne: "19_artykuly_sportowe.png",
    };

    const panelFiltrow = window.stworzFiltry
        ? window.stworzFiltry({
              form: document.getElementById("filterForm"),
              kategorie: Object.keys(ikonyKategorii),
              znajdzKategorie,
              onChange: odswiez,
          })
        : { pasuje: () => true };

    function tekstElement(znacznik, klasa, tekst) {
        const element = document.createElement(znacznik);
        if (klasa) element.className = klasa;
        element.textContent = tekst;
        return element;
    }

    function znajdzKategorie(item) {
        const nazwa = String(item.category ?? item.category_name ?? "")
            .toLocaleLowerCase("pl")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[\s_-]+/g, " ")
            .trim();
        const aliasy = {
            piesek: "zwierzeta",
            psy: "zwierzeta",
            pies: "zwierzeta",
            zwierzeta: "zwierzeta",
            zwierze: "zwierze",
            smartfon: "telefon",
            telefony: "telefon",
            torebki: "torebka",
            "torba damska": "torebka",
            plecaki: "plecak",
            portfele: "portfel",
            rowery: "rower",
            samochod: "auto",
            samochody: "auto",
            auta: "auto",
            pojazdy: "auto",
            "e papieros": "epapieros",
            "e papierosy": "epapieros",
            vape: "epapieros",
            rolka: "rolki",
            lyzwy: "rolki",
            klucz: "klucze",
            dokument: "dokument",
            dokumenty: "dokument",
            paszport: "dokument",
            biuteria: "biuteria",
            biuterja: "biuteria",
            bizuteria: "biuteria",
            komputer: "komputer",
            elektronika: "komputer",
            laptop: "komputer",
            "okulary sloneczne": "okulary",
            ubrania: "ubrania",
            ubranie: "ubrania",
            obuwie: "ubrania",
            buty: "ubrania",
            zegarek: "akcesoria",
            ksiazki: "ksiazki",
            ksiazka: "ksiazki",
            czasopisma: "ksiazki",
            "artykuly sportowe": "sport",
            sport: "sport",
            instrumenty: "instrument",
            instrument: "instrument",
            gitara: "instrument",
            inne: "inne",
        };
        return aliasy[nazwa] ?? nazwa;
    }

    // Funkcje obsługi lokalizacji
    function uaktualnijPanelLokalizacji() {
        if (maLokalizacje()) {
            statusLokalizacji.textContent = "Moja lokalizacja (na żywo)";
            wspolrzedneLokalizacji.innerHTML = `
                <span>Lat: ${biezacaLokalizacja.lat.toFixed(4)}</span>
                <span>Lon: ${biezacaLokalizacja.lon.toFixed(4)}</span>
            `;
            if (biezacaLokalizacja.miasto && !modalZgloszenie.classList.contains("pokazany")) {
                zglMiasto.value = biezacaLokalizacja.miasto;
            }
        } else {
            statusLokalizacji.textContent = "Lokalizacja niedostępna";
            wspolrzedneLokalizacji.innerHTML = `<span>Lat: --</span><span>Lon: --</span>`;
        }
    }

    function uaktualnijFormularz() {
        // Ustaw domyślne wartości selectów
        document.getElementById("zglTyp").value = "zgubione";
        document.getElementById("zglKategoria").value = "inne";
        
        // WAŻNE: Nie nadpisuj współrzędnych jeśli już są ustawione (np. z prawy klik)
        const juzMaWspolrzedne = zglLat.value && zglLon.value;
        
        if (!juzMaWspolrzedne && maLokalizacje()) {
            zglLat.value = biezacaLokalizacja.lat;
            zglLon.value = biezacaLokalizacja.lon;
            zglLokalizacjaText.textContent = `Moja lokalizacja: ${biezacaLokalizacja.lat.toFixed(4)}, ${biezacaLokalizacja.lon.toFixed(4)}`;
        }
        
        const teraz = new Date();
        teraz.setMinutes(teraz.getMinutes() - teraz.getTimezoneOffset());
        zglData.value = teraz.toISOString().slice(0, 16);
    }

    function pokazMarkerUzytkownika() {
        if (!maLokalizacje()) return;
        
        if (markerUzytkownika) markerUzytkownika.remove();
        
        const element = document.createElement("div");
        element.style.cssText = `
            width: 32px;
            height: 32px;
            background: radial-gradient(circle, #4285F4 0%, #2d5aa9 70%);
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            cursor: pointer;
        `;
        
        markerUzytkownika = new mapboxgl.Marker({ element })
            .setLngLat([biezacaLokalizacja.lon, biezacaLokalizacja.lat])
            .addTo(mapa);
    }

    function zainicjujLokalizacje() {
        if (!navigator.geolocation) {
            statusLokalizacji.textContent = "Lokalizacja niedostępna";
            return;
        }

        navigator.geolocation.watchPosition(
            (position) => {
                biezacaLokalizacja.lat = position.coords.latitude;
                biezacaLokalizacja.lon = position.coords.longitude;
                uaktualnijPanelLokalizacji();
                pokazMarkerUzytkownika();
                pobierzMiastoZLokalizacji();
            },
            (error) => {
                console.warn("Błąd lokalizacji:", error);
                statusLokalizacji.textContent = "Brak dostępu do lokalizacji";
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    }

    function pobierzMiastoZLokalizacji() {
        if (!maLokalizacje()) return;
        const { lat, lon } = biezacaLokalizacja;
        if (ostatnieGeokodowanie &&
            Math.abs(ostatnieGeokodowanie.lat - lat) < 0.01 &&
            Math.abs(ostatnieGeokodowanie.lon - lon) < 0.01) return;
        ostatnieGeokodowanie = { lat, lon };
        biezacaLokalizacja.miasto = null;
        const numer = ++numerGeokodowania;
        miastoZeWspolrzednych(lat, lon)
            .then((miasto) => {
                if (numer !== numerGeokodowania) return;
                biezacaLokalizacja.miasto = miasto;
                uaktualnijPanelLokalizacji();
            })
            .catch((err) => console.warn("Nie udało się pobrać miasta:", err));
    }

    async function miastoZeWspolrzednych(lat, lon) {
        const odpowiedz = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
        );
        if (!odpowiedz.ok) throw new Error(`HTTP ${odpowiedz.status}`);
        const { address } = await odpowiedz.json();
        return address?.city || address?.town || address?.village || null;
    }

    // Obsługa przycisków lokalizacji
    btnCentruj.addEventListener("click", () => {
        if (maLokalizacje()) {
            mapa.flyTo({
                center: [biezacaLokalizacja.lon, biezacaLokalizacja.lat],
                zoom: 16,
                essential: true,
            });
        }
    });

    function przygotujNoweZgloszenie() {
        edytowaneId = null;
        formZgloszenie.reset();
        document.getElementById("modalTytul").textContent = "Dodaj zgłoszenie";
        document.getElementById("zglZapisz").textContent = "Dodaj zgłoszenie";
        zglLokalizacjaText.textContent = "Lokalizacja: --";
    }

    function wymagajKonta() {
        if (window.kontoApi.uzytkownik()) return true;
        window.kontoApi.wymagajLogowania("Zaloguj się, aby dodać zgłoszenie.");
        return false;
    }

    btnZgloszenie.addEventListener("click", () => {
        if (!wymagajKonta()) return;
        przygotujNoweZgloszenie();
        if (biezacaLokalizacja.miasto) zglMiasto.value = biezacaLokalizacja.miasto;
        uaktualnijFormularz();
        modalZgloszenie.classList.add("pokazany");
    });

    mapa.on("contextmenu", (e) => {
        e.preventDefault();
        e.originalEvent?.preventDefault();
        const teraz = Date.now();
        const poprzedni = poprzedniPrawyKlik;
        poprzedniPrawyKlik = { czas: teraz, x: e.point.x, y: e.point.y };
        if (!poprzedni || teraz - poprzedni.czas > 500 ||
            Math.hypot(e.point.x - poprzedni.x, e.point.y - poprzedni.y) > 10) return;
        poprzedniPrawyKlik = null;
        if (!wymagajKonta()) return;

        const { lng, lat } = e.lngLat;
        przygotujNoweZgloszenie();
        zglLat.value = String(lat);
        zglLon.value = String(lng);
        zglLokalizacjaText.textContent = `📍 ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
        uaktualnijFormularz();
        modalZgloszenie.classList.add("pokazany");

        miastoZeWspolrzednych(lat, lng)
            .then((miasto) => {
                if (edytowaneId === null && zglLat.value === String(lat) &&
                    zglLon.value === String(lng) && !zglMiasto.value) {
                    zglMiasto.value = miasto ?? "";
                }
            })
            .catch((err) => {
                console.warn("Błąd reverse geocoding:", err);
                window.kontoApi.powiadom("Nie udało się ustalić miasta. Wpisz je ręcznie.");
            });
    });

    function zamknijModal() {
        modalZgloszenie.classList.remove("pokazany");
    }

    btnZamknijModal.addEventListener("click", zamknijModal);
    btnAnuluj.addEventListener("click", zamknijModal);
    modalZgloszenie.addEventListener("click", (e) => {
        if (e.target === modalZgloszenie) zamknijModal();
    });

    formZgloszenie.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const dane = {
            type: document.getElementById("zglTyp").value,
            category: document.getElementById("zglKategoria").value,
            title: document.getElementById("zglTytul").value,
            description: document.getElementById("zglOpis").value,
            date: document.getElementById("zglData").value,
            city: document.getElementById("zglMiasto").value,
            latitude: parseFloat(document.getElementById("zglLat").value),
            longitude: parseFloat(document.getElementById("zglLon").value),
        };

        if (!Number.isFinite(dane.latitude) || !Number.isFinite(dane.longitude) ||
            Math.abs(dane.latitude) > 90 || Math.abs(dane.longitude) > 180) {
            window.kontoApi.powiadom("Wybierz lokalizację na mapie lub udostępnij swoją lokalizację.");
            return;
        }

        if (!wymagajKonta()) return;

        const zapisz = document.getElementById("zglZapisz");
        if (zapisz.disabled) return;
        zapisz.disabled = true;
        const id = edytowaneId;
        try {
            await window.api(id === null ? "listings" : `listings/${id}`, {
                method: id === null ? "POST" : "PUT",
                body: dane,
            });
        } catch (err) {
            console.error("Błąd zapisu zgłoszenia:", err);
            window.kontoApi.powiadom(`Nie udało się zapisać zgłoszenia. ${err.message}`);
            return;
        } finally {
            zapisz.disabled = false;
        }

        window.kontoApi.powiadom(id === null ? "Zgłoszenie dodane." : "Zgłoszenie zaktualizowane.");
        edytowaneId = null;
        wybranyTyp = dane.type;
        formZgloszenie.reset();
        zamknijModal();
        
        // Przeładuj zgłoszenia
        pobierzZgloszenia();
    });

    window.zarzadzajMapa = {
        pokaz(item) {
            wybranyTyp = item.type;
            odswiez();
            mapa.flyTo({ center: [item.longitude, item.latitude], zoom: Math.max(mapa.getZoom(), 15.5), essential: true });
        },
        edytuj(item) {
            if (!item.mine) {
                window.kontoApi.powiadom("Nie możesz edytować tego zgłoszenia.");
                return;
            }
            przygotujNoweZgloszenie();
            edytowaneId = item.id;
            document.getElementById("modalTytul").textContent = "Edytuj zgłoszenie";
            document.getElementById("zglZapisz").textContent = "Zapisz zmiany";
            document.getElementById("zglTyp").value = item.type;
            document.getElementById("zglKategoria").value = item.category;
            document.getElementById("zglTytul").value = item.title;
            document.getElementById("zglOpis").value = item.description;
            zglData.value = item.date.length === 10 ? `${item.date}T00:00` : item.date.slice(0, 16);
            zglMiasto.value = item.city;
            zglLat.value = item.latitude;
            zglLon.value = item.longitude;
            zglLokalizacjaText.textContent = `📍 ${item.latitude}, ${item.longitude}`;
            modalZgloszenie.classList.add("pokazany");
        },
        odswiez() { void pobierzZgloszenia(); },
    };
    window.addEventListener("konto-zmienione", () => {
        edytowaneId = null;
        modalZgloszenie.classList.remove("pokazany");
        void pobierzZgloszenia();
    });

    function sciezkaIkony(item) {
        const plik = ikonyKategorii[znajdzKategorie(item)];
        return plik ? `assets/markery/${plik}` : null;
    }

    function stworzMarker(item) {
        const wrapper = document.createElement("div");
        const adres = sciezkaIkony(item);

        if (adres) {
            wrapper.className = "pinezka-3d";
            const obrazek = document.createElement("img");
            obrazek.src = adres;
            obrazek.alt = "";
            obrazek.draggable = false;
            wrapper.append(obrazek);

            const status = tekstElement(
                "span",
                `typ-punktu ${item.type}`,
                item.type === "zgubione" ? "!" : "✓",
            );
            wrapper.append(status);
        } else {
            wrapper.className = "pinezka-zapasowa";
            wrapper.append(tekstElement("span", "", "?"));
        }

        wrapper.setAttribute("aria-label", `${item.title}, ${item.type}`);
        return wrapper;
    }

    function daneDoPokazania() {
        const tekst = szukaj.value.trim().toLocaleLowerCase("pl");
        return zgloszenia.filter(
            (item) => {
                // Filtruj po typie
                if (item.type !== wybranyTyp) return false;
                
                // Filtruj po kategoriach (jeśli są zaznaczone)
                if (!panelFiltrow.pasuje(item)) return false;
                
                // Jeśli szukaj jest pusty - pokaż wszystkie
                if (!tekst) return true;
                
                // Szukaj w polach
                return [
                    item.title,
                    item.description,
                    item.city,
                    item.category ?? "",
                    item.category_name,
                ].some((wartosc) =>
                    String(wartosc || "").toLocaleLowerCase("pl").includes(tekst),
                );
            }
        );
    }

    function pokazPunkt(item, marker) {
        mapa.flyTo({
            center: [item.longitude, item.latitude],
            zoom: Math.max(mapa.getZoom(), 15.5),
            essential: true,
        });
        if (!marker.getPopup().isOpen()) marker.togglePopup();
    }

    function odswiez() {
        aktywneMarkery.forEach(({ marker }) => marker.remove());
        aktywneMarkery = [];
        lista.replaceChildren();

        btnZgubione.classList.toggle("aktywny", wybranyTyp === "zgubione");
        btnZnalezione.classList.toggle("aktywny", wybranyTyp === "znalezione");
        btnZgubione.setAttribute(
            "aria-pressed",
            String(wybranyTyp === "zgubione"),
        );
        btnZnalezione.setAttribute(
            "aria-pressed",
            String(wybranyTyp === "znalezione"),
        );
        document.getElementById("tytul-listy").textContent =
            wybranyTyp === "zgubione"
                ? "Zgubione przedmioty"
                : "Znalezione przedmioty";

        const dane = daneDoPokazania();
        liczba.textContent = `${dane.length} zgłoszeń`;
        if (!dane.length) {
            lista.append(
                tekstElement(
                    "p",
                    "pusto",
                    "Brak zgłoszeń pasujących do wyszukiwania.",
                ),
            );
        }

        dane.forEach((item) => {
            const elementMarkera = stworzMarker(item);
            const popup = document.createElement("div");

            popup.append(
                tekstElement("div", "popup-typ", item.type),
                tekstElement("h3", "popup-tytul", item.title),
                tekstElement(
                    "div",
                    "popup-kategoria",
                    `Kategoria: ${item.category_name ?? item.category ?? "Inne"}`,
                ),
                tekstElement("p", "popup-opis", item.description),
                tekstElement(
                    "div",
                    "popup-meta",
                    `${item.city} · ${item.date.replace("T", " ")}`,
                ),
            );

            if (!item.mine) {
                const btnNapisz = tekstElement("button", "popup-btn-chat", "Wyślij wiadomość");
                btnNapisz.type = "button";
                btnNapisz.addEventListener("click", () => window.otworzCzatDoUzytkownika?.(item));
                popup.append(btnNapisz);
            }

            const marker = new mapboxgl.Marker({
                element: elementMarkera,
                anchor: "bottom",
            })
                .setLngLat([item.longitude, item.latitude])
                .setPopup(new mapboxgl.Popup().setDOMContent(popup))
                .addTo(mapa);
            aktywneMarkery.push({ item, marker });

            const wiersz = document.createElement("button");
            wiersz.type = "button";
            wiersz.className = "ogloszenie";

            const ikona = tekstElement("span", "miniatura", "");
            const miniatura = sciezkaIkony(item);
            if (miniatura) {
                const obraz = document.createElement("img");
                obraz.src = miniatura;
                obraz.alt = "";
                ikona.append(obraz);
            } else {
                ikona.textContent = "📍";
            }

            const szczegoly = tekstElement("div", "dane", "");
            szczegoly.append(
                tekstElement("div", "nazwa", item.title),
                tekstElement("p", "opis", item.description),
                tekstElement(
                    "div",
                    "szczegoly",
                    `${item.date.replace("T", " ")} · ${item.city}`,
                ),
            );
            wiersz.append(ikona, szczegoly);
            wiersz.addEventListener("click", () => {
                document
                    .querySelectorAll(".ogloszenie")
                    .forEach((element) => element.classList.remove("wybrane"));
                wiersz.classList.add("wybrane");
                pokazPunkt(item, marker);
            });
            lista.append(wiersz);
        });
    }

    async function pobierzZgloszenia() {
        const numer = ++numerOdswiezenia;
        try {
            const dane = await window.api("listings");
            if (numer !== numerOdswiezenia) return;
            zgloszenia = dane;
            odswiez();
        } catch (error) {
            if (numer !== numerOdswiezenia) return;
            console.error("Błąd ładowania ogłoszeń:", error);
            liczba.textContent = "Błąd wczytywania";
            lista.replaceChildren(
                tekstElement(
                    "p",
                    "pusto",
                    "Nie udało się wczytać zgłoszeń. Uruchom stronę przez backend (dotnet run) i przeładuj.",
                ),
            );
        }
    }

    btnZgubione.addEventListener("click", () => {
        wybranyTyp = "zgubione";
        odswiez();
    });
    btnZnalezione.addEventListener("click", () => {
        wybranyTyp = "znalezione";
        odswiez();
    });

    szukaj.addEventListener("input", odswiez);

    filtry.addEventListener("click", () => {
        const panel = document.getElementById("setFiltry");
        const pokaz = panel.hidden;
        panel.hidden = !pokaz;
        lista.hidden = pokaz;
    });

    btn2d.addEventListener("click", () => {
        mapa.easeTo({ pitch: 0, bearing: 0, duration: 650 });
        btn2d.classList.add("aktywny");
        btn3d.classList.remove("aktywny");
    });

    btn3d.addEventListener("click", () => {
        mapa.easeTo({ pitch: 58, bearing: -17, duration: 650 });
        btn3d.classList.add("aktywny");
        btn2d.classList.remove("aktywny");
    });

    lista.textContent = "Wczytywanie zgłoszeń...";
    
    // Inicjalizuj lokalizację
    zainicjujLokalizacje();
    
    // Wczytaj zgłoszenia
    void pobierzZgloszenia();
}
