// Limbile site-ului. Folosit și pe server, pentru Stripe.
export const LANGUAGES = {
  ro: "Română",
  en: "English",
  it: "Italiano",
  de: "Deutsch",
} as const;

export type Language = keyof typeof LANGUAGES;

export const DEFAULT_LANGUAGE: Language = "ro";

// Limba țării din care se deschide site-ul, pusă de proxy.ts; se șterge la închiderea browserului.
export const COUNTRY_LANGUAGE_COOKIE = "country-language";

const COUNTRY_LANGUAGES: Record<string, Language> = {
  RO: "ro", MD: "ro",
  IT: "it", SM: "it", VA: "it",
  DE: "de", AT: "de", LI: "de",
  GB: "en", IE: "en", MT: "en",
};

// În celelalte țări: limba browserului, dacă o avem, altfel engleza. În Elveția: germana sau italiana.
export function languageForCountry(country: string, acceptLanguage: string): Language {
  const fixed = COUNTRY_LANGUAGES[country.toUpperCase()];
  if (fixed) return fixed;
  const swiss = country.toUpperCase() === "CH";
  const own = acceptLanguage
    .split(",")
    .map((l) => l.trim().slice(0, 2).toLowerCase())
    .find((l): l is Language => isLanguage(l) && (!swiss || l === "de" || l === "it"));
  return own ?? (swiss ? "de" : "en");
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && Object.hasOwn(LANGUAGES, value);
}
