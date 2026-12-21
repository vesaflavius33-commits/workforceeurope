import type { Language } from "./languages";

export const HOME_OFFER_COPY: Record<Language, { title: string; detail: string; terms: (price: string) => string; action: string }> = {
  ro: {
    title: "Încearcă Premium gratuit timp de 2 luni",
    detail: "Contacte și parteneriate nelimitate pentru compania ta.",
    terms: (price) => `Necesită un card. Apoi ${price}, cu reînnoire automată. Poți anula oricând din cont.`,
    action: "Înscrie compania",
  },
  it: {
    title: "Prova Premium gratis per 2 mesi",
    detail: "Contatti e partnership illimitati per la tua azienda.",
    terms: (price) => `Serve una carta. Poi ${price}, con rinnovo automatico. Puoi annullare quando vuoi dal tuo account.`,
    action: "Registra l’azienda",
  },
  en: {
    title: "Try Premium free for 2 months",
    detail: "Unlimited contacts and partnerships for your company.",
    terms: (price) => `A card is required. Then ${price}, renewing automatically. Cancel anytime from your account.`,
    action: "Register your company",
  },
  de: {
    title: "Premium 2 Monate kostenlos testen",
    detail: "Unbegrenzte Kontakte und Partnerschaften für Ihr Unternehmen.",
    terms: (price) => `Eine Karte ist erforderlich. Danach ${price} mit automatischer Verlängerung. Jederzeit im Konto kündbar.`,
    action: "Firma registrieren",
  },
};