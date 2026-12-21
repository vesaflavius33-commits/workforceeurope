import type { Language } from "./languages";

export const HOME_OFFER_COPY: Record<Language, { title: string; detail: string; terms: (price: string) => string; action: string }> = {
  ro: {
    title: "Încearcă Premium gratuit timp de 2 luni",
    detail: "Contacte și parteneriate nelimitate pentru compania ta.",
    terms: (price) => `Fără card. După 2 luni se oprește singur sau continui cu ${price}, dacă vrei.`,
    action: "Înscrie compania",
  },
  it: {
    title: "Prova Premium gratis per 2 mesi",
    detail: "Contatti e partnership illimitati per la tua azienda.",
    terms: (price) => `Senza carta. Dopo 2 mesi termina da solo oppure continui a ${price}, se vuoi.`,
    action: "Registra l’azienda",
  },
  en: {
    title: "Try Premium free for 2 months",
    detail: "Unlimited contacts and partnerships for your company.",
    terms: (price) => `No card needed. After 2 months it ends by itself, or you continue at ${price} if you want.`,
    action: "Register your company",
  },
  de: {
    title: "Premium 2 Monate kostenlos testen",
    detail: "Unbegrenzte Kontakte und Partnerschaften für Ihr Unternehmen.",
    terms: (price) => `Ohne Karte. Nach 2 Monaten endet es von selbst, oder Sie machen für ${price} weiter.`,
    action: "Firma registrieren",
  },
};