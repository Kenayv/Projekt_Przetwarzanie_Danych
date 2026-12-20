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

    let zgloszenia = [];
    let wybranyTyp = "zgubione";
    let aktywneMarkery = [];

    const ikonyKategorii = {
        pies: "pies.png",
        telefon: "telefon.png",
        torebka: "torebka.png",
        plecak: "plecak.png",
        portfel: "portfel.png",
        rower: "rower.png",
        auto: "auto.png",
        epapieros: "epapieros.png",
        rolki: "rolki.png",
    };

    const panelFiltrow = window.stworzFiltry({
        form: document.getElementById("filterForm"),
        kategorie: Object.keys(ikonyKategorii),
        znajdzKategorie,
        onChange: odswiez,
    });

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
            piesek: "pies",
            psy: "pies",
            zwierzeta: "pies",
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
            "e papieros": "epapieros",
            "e papierosy": "epapieros",
            vape: "epapieros",
            rolka: "rolki",
        };
        return aliasy[nazwa] ?? nazwa;
    }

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
            (item) =>
                item.type === wybranyTyp &&
                panelFiltrow.pasuje(item) &&
                [
                    item.title,
                    item.description,
                    item.city,
                    item.category ?? item.category_name ?? "",
                ].some((wartosc) =>
                    String(wartosc).toLocaleLowerCase("pl").includes(tekst),
                ),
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

            const btnNapisz = document.createElement("button");
            btnNapisz.type = "button";
            btnNapisz.className = "popup-btn-chat";
            btnNapisz.textContent = "Wyślij wiadomość";
            btnNapisz.addEventListener("click", () => {
                if (window.otworzCzatDoUzytkownika) {
                    window.otworzCzatDoUzytkownika(item);
                }
            });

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
                    `${item.city} · ${item.date}`,
                ),
                btnNapisz,
            );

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
                    `${item.date} · ${item.city}`,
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
        try {
            const odpowiedz = await fetch("zgloszenia.json");
            if (!odpowiedz.ok) {
                throw new Error(`HTTP ${odpowiedz.status}`);
            }

            const dane = await odpowiedz.json();
            if (!Array.isArray(dane)) {
                throw new TypeError("Plik zgloszenia.json musi zawierać tablicę.");
            }

            zgloszenia = dane;
            odswiez();
        } catch (error) {
            console.error("Nie udało się wczytać zgloszenia.json:", error);
            liczba.textContent = "Błąd wczytywania";
            lista.replaceChildren(
                tekstElement(
                    "p",
                    "pusto",
                    "Nie udało się wczytać zgłoszeń. Sprawdź plik zgloszenia.json.",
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
    void pobierzZgloszenia();
}