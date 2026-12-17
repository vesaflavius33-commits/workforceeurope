// Limbile site-ului. Folosit și pe server, pentru Stripe.
export const LANGUAGES = {
  ro: "Română",
  en: "English",
  it: "Italiano",
  de: "Deutsch",
} as const;

export type Language = keyof typeof LANGUAGES;

export const DEFAULT_LANGUAGE: Language = "ro";

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && Object.hasOwn(LANGUAGES, value);
}
