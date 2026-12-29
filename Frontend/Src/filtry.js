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
            <div class="kategorie-siatka">
                ${kategorie.map((k) => `
                    <label class="kategoria-checkbox">
                        <input type="checkbox" name="category" value="${k}">
                        <span>${k}</span>
                    </label>
                `).join("")}
            </div>
        </fieldset>
        <label>Województwo
            <select name="voivodeship">
                <option value="">Wszystkie województwa</option>
                ${WOJEWODZTWA.map((w) => `<option>${w}</option>`).join("")}
            </select>
        </label>
        <label>Miasto
            <input type="text" name="city" placeholder="np. Warszawa, Kraków...">
        </label>
        <label>Ulica (wymaga miasta)
            <input type="text" name="street" placeholder="np. Marszałkowska, Grodzka...">
        </label>
        <label>Promień od ulicy
            <select name="radius">
                <option value="0.5">500 m</option>
                <option value="1" selected>1 km</option>
                <option value="3">3 km</option>
                <option value="10">10 km</option>
            </select>
        </label>
        <label>Data od
            <input type="date" name="from">
        </label>
        <label>Data do
            <input type="date" name="to">
        </label>
        <p class="filtr-komunikat" role="status" aria-live="polite"></p>
        <button type="reset">Wyczyść filtry</button>
    `;

    const komunikat = form.querySelector(".filtr-komunikat");
    let punkt = null;
    let numerZapytania = 0;

    const norm = (t) =>
        String(t ?? "")
            .toLocaleLowerCase("pl")
            .replace(/ł/g, "l")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();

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
                punkt = null;
                onChange();
                return;
            }

            komunikat.textContent = "Wyszukiwanie ulicy...";

            try {
                const q = encodeURIComponent(`${street.value}, ${city.value}, Poland`);
                const res = await fetch(
                    `https://api.mapbox.com/search/geocode/v6/forward?q=${q}&limit=1&access_token=${window.MAPBOX_TOKEN}`,
                );
                
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                
                const dane = await res.json();
                if (numer !== numerZapytania) return;
                nowyPunkt = dane.features[0]?.geometry.coordinates ?? null;
                
                if (!nowyPunkt) {
                    komunikat.textContent = "Nie znaleziono takiej ulicy. Spróbuj inną nazwę.";
                } else {
                    komunikat.textContent = "Ulica znaleziona!";
                }
            } catch (error) {
                if (numer !== numerZapytania) return;
                console.error("Błąd geokodowania:", error);
                komunikat.textContent = "Nie udało się wyszukać ulicy. Sprawdź połączenie.";
            }
        }

        if (numer !== numerZapytania) return;
        punkt = nowyPunkt;
        onChange();
    }

    // Debounce dla zmiany filtrów
    let debounceTimer;
    function debounceZastosuj() {
        numerZapytania++;
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(zastosuj, 300);
    }

    form.addEventListener("change", debounceZastosuj);
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener("reset", () => {
        numerZapytania++;
        clearTimeout(debounceTimer);
        setTimeout(() => {
            punkt = null;
            komunikat.textContent = "";
            onChange();
        }, 0);
    });

    return {
        pasuje(item) {
            const f = form.elements;
            const zaznaczone = [...form.querySelectorAll('[name="category"]:checked')]
                .map((c) => c.value);
            const data = dataIso(item.date);
            const kategoria = znajdzKategorie(item);

            // Filtrowanie po kategorii
            if (zaznaczone.length > 0) {
                if (!zaznaczone.includes(kategoria)) return false;
            }

            // Filtrowanie po województwie (z fallback na miasto)
            if (f.voivodeship.value) {
                const voivode = norm(item.voivodeship ?? "");
                const selectedVoiv = norm(f.voivodeship.value);
                if (voivode !== selectedVoiv) return false;
            }

            // Filtrowanie po mieście
            if (f.city.value.trim()) {
                const cityNorm = norm(item.city ?? "");
                const searchCity = norm(f.city.value);
                if (!cityNorm.includes(searchCity) && searchCity !== cityNorm) {
                    return false;
                }
            }

            // Filtrowanie po dacie od
            if (f.from.value) {
                if (!data || data < f.from.value) return false;
            }

            // Filtrowanie po dacie do
            if (f.to.value) {
                if (!data || data > f.to.value) return false;
            }

            // Filtrowanie po odległości od ulicy
            if (punkt) {
                if (item.longitude == null || item.latitude == null ||
                    item.longitude === "" || item.latitude === "" ||
                    !Number.isFinite(Number(item.longitude)) || !Number.isFinite(Number(item.latitude))) return false;
                const dist = odlegloscKm(punkt, item.longitude, item.latitude);
                if (dist > Number(f.radius.value)) return false;
            }

            return true;
        },
    };
};
