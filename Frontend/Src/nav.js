"use strict";
// Pokazuje "Zaloguj się" gościom, a "Konto" zalogowanym.
async function odswiezLink() {
    const user = await api.me();
    document.querySelectorAll(".link-konto").forEach((a) => (a.textContent = user ? "Konto" : "Zaloguj się"));
    if (document.getElementById("gosc")) document.title = (user ? "Konto" : "Zaloguj się") + " | ZGUBA";
}
odswiezLink();
window.addEventListener("pageshow", odswiezLink);

// Okno logowania przy dodawaniu zgłoszenia
function pokazLogowanie(poZalogowaniu) {
    if (document.querySelector("#okno-logowania")) return;
    const okno = document.createElement("dialog");
    okno.id = "okno-logowania";
    okno.setAttribute("aria-label", "Logowanie");
    okno.style.cssText = "width:min(400px,95vw);height:min(600px,92vh);padding:0;border:0;border-radius:22px;background:#fff;overflow:hidden";
    okno.innerHTML = '<button type="button" aria-label="Zamknij" style="position:absolute;right:6px;top:2px;border:0;background:none;color:#000;font-size:22px;cursor:pointer">×</button><iframe src="konto.html?okno" title="Logowanie" style="width:100%;height:100%;border:0"></iframe>';
    const sluchaj = (e) => {
        if (e.source !== okno.querySelector("iframe").contentWindow || e.data !== "zalogowano") return;
        okno.close();
        odswiezLink();
        poZalogowaniu();
    };
    window.addEventListener("message", sluchaj);
    okno.addEventListener("close", () => { window.removeEventListener("message", sluchaj); okno.remove(); });
    okno.querySelector("button").onclick = () => okno.close();
    document.body.append(okno);
    okno.showModal();
}

// Linki "Dodaj zgłoszenie" na stronie głównej
document.querySelectorAll("[data-dodaj]").forEach((link) => link.addEventListener("click", async (e) => {
    e.preventDefault();
    const dalej = () => (location.href = "mapa.html#dodaj");
    if (await api.me()) dalej();
    else pokazLogowanie(dalej);
}));

// Formularz na mapie (przycisk ➕ i prawy klik)
const formularz = document.getElementById("modalZgloszenie");
if (formularz) {
    new MutationObserver(async () => {
        if (!formularz.classList.contains("pokazany") || (await api.me())) return;
        formularz.classList.remove("pokazany");
        pokazLogowanie(() => formularz.classList.add("pokazany"));
    }).observe(formularz, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("load", () => {
        if (location.hash === "#dodaj") document.getElementById("btnZgloszenie").click();
    });
}
