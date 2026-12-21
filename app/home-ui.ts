import type { Language } from "./languages";

type HomeCopy = {
  titleTop: string; titleAccent: string; intro: string; explore: string;
  companies: string; candidates: string; companyJoin: string; workerJoin: string;
  learnMore: string; login: string; loginIntro: string;
  publishPrompt: string; publishChoice: string;
};

export const HOME_UI: Record<Language, HomeCopy> = {
  ro: {
    titleTop: "Oameni buni. Lucrări bune.", titleAccent: "Vorbiți direct.",
    intro: "O rețea profesională pentru locuri de muncă, personal disponibil și parteneriate între firme din Europa. Vorbiți direct, prin chatul de pe site.",
    explore: "Ce poți face aici", companies: "Pentru companii", candidates: "Pentru candidați",
    companyJoin: "Înregistrează-ți compania", workerJoin: "Creează un profil gratuit",
    learnMore: "Află mai multe", login: "Ai deja un cont?", loginIntro: "Autentifică-te pentru a intra direct în Noutăți.",
    publishPrompt: "Publică un anunț…", publishChoice: "Ce dorești să publici?",
  },
  en: {
    titleTop: "Good people. Good jobs.", titleAccent: "Talk directly.",
    intro: "A professional network for jobs, available workers and partnerships between companies across Europe. Talk directly through the chat on the site.",
    explore: "What you can do here", companies: "For companies", candidates: "For candidates",
    companyJoin: "Register your company", workerJoin: "Create a free profile",
    learnMore: "Learn more", login: "Already have an account?", loginIntro: "Sign in to go straight to News.",
    publishPrompt: "Publish a listing…", publishChoice: "What would you like to publish?",
  },
  it: {
    titleTop: "Brave persone. Buoni lavori.", titleAccent: "Parlatevi direttamente.",
    intro: "Una rete professionale per offerte di lavoro, personale disponibile e partnership tra aziende in Europa. Vi parlate direttamente nella chat del sito.",
    explore: "Cosa puoi fare qui", companies: "Per le aziende", candidates: "Per i candidati",
    companyJoin: "Registra la tua azienda", workerJoin: "Crea un profilo gratuito",
    learnMore: "Scopri di più", login: "Hai già un account?", loginIntro: "Accedi per entrare direttamente nelle Novità.",
    publishPrompt: "Pubblica un annuncio…", publishChoice: "Cosa vuoi pubblicare?",
  },
  de: {
    titleTop: "Gute Leute. Gute Arbeit.", titleAccent: "Direkt im Gespräch.",
    intro: "Ein berufliches Netzwerk für Stellen, verfügbares Personal und Partnerschaften zwischen Unternehmen in Europa. Ihr schreibt euch direkt im Chat der Website.",
    explore: "Was du hier tun kannst", companies: "Für Unternehmen", candidates: "Für Bewerber",
    companyJoin: "Unternehmen registrieren", workerJoin: "Kostenloses Profil erstellen",
    learnMore: "Mehr erfahren", login: "Schon ein Konto?", loginIntro: "Melde dich an und öffne direkt die Neuigkeiten.",
    publishPrompt: "Anzeige veröffentlichen…", publishChoice: "Was möchtest du veröffentlichen?",
  },
};
