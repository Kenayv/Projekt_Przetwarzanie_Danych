"use strict";

// Jednorazowe przeniesienie danych zapisanych wcześniej w przeglądarce do bazy.
(() => {
    function odczytaj(klucz) {
        const dane = JSON.parse(localStorage.getItem(klucz) || "[]");
        return Array.isArray(dane) ? dane : [];
    }

    function zgloszeniaDoImportu(email) {
        const bezAutora = !localStorage.getItem("zguba_import_anonimowe");
        return odczytaj("wszystkie_zgloszenia")
            .filter((z) => z.owner === email || (!z.owner && bezAutora))
            .map((z) => ({
                key: String(z.id || `${z.title}|${z.date}`),
                type: z.type,
                category: z.category === "książki" ? "ksiazki" : z.category,
                title: z.title,
                description: z.description,
                date: z.date,
                city: z.city,
                latitude: z.latitude,
                longitude: z.longitude,
            }));
    }

    function rozmowyDoImportu(email) {
        const rozmowy = [];
        for (const rozmowa of odczytaj("zguba_rozmowy_v2")) {
            const stan = rozmowa.stany?.find((s) => s.email === email);
            if (!stan) continue;
            rozmowy.push({
                key: rozmowa.id,
                title: rozmowa.title,
                messages: rozmowa.wiadomosci.slice(stan.ukryte)
                    .map((w) => ({ mine: w.sender === email, text: w.text })),
            });
        }
        // Najstarszy format, jeśli nie został jeszcze przeniesiony do zguba_rozmowy_v2.
        const adres = encodeURIComponent(email);
        if (!localStorage.getItem(`zguba_czaty_migracja_${adres}`)) {
            for (const czat of odczytaj(`zguba_czaty_${adres}`)) {
                rozmowy.push({
                    key: `archiwum:${adres}:${czat.pokoj}`,
                    title: czat.title,
                    messages: odczytaj(`zguba_chat_uzytkownik_${adres}_${czat.pokoj}`)
                        .map((w) => ({ mine: Boolean(w.moja), text: w.tekst })),
                });
            }
        }
        return rozmowy.filter((r) => r.messages.length);
    }

    window.addEventListener("zalogowano", async (event) => {
        const email = event.detail;
        const znacznik = `zguba_import_${email}`;
        try {
            if (localStorage.getItem(znacznik)) return;
            const listings = zgloszeniaDoImportu(email);
            const chats = rozmowyDoImportu(email);
            if (!listings.length && !chats.length) return;
            if (!confirm(`W tej przeglądarce są starsze dane (zgłoszenia: ${listings.length}, rozmowy: ${chats.length}). ` +
                `Przenieść je do bazy na konto ${email}?`)) return;

            const wynik = await window.api("import", { method: "POST", body: { listings, chats } });
            localStorage.setItem(znacznik, "1");
            if (listings.length) localStorage.setItem("zguba_import_anonimowe", "1");
            window.kontoApi.powiadom(
                `Przeniesiono zgłoszenia: ${wynik.listings}, rozmowy: ${wynik.chats}, pominięto: ${wynik.skipped}.`);
            window.zarzadzajMapa?.odswiez();
            window.czaty?.odswiez();
        } catch (error) {
            console.error("Błąd importu:", error);
            window.kontoApi.powiadom(`Nie udało się przenieść starych danych. ${error.message}`);
        }
    });
})();
