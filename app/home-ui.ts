import type { Language } from "./languages";

type HomeCopy = {
  titleTop: string; titleAccent: string; intro: string; explore: string;
  companies: string; candidates: string; companyJoin: string; workerJoin: string;
  learnMore: string; login: string; loginIntro: string;
  publishPrompt: string; publishChoice: string;
  showcase: { eyebrow: string; title: string; body: string }[];
};

export const HOME_UI: Record<Language, HomeCopy> = {
  ro: {
    titleTop: "Aici încep", titleAccent: "colaborările serioase.",
    intro: "O rețea profesională pentru locuri de muncă, personal disponibil și parteneriate între firme din Europa. Vorbiți direct, prin chatul de pe site.",
    explore: "Ce poți face aici", companies: "Pentru companii", candidates: "Pentru candidați",
    companyJoin: "Înregistrează-ți compania", workerJoin: "Creează un profil gratuit",
    learnMore: "Află mai multe", login: "Ai deja un cont?", loginIntro: "Autentifică-te pentru a intra direct în Noutăți.",
    publishPrompt: "Publică un anunț…", publishChoice: "Ce dorești să publici?",
    showcase: [
      { eyebrow: "O rețea europeană", title: "Locuri de muncă. Personal. Parteneriate.", body: "O platformă care conectează firmele cu oameni disponibili și cu alte companii din Europa." },
      { eyebrow: "Pentru companii", title: "Găsește oamenii potriviți", body: "Caută după meserie, oraș, experiență și disponibilitate." },
      { eyebrow: "Contact direct", title: "Vorbiți fără ocolișuri", body: "Deschide contactul și continuă discuția prin chat sau telefon." },
      { eyebrow: "Parteneriate", title: "Lucrări mai mari, împreună", body: "Spune ce cauți și găsește firme potrivite pentru colaborare." },
      { eyebrow: "Pentru candidați", title: "Profil gratuit, făcut pentru tine", body: "Arată-ți meseria, experiența și când ești disponibil pentru lucru." },
      { eyebrow: "Oportunități în Europa", title: "Următorul pas începe aici", body: "Descoperă roluri potrivite, fie că ești la început sau ai experiență." },
    ],
  },
  en: {
    titleTop: "Serious work", titleAccent: "starts here.",
    intro: "A professional network for jobs, available workers and partnerships between companies across Europe. Talk directly through the chat on the site.",
    explore: "What you can do here", companies: "For companies", candidates: "For candidates",
    companyJoin: "Register your company", workerJoin: "Create a free profile",
    learnMore: "Learn more", login: "Already have an account?", loginIntro: "Sign in to go straight to News.",
    publishPrompt: "Publish a listing…", publishChoice: "What would you like to publish?",
    showcase: [
      { eyebrow: "A European network", title: "Jobs. Workers. Partnerships.", body: "One platform connecting companies with available workers and other businesses across Europe." },
      { eyebrow: "For companies", title: "Find the right people", body: "Search by trade, city, experience, and availability." },
      { eyebrow: "Direct contact", title: "Talk directly", body: "Unlock contact details, then continue by chat or phone." },
      { eyebrow: "Partnerships", title: "Bigger projects, together", body: "Share what you need and find companies ready to collaborate." },
      { eyebrow: "For candidates", title: "A free profile built around you", body: "Show your trade, experience, and availability to employers." },
      { eyebrow: "Opportunities in Europe", title: "Your next step starts here", body: "Explore roles for every experience level, from entry-level to skilled." },
    ],
  },
  it: {
    titleTop: "Qui iniziano", titleAccent: "le collaborazioni serie.",
    intro: "Una rete professionale per offerte di lavoro, personale disponibile e partnership tra aziende in Europa. Vi parlate direttamente nella chat del sito.",
    explore: "Cosa puoi fare qui", companies: "Per le aziende", candidates: "Per i candidati",
    companyJoin: "Registra la tua azienda", workerJoin: "Crea un profilo gratuito",
    learnMore: "Scopri di più", login: "Hai già un account?", loginIntro: "Accedi per entrare direttamente nelle Novità.",
    publishPrompt: "Pubblica un annuncio…", publishChoice: "Cosa vuoi pubblicare?",
    showcase: [
      { eyebrow: "Una rete europea", title: "Lavoro. Personale. Partnership.", body: "Una piattaforma che mette in contatto aziende, lavoratori disponibili e imprese in tutta Europa." },
      { eyebrow: "Per le aziende", title: "Trova le persone giuste", body: "Cerca per professione, città, esperienza e disponibilità." },
      { eyebrow: "Contatto diretto", title: "Parlate senza intermediari", body: "Apri il contatto e continua la conversazione in chat o al telefono." },
      { eyebrow: "Partnership", title: "Progetti più grandi, insieme", body: "Spiega cosa cerchi e trova aziende adatte a collaborare." },
      { eyebrow: "Per i candidati", title: "Un profilo gratuito, fatto per te", body: "Presenta la tua professione, esperienza e disponibilità ai datori di lavoro." },
      { eyebrow: "Opportunità in Europa", title: "Il prossimo passo inizia qui", body: "Scopri ruoli adatti a ogni livello di esperienza." },
    ],
  },
  de: {
    titleTop: "Hier beginnt", titleAccent: "seriöse Zusammenarbeit.",
    intro: "Ein berufliches Netzwerk für Stellen, verfügbares Personal und Partnerschaften zwischen Unternehmen in Europa. Ihr schreibt euch direkt im Chat der Website.",
    explore: "Was du hier tun kannst", companies: "Für Unternehmen", candidates: "Für Bewerber",
    companyJoin: "Unternehmen registrieren", workerJoin: "Kostenloses Profil erstellen",
    learnMore: "Mehr erfahren", login: "Schon ein Konto?", loginIntro: "Melde dich an und öffne direkt die Neuigkeiten.",
    publishPrompt: "Anzeige veröffentlichen…", publishChoice: "Was möchtest du veröffentlichen?",
    showcase: [
      { eyebrow: "Ein europäisches Netzwerk", title: "Arbeit. Personal. Partnerschaften.", body: "Eine Plattform, die Unternehmen mit verfügbaren Arbeitskräften und anderen Firmen in Europa verbindet." },
      { eyebrow: "Für Unternehmen", title: "Finden Sie die richtigen Menschen", body: "Suchen Sie nach Beruf, Stadt, Erfahrung und Verfügbarkeit." },
      { eyebrow: "Direkter Kontakt", title: "Direkt miteinander sprechen", body: "Kontakt freischalten und anschließend per Chat oder Telefon sprechen." },
      { eyebrow: "Partnerschaften", title: "Größere Projekte gemeinsam", body: "Beschreiben Sie Ihren Bedarf und finden Sie passende Partnerfirmen." },
      { eyebrow: "Für Bewerber", title: "Ein kostenloses Profil für Sie", body: "Zeigen Sie Arbeitgebern Ihren Beruf, Ihre Erfahrung und Verfügbarkeit." },
      { eyebrow: "Chancen in Europa", title: "Der nächste Schritt beginnt hier", body: "Entdecken Sie Stellen für jedes Erfahrungsniveau." },
    ],
  },
};
