"use strict";
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const dane = (f) => Object.fromEntries(new FormData(f));
const status = (t) => $$(".status").forEach((e) => (e.textContent = t));
let wybrana = null;
const wOknie = new URLSearchParams(location.search).has("okno");
if (wOknie) document.documentElement.classList.add("okno");

function obsluz(selektor, akcja) {
    $(selektor).addEventListener("submit", async (e) => {
        e.preventDefault();
        status("");
        try { await akcja(e.target); } catch (err) { status(err.message); }
    });
}

async function start() {
    const user = await api.me();
    $("#gosc").hidden = !!user;
    $("#panel").hidden = !user;
    await odswiezLink();
    if (!user) return;
    if (wOknie) return window.parent.postMessage("zalogowano", "*");
    $("#powitanie").textContent = user.firstName ? `Cześć, ${user.firstName}` : "Twoje konto";
    for (const [k, v] of Object.entries(user)) {
        const pole = $("#profil-form").elements[k];
        if (pole) pole.value = v;
    }
    widok();
    await rozmowy();
}

function widok() {
    const nazwy = ["profil", "wiadomosci", "zgloszenia", "ustawienia"];
    const teraz = nazwy.includes(location.hash.slice(1)) ? location.hash.slice(1) : "profil";
    $$("[data-widok]").forEach((e) => (e.hidden = e.dataset.widok !== teraz));
    $$(".zakladki a").forEach((a) => a.toggleAttribute("aria-current", a.hash === "#" + teraz));
    status("");
}

function element(tag, tekst, klasa = "") {
    const e = document.createElement(tag);
    e.textContent = tekst;
    e.className = klasa;
    return e;
}

async function rozmowy() {
    const lista = await api.conversations();
    wybrana ??= lista[0]?.id;
    $("#rozmowy").replaceChildren(...lista.map((r) => {
        const b = element("button", `${r.name}: ${r.title}`, r.id === wybrana ? "aktywny" : "");
        b.type = "button";
        b.onclick = () => { wybrana = r.id; rozmowy(); };
        return b;
    }));
    const r = lista.find((x) => x.id === wybrana);
    $("#watek").replaceChildren(...(r?.messages ?? []).map((m) => element("p", m.content, m.mine ? "moja" : "")));
    $("#watek").scrollTop = $("#watek").scrollHeight;
}

$$("[data-form]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-form]").forEach((x) => x.classList.toggle("aktywny", x === b));
    $("#logowanie").hidden = b.dataset.form !== "logowanie";
    $("#rejestracja").hidden = b.dataset.form !== "rejestracja";
    status("");
}));

obsluz("#logowanie", async (f) => { await api.login(dane(f)); f.reset(); await start(); });
obsluz("#rejestracja", async (f) => {
    const d = dane(f);
    if (d.password !== d.password2) throw new Error("Hasła nie są takie same.");
    await api.register(d); f.reset(); await start();
});
obsluz("#profil-form", async (f) => { await api.updateProfile(dane(f)); await start(); status("Profil zapisany."); });
obsluz("#haslo-form", async (f) => { await api.changePassword(dane(f)); f.reset(); status("Wersja demo: hasło zmieni się po podłączeniu backendu."); });
obsluz("#odpowiedz", async (f) => {
    const tekst = dane(f).content.trim();
    if (!tekst) return;
    await api.send(wybrana, tekst); f.reset(); await rozmowy();
});
$("#wyloguj").addEventListener("click", async () => { await api.logout(); await start(); });
$("#do-rejestracji").addEventListener("click", () => $('[data-form="rejestracja"]').click());
$$(".google").forEach((b) => b.addEventListener("click", () => status("Logowanie Google zadziała po podłączeniu backendu.")));
window.addEventListener("hashchange", widok);
start();
