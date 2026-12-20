"use strict";

window.stworzFiltry = function ({ form, kategorie, znajdzKategorie, onChange }) {
    const WOJEWODZTWA = [
        "dolnośląskie", "kujawsko-pomorskie", "lubelskie", "lubuskie",
        "łódzkie", "małopolskie", "mazowieckie", "opolskie",
        "podkarpackie", "podlaskie", "pomorskie", "śląskie",
        "świętokrzyskie", "warmińsko-mazurskie", "wielkopolskie",
        "zachodniopomorskie",
    ];

    form.innerHTML = `
        <fieldset>
            <legend>Kategoria</legend>
            ${kategorie.map((k) => `<label><input type="checkbox" name="category" value="${k}"> ${k}</label>`).join("")}
        </fieldset>
        <label>Województwo
            <select name="voivodeship">
                <option value="">Wszystkie</option>
                ${WOJEWODZTWA.map((w) => `<option>${w}</option>`).join("")}
            </select>
        </label>
        <label>Miasto <input type="text" name="city"></label>
        <label>Ulica (wymaga miasta) <input type="text" name="street"></label>
        <label>Promień od ulicy
            <select name="radius">
                <option value="0.5">500 m</option>
                <option value="1" selected>1 km</option>
                <option value="3">3 km</option>
                <option value="10">10 km</option>
            </select>
        </label>
        <label>Data od <input type="date" name="from"></label>
        <label>Data do <input type="date" name="to"></label>
        <p class="filtr-komunikat" role="status"></p>
        <button type="reset">Wyczyść filtry</button>
    `;

    const komunikat = form.querySelector(".filtr-komunikat");
    let punkt = null; // [lng, lat] wybranej ulicy
    let numerZapytania = 0;

    const norm = (t) =>
        String(t ?? "")
            .toLocaleLowerCase("pl")
            .replace(/ł/g, "l")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();

    // obsługuje RRRR-MM-DD oraz DD.MM.RRRR
    const dataIso = (d) => {
        const m = String(d).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);
        return m
            ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`
            : String(d).slice(0, 10);
    };

    function odlegloscKm([lng1, lat1], lng2, lat2) {
        const rad = (x) => (x * Math.PI) / 180;
        const a =
            Math.sin(rad(lat2 - lat1) / 2) ** 2 +
            Math.cos(rad(lat1)) * Math.cos(rad(lat2)) *
            Math.sin(rad(lng2 - lng1) / 2) ** 2;
        return 12742 * Math.asin(Math.sqrt(a));
    }

    async function zastosuj() {
        const numer = ++numerZapytania;
        const { city, street } = form.elements;
        let nowyPunkt = null;
        komunikat.textContent = "";

        if (street.value.trim()) {
            if (!city.value.trim()) {
                komunikat.textContent = "Podaj miasto, aby szukać po ulicy.";
            } else {
                try {
                    const q = encodeURIComponent(`${street.value}, ${city.value}`);
                    const res = await fetch(
                        `https://api.mapbox.com/search/geocode/v6/forward?q=${q}&limit=1&access_token=${window.MAPBOX_TOKEN}`,
                    );
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    const dane = await res.json();
                    nowyPunkt = dane.features[0]?.geometry.coordinates ?? null;
                    if (!nowyPunkt) komunikat.textContent = "Nie znaleziono takiej ulicy.";
                } catch (error) {
                    console.error("Błąd geokodowania:", error);
                    komunikat.textContent = "Nie udało się wyszukać ulicy. Spróbuj ponownie.";
                }
            }
        }

        if (numer !== numerZapytania) return; // jest już nowsze zapytanie
        punkt = nowyPunkt;
        onChange();
    }

    form.addEventListener("change", zastosuj);
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener("reset", () => setTimeout(zastosuj));

    return {
        pasuje(item) {
            const f = form.elements;
            const zaznaczone = [...form.querySelectorAll('[name="category"]:checked')]
                .map((c) => c.value);
            const data = dataIso(item.date);

            if (zaznaczone.length && !zaznaczone.includes(znajdzKategorie(item))) return false;
            if (f.voivodeship.value && norm(item.voivodeship) !== norm(f.voivodeship.value)) return false;
            if (f.city.value.trim() && !norm(item.city).includes(norm(f.city.value))) return false;
            if (f.from.value && data < f.from.value) return false;
            if (f.to.value && data > f.to.value) return false;
            if (punkt && odlegloscKm(punkt, item.longitude, item.latitude) > Number(f.radius.value)) return false;
            return true;
        },
    };
};
