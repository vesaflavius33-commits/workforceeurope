import type { Language } from "./languages";
import type { Texts } from "./i18n/ro";

export type Availability = {
  employed: boolean;
  start_type: "now" | "notice" | "date" | null;
  notice_days: number | null;
  available_from: string | null; // AAAA-LL-ZZ
};

// Data de azi, în fusul orar al utilizatorului, ca AAAA-LL-ZZ.
export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

// Textul pe care îl văd firmele; null dacă muncitorul nu a ales încă.
export function availabilityText(t: Texts, language: Language, a: Availability) {
  if (a.start_type === "notice" && a.notice_days) {
    return t.availableAfterNotice(a.notice_days);
  }
  if (a.start_type === "date" && a.available_from && a.available_from > today()) {
    return t.availableFromDate(
      new Date(`${a.available_from}T00:00`).toLocaleDateString(language, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }
  return a.start_type ? t.availableNow : null;
}
