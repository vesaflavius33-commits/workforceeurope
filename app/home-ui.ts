import type { Language } from "./languages";

type HomeCopy = {
  title: string; accent: string; intro: string; explore: string;
  companies: string; professionals: string; companyJoin: string; workerJoin: string;
  learnMore: string; login: string; loginIntro: string;
  publishPrompt: string; publishChoice: string;
};

export const HOME_UI: Record<Language, HomeCopy> = {
  ro: {
    title: "Companii și profesioniști,", accent: "față în față.",
    intro: "O rețea profesională pentru locuri de muncă, personal disponibil și parteneriate între firme din Europa.",
    explore: "Ce poți face aici", companies: "Pentru companii", professionals: "Pentru profesioniști",
    companyJoin: "Înregistrează-ți compania", workerJoin: "Creează un profil gratuit",
    learnMore: "Află mai multe", login: "Ai deja un cont?", loginIntro: "Autentifică-te pentru a intra direct în Noutăți.",
    publishPrompt: "Publică un anunț…", publishChoice: "Ce dorești să publici?",
  },
  en: {
    title: "Companies and professionals,", accent: "face to face.",
    intro: "A professional network for jobs, available workers and partnerships between companies across Europe.",
    explore: "What you can do here", companies: "For companies", professionals: "For professionals",
    companyJoin: "Register your company", workerJoin: "Create a free profile",
    learnMore: "Learn more", login: "Already have an account?", loginIntro: "Sign in to go straight to News.",
    publishPrompt: "Publish a listing…", publishChoice: "What would you like to publish?",
  },
  it: {
    title: "Aziende e professionisti,", accent: "faccia a faccia.",
    intro: "Una rete professionale per offerte di lavoro, personale disponibile e partnership tra aziende in Europa.",
    explore: "Cosa puoi fare qui", companies: "Per le aziende", professionals: "Per i professionisti",
    companyJoin: "Registra la tua azienda", workerJoin: "Crea un profilo gratuito",
    learnMore: "Scopri di più", login: "Hai già un account?", loginIntro: "Accedi per entrare direttamente nelle Novità.",
    publishPrompt: "Pubblica un annuncio…", publishChoice: "Cosa vuoi pubblicare?",
  },
  de: {
    title: "Unternehmen und Fachkräfte,", accent: "direkt miteinander.",
    intro: "Ein berufliches Netzwerk für Stellen, verfügbares Personal und Partnerschaften zwischen Unternehmen in Europa.",
    explore: "Was du hier tun kannst", companies: "Für Unternehmen", professionals: "Für Fachkräfte",
    companyJoin: "Unternehmen registrieren", workerJoin: "Kostenloses Profil erstellen",
    learnMore: "Mehr erfahren", login: "Schon ein Konto?", loginIntro: "Melde dich an und öffne direkt die Neuigkeiten.",
    publishPrompt: "Anzeige veröffentlichen…", publishChoice: "Was möchtest du veröffentlichen?",
  },
};
