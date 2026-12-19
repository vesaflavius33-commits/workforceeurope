import type { Language } from "./languages";
import type { Texts } from "./i18n/ro";

export type Availability = {
  employed: boolean;
  start_type: "now" | "notice" | "date" | "unavailable" | null;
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

// Data nașterii acceptată: între 80 și 16 ani în urmă (la fel ca în baza de date).
export function birthDateLimits() {
  const [y, m, d] = today().split("-");
  return { min: `${Number(y) - 80}-${m}-${d}`, max: `${Number(y) - 16}-${m}-${d}` };
}

// Bulina de lângă nume: verde = imediat, galben = după preaviz sau de la o dată, roșu = indisponibil;
// null dacă muncitorul nu a ales încă.
export type AvailabilityColor = "green" | "yellow" | "red";

export function availabilityColor(a: Availability): AvailabilityColor | null {
  if (a.start_type === "unavailable") return "red";
  if (!a.start_type) return null;
  const later =
    (a.start_type === "notice" && a.notice_days) ||
    (a.start_type === "date" && a.available_from && a.available_from > today());
  return later ? "yellow" : "green";
}

// Textul pe care îl văd firmele; null dacă muncitorul nu a ales încă.
export function availabilityText(t: Texts, language: Language, a: Availability) {
  if (a.start_type === "unavailable") return t.notAvailable;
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
