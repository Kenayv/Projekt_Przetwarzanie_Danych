"use strict";

(() => {
    const widget = document.getElementById("chatWidget");
    const pole = document.getElementById("message");
    const obszar = document.getElementById("messageArea");
    const wyslij = document.querySelector("#chatForm button");
    let rozmowy = [];
    let aktywna = null;
    let podpisListy = "";
    let podpisWatku = "";
    let sesja = 0;

    function blad(error) {
        console.error("Błąd czatu:", error);
        window.kontoApi.powiadom(error.message);
    }

    function wymagajKonta() {
        if (window.kontoApi.uzytkownik()) return true;
        window.kontoApi.wymagajLogowania("Zaloguj się, aby wysłać wiadomość.");
        return false;
    }

    function ustawListe(nowe) {
        rozmowy = nowe;
        document.getElementById("nawigacja-nowe").hidden = !rozmowy.some((r) => r.unread);
        const podpis = JSON.stringify(rozmowy);
        if (podpis === podpisListy) return;
        podpisListy = podpis;
        window.dispatchEvent(new Event("wiadomosci-zmienione"));
    }

    async function odswiez() {
        if (!window.kontoApi.uzytkownik()) return ustawListe([]);
        const numer = sesja;
        const [serwer, archiwum] = await Promise.all([window.api("messages"), window.api("archive")]);
        if (numer !== sesja) return;
        ustawListe([
            ...serwer.map((r) => ({ ...r, id: `${r.listingId}/${r.userId}` })),
            ...archiwum.map((a) => ({ id: `archiwum/${a.id}`, archiwumId: a.id, title: a.title, messages: a.messages })),
        ]);
    }

    function rysuj(wiadomosci, informacja) {
        const podpis = JSON.stringify([informacja, wiadomosci]);
        if (podpis === podpisWatku) return;
        podpisWatku = podpis;
        obszar.replaceChildren();
        if (informacja) {
            const element = document.createElement("p");
            element.textContent = informacja;
            obszar.append(element);
        }
        wiadomosci.forEach((w) => {
            const element = document.createElement("p");
            element.className = w.mine ? "message message-own" : "message";
            element.textContent = w.text;
            obszar.append(element);
        });
        obszar.scrollTop = obszar.scrollHeight;
    }

    async function wczytajWatek() {
        const watek = aktywna;
        if (!watek || watek.archiwum || widget.classList.contains("chat-hidden")) return;
        const wiadomosci = await window.api(`messages/${watek.id}`);
        if (watek !== aktywna) return;
        rysuj(wiadomosci);
        if (rozmowy.some((r) => r.id === watek.id && r.unread) && document.visibilityState === "visible") {
            await window.api(`messages/${watek.id}/read`, { method: "POST" });
            await odswiez();
        }
    }

    function otworz(item) {
        if (!wymagajKonta()) return false;
        let watek;
        if (item.rozmowaId) {
            const rozmowa = rozmowy.find((r) => r.id === item.rozmowaId);
            if (!rozmowa) return false;
            watek = {
                id: rozmowa.id,
                archiwum: rozmowa.messages,
                name: rozmowa.messages ? "Archiwum rozmowy" : rozmowa.name,
                title: rozmowa.title,
            };
        } else {
            if (item.mine) {
                window.kontoApi.powiadom("Nie możesz wysłać wiadomości do własnego zgłoszenia.");
                return false;
            }
            if (!item.canMessage) {
                window.kontoApi.powiadom("To przykładowe zgłoszenie — nie ma autora, do którego można napisać.");
                return false;
            }
            watek = { id: `${item.id}/${item.ownerId}`, name: item.ownerName, title: item.title };
        }

        aktywna = watek;
        podpisWatku = "";
        obszar.replaceChildren();
        pole.value = "";
        document.getElementById("chatTitle").textContent = watek.name;
        document.getElementById("chatSubtitle").textContent = watek.title;
        pole.disabled = wyslij.disabled = Boolean(watek.archiwum);
        widget.classList.remove("chat-hidden");
        if (watek.archiwum) {
            rysuj(watek.archiwum, "Archiwum przeniesione z przeglądarki (tylko do odczytu).");
        } else {
            void wczytajWatek().catch(blad);
            pole.focus();
        }
        return true;
    }

    async function usun(id) {
        const rozmowa = rozmowy.find((r) => r.id === id);
        if (!rozmowa) throw new Error("Nie znaleziono rozmowy.");
        await window.api(rozmowa.messages ? `archive/${rozmowa.archiwumId}` : `messages/${id}`, { method: "DELETE" });
        if (aktywna?.id === id) zamknij();
        await odswiez();
    }

    function zamknij() {
        widget.classList.add("chat-hidden");
        aktywna = null;
        pole.value = "";
    }

    window.czaty = { lista: () => rozmowy, otworz, usun, odswiez: () => void odswiez().catch(blad) };
    window.otworzCzatDoUzytkownika = otworz;
    document.getElementById("chatMinimize").addEventListener("click", zamknij);
    pole.addEventListener("focus", wymagajKonta);
    document.getElementById("chatForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!wymagajKonta()) return;
        const tekst = pole.value.trim();
        const watek = aktywna;
        if (!tekst || !watek || watek.archiwum || wyslij.disabled) return;
        wyslij.disabled = true;
        try {
            await window.api(`messages/${watek.id}`, { method: "POST", body: { content: tekst } });
            if (watek === aktywna) pole.value = "";
            await odswiez();
            await wczytajWatek();
        } catch (error) {
            blad(error);
        } finally {
            wyslij.disabled = Boolean(aktywna?.archiwum);
        }
    });

    async function sprawdzNowe() {
        if (document.visibilityState !== "visible" || !window.kontoApi.uzytkownik()) return;
        try {
            await odswiez();
            await wczytajWatek();
        } catch (error) {
            // Bez powiadomień przy odpytywaniu w tle, żeby nie powtarzać ich co kilka sekund.
            console.warn("Nie udało się sprawdzić wiadomości:", error);
        }
    }

    window.addEventListener("konto-zmienione", () => {
        sesja++;
        zamknij();
        obszar.replaceChildren();
        ustawListe([]);
        void odswiez().catch(blad);
    });
    document.addEventListener("visibilitychange", () => void sprawdzNowe());
    setInterval(sprawdzNowe, 5000);
})();
