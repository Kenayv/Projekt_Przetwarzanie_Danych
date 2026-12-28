"use strict";
// WERSJA DEMO: dane w przeglądarce. Przy łączeniu z C# zmieniamy tylko ten plik.
// Hasła nie są zapisywane ani sprawdzane.
const czytaj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const pisz = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const api = {
    async me() { return czytaj("demo_sesja", false) ? czytaj("demo_user", null) : null; },
    async register({ email }) {
        pisz("demo_user", { firstName: "", lastName: "", email, phoneNumber: "" });
        pisz("demo_sesja", true);
    },
    async login({ email }) {
        const u = czytaj("demo_user", null);
        if (!u || u.email !== email) throw new Error("Nie ma takiego konta. Najpierw się zarejestruj.");
        pisz("demo_sesja", true);
    },
    async logout() { pisz("demo_sesja", false); },
    async updateProfile(dane) { pisz("demo_user", { ...czytaj("demo_user", {}), ...dane }); },
    async changePassword() {},
    async conversations() {
        return czytaj("demo_rozmowy", [
            { id: 1, name: "Anna", title: "Znalezione klucze", messages: [{ content: "Cześć, czy to Twoje klucze?", mine: false }] },
        ]);
    },
    async send(id, content) {
        const r = await this.conversations();
        r.find((x) => x.id === id).messages.push({ content, mine: true });
        pisz("demo_rozmowy", r);
    },
};
