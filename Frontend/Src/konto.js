"use strict";

(() => {
    const $ = (id) => document.getElementById(id);
    const modal = $("modalKonto");
    const panel = $("modalZarzadzanie");
    const ustawienia = $("modalUstawienia");
    const form = $("formKonto");
    const email = $("kontoEmail");
    const haslo = $("kontoHaslo");
    const powtorz = $("kontoPowtorz");
    const motyw = $("ustawieniaMotyw");
    const ciemnySystem = window.matchMedia("(prefers-color-scheme: dark)");
    let konto = null;
    let tryb = "logowanie";
    let timer;
    let aktywnaLista = null;
    let numerListy = 0;

    function uzytkownik() {
        return konto?.email || null;
    }

    function powiadom(tekst) {
        const element = $("powiadomienie");
        element.textContent = tekst;
        element.hidden = false;
        clearTimeout(timer);
        timer = setTimeout(() => { element.hidden = true; }, 5000);
    }

    function pokazBlad(error) {
        console.error(error);
        powiadom(error.message);
    }

    function zastosujMotyw() {
        const wybrany = konto?.theme || "light";
        const ciemny = wybrany === "dark" || (wybrany === "system" && ciemnySystem.matches);
        document.documentElement.dataset.theme = ciemny ? "dark" : "light";
    }

    function pokazKonto(wybranyTryb) {
        tryb = wybranyTryb;
        form.reset();
        $("kontoKomunikat").textContent = "";
        $("kontoTytul").textContent = tryb === "rejestracja" ? "Rejestracja" : tryb === "reset" ? "Odzyskiwanie hasła" : "Logowanie";
        $("kontoSubmit").textContent = tryb === "rejestracja" ? "Zarejestruj się" : tryb === "reset" ? "Odzyskaj hasło" : "Zaloguj się";
        $("grupaHaslo").hidden = tryb === "reset";
        $("grupaPowtorz").hidden = tryb !== "rejestracja";
        haslo.required = tryb !== "reset";
        powtorz.required = tryb === "rejestracja";
        haslo.autocomplete = tryb === "rejestracja" ? "new-password" : "current-password";
        $("przypomnijHaslo").hidden = tryb !== "logowanie";
        modal.classList.add("pokazany");
        email.focus();
    }

    function ustawKonto(nowe) {
        const zmiana = konto?.id !== nowe?.id;
        konto = nowe;
        zastosujMotyw();
        if (!zmiana) return;
        const aktualny = uzytkownik();
        $("konto-gosc").hidden = Boolean(aktualny);
        $("konto-menu").hidden = !aktualny;
        $("nawigacja-konto").hidden = !aktualny;
        document.body.classList.toggle("zalogowany", Boolean(aktualny));
        $("konto-nazwa").textContent = aktualny || "";
        $("konto-menu").open = false;
        panel.classList.remove("pokazany");
        ustawienia.classList.remove("pokazany");
        window.dispatchEvent(new Event("konto-zmienione"));
    }

    async function sprawdzSesje() {
        try {
            ustawKonto(await window.api("auth/me"));
        } catch (error) { pokazBlad(error); }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const komunikat = $("kontoKomunikat");
        if (tryb === "reset") {
            komunikat.textContent = "Reset hasła nie jest jeszcze dostępny (brak serwera e-mail).";
            return;
        }
        if (tryb === "rejestracja" && haslo.value !== powtorz.value) {
            komunikat.textContent = "Hasła nie są takie same.";
            return;
        }
        const przycisk = $("kontoSubmit");
        const rejestracja = tryb === "rejestracja";
        przycisk.disabled = true;
        komunikat.textContent = "";
        try {
            const zalogowany = await window.api(rejestracja ? "auth/register" : "auth/login", {
                method: "POST",
                body: { email: email.value.trim(), password: haslo.value },
            });
            form.reset();
            modal.classList.remove("pokazany");
            ustawKonto(zalogowany);
            powiadom(rejestracja ? "Konto utworzone. Zalogowano." : "Zalogowano.");
            window.dispatchEvent(new CustomEvent("zalogowano", { detail: zalogowany.email }));
        } catch (error) {
            komunikat.textContent = error.message;
        } finally {
            przycisk.disabled = false;
        }
    });

    function przycisk(tekst, akcja) {
        const element = document.createElement("button");
        element.type = "button";
        element.className = "przycisk";
        element.textContent = tekst;
        element.addEventListener("click", akcja);
        return element;
    }

    function zamknijPanel() {
        panel.classList.remove("pokazany");
        aktywnaLista = null;
    }

    async function pokazListe(rodzaj) {
        if (!uzytkownik()) return;
        const numer = ++numerListy;
        $("konto-menu").open = false;
        aktywnaLista = rodzaj;
        $("zarzadzanieTytul").textContent = rodzaj === "zgloszenia" ? "Moje zgłoszenia" : "Wiadomości";
        const lista = $("zarzadzanieLista");
        if (!panel.classList.contains("pokazany")) lista.replaceChildren("Wczytywanie...");
        panel.classList.add("pokazany");
        try {
            const elementy = rodzaj === "zgloszenia"
                ? (await window.api("listings")).filter((item) => item.mine)
                : window.czaty.lista();
            if (numer !== numerListy) return;
            lista.replaceChildren();
            if (!elementy.length) {
                lista.textContent = rodzaj === "zgloszenia" ? "Nie masz jeszcze zgłoszeń." : "Nie masz jeszcze zapisanych rozmów.";
            }
            elementy.forEach((item) => {
                const wiersz = document.createElement("div");
                wiersz.className = "zarzadzanie-wiersz";
                const tytul = document.createElement("strong");
                tytul.textContent = item.name ? `${item.title} — ${item.name}` : item.title;
                if (item.unread) {
                    const kropka = document.createElement("span");
                    kropka.className = "kropka-powiadomienia";
                    kropka.setAttribute("aria-label", "Nieprzeczytane wiadomości");
                    tytul.append(" ", kropka);
                }
                const akcje = document.createElement("div");
                akcje.className = "zarzadzanie-akcje";
                if (rodzaj === "zgloszenia") {
                    akcje.append(
                        przycisk("Pokaż na mapie", () => {
                            if (!window.zarzadzajMapa) return powiadom("Mapa jest niedostępna.");
                            window.zarzadzajMapa.pokaz(item);
                            zamknijPanel();
                        }),
                        przycisk("Edytuj", () => {
                            if (!window.zarzadzajMapa) return powiadom("Mapa jest niedostępna.");
                            window.zarzadzajMapa.edytuj(item);
                            zamknijPanel();
                        }),
                        przycisk("Usuń", async () => {
                            if (!confirm("Usunąć to zgłoszenie?")) return;
                            try {
                                await window.api(`listings/${item.id}`, { method: "DELETE" });
                                window.zarzadzajMapa?.odswiez();
                                await pokazListe(rodzaj);
                                powiadom("Zgłoszenie usunięte.");
                            } catch (error) { pokazBlad(error); }
                        }),
                    );
                } else {
                    akcje.append(
                        przycisk("Otwórz", () => {
                            if (window.czaty.otworz({ rozmowaId: item.id })) zamknijPanel();
                        }),
                        przycisk("Usuń", async () => {
                            if (!confirm("Usunąć tę rozmowę?")) return;
                            try {
                                await window.czaty.usun(item.id);
                                powiadom("Rozmowa usunięta.");
                            } catch (error) { pokazBlad(error); }
                        }),
                    );
                }
                wiersz.append(tytul, akcje);
                lista.append(wiersz);
            });
        } catch (error) {
            if (numer !== numerListy) return;
            lista.textContent = "Nie udało się wczytać listy.";
            pokazBlad(error);
        }
    }

    window.kontoApi = {
        uzytkownik,
        powiadom,
        wymagajLogowania(tekst) {
            pokazKonto("logowanie");
            powiadom(tekst);
        },
    };

    $("pokaz-logowanie").addEventListener("click", () => pokazKonto("logowanie"));
    $("pokaz-rejestracje").addEventListener("click", () => pokazKonto("rejestracja"));
    $("przypomnijHaslo").addEventListener("click", () => pokazKonto("reset"));
    $("nawigacja-zgloszenia").addEventListener("click", () => pokazListe("zgloszenia"));
    $("nawigacja-wiadomosci").addEventListener("click", () => pokazListe("czaty"));
    $("pokaz-ustawienia").addEventListener("click", () => {
        $("konto-menu").open = false;
        motyw.value = konto?.theme || "light";
        ustawienia.classList.add("pokazany");
    });
    motyw.addEventListener("change", async () => {
        if (!konto) return;
        const poprzedni = konto.theme;
        konto.theme = motyw.value;
        zastosujMotyw();
        try {
            await window.api("settings", { method: "PUT", body: { theme: konto.theme } });
            powiadom("Ustawienia zapisane.");
        } catch (error) {
            if (konto) {
                konto.theme = poprzedni;
                motyw.value = poprzedni;
                zastosujMotyw();
            }
            pokazBlad(error);
        }
    });
    ciemnySystem.addEventListener("change", zastosujMotyw);
    $("wyloguj").addEventListener("click", async () => {
        try {
            await window.api("auth/logout", { method: "POST" });
            ustawKonto(null);
            powiadom("Wylogowano.");
        } catch (error) { pokazBlad(error); }
    });
    document.querySelector("[data-zamknij-konto]").addEventListener("click", () => modal.classList.remove("pokazany"));
    document.querySelector("[data-zamknij-zarzadzanie]").addEventListener("click", zamknijPanel);
    document.querySelector("[data-zamknij-ustawienia]").addEventListener("click", () => ustawienia.classList.remove("pokazany"));
    [panel, ustawienia].forEach((okno) => okno.addEventListener("click", (event) => {
        if (event.target === okno) okno.classList.remove("pokazany");
    }));
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            zamknijPanel();
            ustawienia.classList.remove("pokazany");
        }
    });
    window.addEventListener("sesja-wygasla", () => {
        if (!konto) return;
        ustawKonto(null);
        pokazKonto("logowanie");
    });
    // Wylogowanie lub zmiana konta w innej karcie.
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") void sprawdzSesje();
    });
    window.addEventListener("wiadomosci-zmienione", () => {
        if (panel.classList.contains("pokazany") && aktywnaLista === "czaty") void pokazListe("czaty");
    });
    zastosujMotyw();
    // Po wykonaniu wszystkich skryptów, żeby każdy zdążył nasłuchiwać zmiany konta.
    document.addEventListener("DOMContentLoaded", () => void sprawdzSesje());
})();
