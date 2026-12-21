import type { Metadata } from "next";
import { LANGUAGES, type Language } from "./languages";

// Ce află Google despre paginile publice. Fiecare are câte o adresă pe limbă (/it/companii);
// adresa fără limbă arată limba vizitatorului și este varianta „x-default”.
export const SITE = "https://www.fidelisworkforce.com";
export const PUBLIC_PAGES = ["/", "/pentru-muncitori", "/companii", "/contact", "/privacy", "/termini"] as const;
export type PublicPage = (typeof PUBLIC_PAGES)[number];

type Entry = { title: string; description: string };
const TEXTS: Record<Language, Record<PublicPage, Entry>> = {
  ro: {
    "/": { title: "Locuri de muncă și personal în Europa", description: "Găsește de lucru sau personal în construcții, producție, transport și servicii. Înscriere gratuită pentru muncitori și chat direct cu firmele." },
    "/pentru-muncitori": { title: "Găsește de lucru în Europa, gratuit", description: "Fă-ți profilul gratuit în câteva minute și vorbește direct prin chat cu firme care caută oameni. Fără comisioane pentru candidați." },
    "/companii": { title: "Găsește personal pentru firma ta", description: "Caută muncitori după meserie, publică locuri de muncă, găsește firme partenere și vorbește direct prin chat." },
    "/contact": { title: "Contact", description: "Ai o întrebare despre site, cont sau angajări? Scrie-ne și îți răspundem cât mai repede." },
    "/privacy": { title: "Politica de confidențialitate", description: "Ce date folosește Fidelis WorkForce, de ce și ce drepturi ai." },
    "/termini": { title: "Termeni și condiții", description: "Regulile de folosire a platformei Fidelis WorkForce pentru candidați și firme." },
  },
  it: {
    "/": { title: "Lavoro e personale in Europa", description: "Trova lavoro o personale nell'edilizia, nella produzione, nei trasporti e nei servizi. Iscrizione gratuita per i lavoratori e chat diretta con le aziende." },
    "/pentru-muncitori": { title: "Trova lavoro in Europa, gratis", description: "Crea gratis il tuo profilo in pochi minuti e parla direttamente in chat con aziende che cercano personale. Nessuna commissione per i candidati." },
    "/companii": { title: "Trova personale per la tua azienda", description: "Cerca lavoratori per mestiere, pubblica posti di lavoro, trova aziende partner e parla con loro in chat." },
    "/contact": { title: "Contatti", description: "Hai una domanda sul sito, sul tuo account o sulle assunzioni? Scrivici e ti rispondiamo il prima possibile." },
    "/privacy": { title: "Informativa sulla privacy", description: "Quali dati usa Fidelis WorkForce, perché e quali sono i tuoi diritti." },
    "/termini": { title: "Termini e condizioni", description: "Le regole di utilizzo della piattaforma Fidelis WorkForce per candidati e aziende." },
  },
  en: {
    "/": { title: "Jobs and workers across Europe", description: "Find work or staff in construction, manufacturing, transport and services. Free registration for workers and direct chat with companies." },
    "/pentru-muncitori": { title: "Find work in Europe for free", description: "Create your free profile in a few minutes and chat directly with companies looking for people. No fees for candidates." },
    "/companii": { title: "Find staff for your company", description: "Search for workers by trade, post jobs, find partner companies and chat with them directly." },
    "/contact": { title: "Contact", description: "A question about the site, your account or hiring? Write to us and we will reply as soon as possible." },
    "/privacy": { title: "Privacy policy", description: "Which data Fidelis WorkForce uses, why, and what your rights are." },
    "/termini": { title: "Terms and conditions", description: "The rules for using the Fidelis WorkForce platform, for candidates and companies." },
  },
  de: {
    "/": { title: "Arbeit und Personal in Europa", description: "Finden Sie Arbeit oder Personal in Bau, Produktion, Transport und Dienstleistung. Kostenlose Anmeldung für Arbeitnehmer und direkter Chat mit Firmen." },
    "/pentru-muncitori": { title: "Kostenlos Arbeit in Europa finden", description: "Erstellen Sie in wenigen Minuten Ihr kostenloses Profil und chatten Sie direkt mit Firmen, die Personal suchen. Keine Gebühren für Bewerber." },
    "/companii": { title: "Personal für Ihre Firma finden", description: "Suchen Sie Arbeitskräfte nach Beruf, veröffentlichen Sie Stellen, finden Sie Partnerfirmen und chatten Sie direkt." },
    "/contact": { title: "Kontakt", description: "Fragen zur Website, zu Ihrem Konto oder zur Einstellung? Schreiben Sie uns, wir antworten so schnell wie möglich." },
    "/privacy": { title: "Datenschutzerklärung", description: "Welche Daten Fidelis WorkForce verwendet, warum, und welche Rechte Sie haben." },
    "/termini": { title: "Allgemeine Geschäftsbedingungen", description: "Die Nutzungsregeln der Plattform Fidelis WorkForce für Bewerber und Firmen." },
  },
};

export const publicUrl = (page: PublicPage, language?: Language) =>
  SITE + (language ? `/${language}` : "") + (page === "/" ? (language ? "" : "/") : page);

export const languageUrls = (page: PublicPage): Record<string, string> => ({
  ...Object.fromEntries((Object.keys(LANGUAGES) as Language[]).map((l) => [l, publicUrl(page, l)])),
  "x-default": publicUrl(page),
});

export function publicMetadata(page: PublicPage, language?: Language): Metadata {
  const { title: name, description } = TEXTS[language ?? "ro"][page];
  // Prima pagină fără limbă începe cu numele, dar spune și ce este site-ul, pentru căutări și agenții AI.
  const title = page === "/" && !language ? `Fidelis WorkForce | ${name}` : `${name} | Fidelis WorkForce`;
  const url = publicUrl(page, language);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageUrls(page) },
    openGraph: { title, description, url, siteName: "Fidelis WorkForce", type: "website", locale: language ?? "ro", images: [`${SITE}/aplicatie/glob-512.png`] },
  };
}

// Pentru paginile din app/[lang]: limba este verificată în layout.
export const languageMetadata = (page: PublicPage) =>
  async ({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> => {
    const { lang } = await params;
    return lang in LANGUAGES ? publicMetadata(page, lang as Language) : {};
  };
