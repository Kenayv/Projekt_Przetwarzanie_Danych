"use strict";

window.api = async function (sciezka, { method = "GET", body } = {}) {
    const headers = {};
    if (method !== "GET") headers["X-Requested-With"] = "zguba";
    if (body !== undefined) headers["Content-Type"] = "application/json";

    let odpowiedz;
    try {
        odpowiedz = await fetch(`/api/${sciezka}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new Error("Brak połączenia z serwerem.");
    }

    if (!odpowiedz.ok) {
        const problem = await odpowiedz.json().catch(() => null);
        const komunikaty = {
            400: "Nieprawidłowe dane.",
            401: "Zaloguj się ponownie.",
            404: "Nie znaleziono. Uruchom stronę przez backend (dotnet run).",
            429: "Zbyt wiele prób. Odczekaj minutę.",
        };
        const error = new Error(problem?.detail || komunikaty[odpowiedz.status] || "Błąd serwera.");
        error.status = odpowiedz.status;
        if (error.status === 401 && !sciezka.startsWith("auth/")) {
            window.dispatchEvent(new Event("sesja-wygasla"));
        }
        throw error;
    }
    return odpowiedz.status === 204 ? null : odpowiedz.json();
};
