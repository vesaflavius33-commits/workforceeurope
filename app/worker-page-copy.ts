import type { Language } from "./languages";

type WorkerPageCopy = {
  title: string; intro: string; signup: string; howItWorks: string;
  benefitsTitle: string; benefits: { title: string; body: string }[];
  stepsTitle: string; steps: { title: string; body: string }[];
  whyTitle: string; reasons: { title: string; body: string }[];
  finalTitle: string; finalIntro: string; finalCta: string;
};

export const workerPageCopy: Record<Language, WorkerPageCopy> = {
  ro: {
    title: "Găsește un loc de muncă sigur, direct la angajatori verificați",
    intro: "Înregistrează-te gratuit în câteva minute, creează-ți profilul și vorbește direct prin chat cu companii care caută muncitori calificați și necalificați. Fără comisioane pentru candidați și fără intermediari ascunși.",
    signup: "Creează profil gratuit", howItWorks: "Vezi cum funcționează",
    benefitsTitle: "Ce îți oferim",
    benefits: [
      { title: "Înscriere 100% gratuită", body: "Nu plătești pentru a-ți crea contul și profilul de candidat pe platformă." },
      { title: "Acces la angajatori verificați", body: "Descoperă companii de pe siteul nostru care caută muncitori și discută direct cu angajatorul despre oportunitate." },
      { title: "Chat direct cu angajatorii", body: "Clarifică de la început, prin chat, salariul, programul, cazarea și durata contractului, înainte să accepți un post." },
      { title: "Oportunități pentru orice nivel", body: "Poți găsi posturi potrivite atât dacă ai o meserie și experiență, cât și dacă ești la început și cauți muncă necalificată." },
    ],
    stepsTitle: "Cum funcționează",
    steps: [
      { title: "Îți faci cont gratuit", body: "Completezi datele de contact și informațiile despre meseria și experiența ta." },
      { title: "Îți completezi profilul", body: "Adaugă detalii despre experiență, disponibilitate și calificări, ca angajatorii să afle mai multe despre tine." },
      { title: "Ești contactat de companii", body: "Companiile interesate te pot suna sau îți pot scrie în chatul platformei pentru a discuta despre un interviu și un post." },
      { title: "Stabilești detaliile angajării", body: "Discuți direct cu angajatorul despre contract și pașii următori înainte să începi lucrul." },
    ],
    whyTitle: "De ce să îți faci profil pe Fidelis WorkForce",
    reasons: [
      { title: "Fără taxe pentru candidați", body: "Crearea profilului este gratuită pentru muncitori." },
      { title: "Rapid și simplu", body: "Îți poți crea și actualiza profilul de pe telefon sau calculator." },
      { title: "Confidențialitate", body: "Datele de contact sunt afișate companiilor conform regulilor de acces ale platformei." },
    ],
    finalTitle: "Ești pregătit pentru următorul tău loc de muncă?",
    finalIntro: "Creează-ți profilul gratuit și fă-te vizibil pentru companiile care caută muncitori.", finalCta: "Înregistrează-te gratuit",
  },
  en: {
    title: "Find a secure job directly with verified employers",
    intro: "Register for free in just a few minutes, create your profile, and chat directly with companies looking for skilled and unskilled workers. No candidate fees and no hidden intermediaries.",
    signup: "Create a free profile", howItWorks: "See how it works",
    benefitsTitle: "What we offer",
    benefits: [
      { title: "100% free registration", body: "You do not pay to create your candidate account and profile on the platform." },
      { title: "Access to verified employers", body: "Discover companies on our site looking for workers and speak directly with the employer about an opportunity." },
      { title: "Direct chat with employers", body: "Clarify salary, schedule, accommodation, and contract duration in the chat before accepting a position." },
      { title: "Opportunities at every experience level", body: "Find roles suited to you whether you have a trade and experience or are starting out and looking for unskilled work." },
    ],
    stepsTitle: "How it works",
    steps: [
      { title: "Create a free account", body: "Enter your contact details and information about your trade and experience." },
      { title: "Complete your profile", body: "Add details about your experience, availability, and qualifications so employers can learn more about you." },
      { title: "Companies contact you", body: "Interested companies can call you or write to you in the platform chat to discuss an interview and a role." },
      { title: "Agree on employment details", body: "Speak directly with the employer about the contract and next steps before starting work." },
    ],
    whyTitle: "Why create a Fidelis WorkForce profile",
    reasons: [
      { title: "No candidate fees", body: "Creating a profile is free for workers." },
      { title: "Fast and simple", body: "Create and update your profile from your phone or computer." },
      { title: "Privacy", body: "Your contact details are shown to companies according to the platform's access rules." },
    ],
    finalTitle: "Ready for your next job?", finalIntro: "Create your free profile and become visible to companies looking for workers.", finalCta: "Register for free",
  },
  it: {
    title: "Trova un lavoro sicuro, direttamente con datori di lavoro verificati",
    intro: "Registrati gratis in pochi minuti, crea il tuo profilo e parla direttamente in chat con aziende che cercano lavoratori qualificati e non qualificati. Nessuna commissione per i candidati e nessun intermediario nascosto.",
    signup: "Crea un profilo gratuito", howItWorks: "Scopri come funziona",
    benefitsTitle: "Cosa offriamo",
    benefits: [
      { title: "Registrazione completamente gratuita", body: "Non paghi per creare il tuo account e profilo candidato sulla piattaforma." },
      { title: "Accesso a datori di lavoro verificati", body: "Scopri le aziende presenti sul nostro sito che cercano lavoratori e parla direttamente con il datore di lavoro." },
      { title: "Chat diretta con i datori di lavoro", body: "Chiarisci in chat stipendio, orari, alloggio e durata del contratto prima di accettare." },
      { title: "Opportunità per ogni livello", body: "Trova ruoli adatti sia se hai una professione ed esperienza, sia se sei all'inizio e cerchi un lavoro non qualificato." },
    ],
    stepsTitle: "Come funziona",
    steps: [
      { title: "Crea un account gratuito", body: "Inserisci i tuoi contatti e le informazioni sulla professione e sull'esperienza." },
      { title: "Completa il profilo", body: "Aggiungi dettagli su esperienza, disponibilità e qualifiche, così le aziende possono conoscerti meglio." },
      { title: "Le aziende ti contattano", body: "Le aziende interessate possono chiamarti o scriverti nella chat della piattaforma per parlare di un colloquio e di un ruolo." },
      { title: "Concorda i dettagli dell'assunzione", body: "Parla direttamente con il datore di lavoro del contratto e dei passaggi successivi prima di iniziare." },
    ],
    whyTitle: "Perché creare un profilo su Fidelis WorkForce",
    reasons: [
      { title: "Nessuna commissione per i candidati", body: "Creare un profilo è gratuito per i lavoratori." },
      { title: "Rapido e semplice", body: "Crea e aggiorna il profilo dal telefono o dal computer." },
      { title: "Privacy", body: "I tuoi contatti sono mostrati alle aziende secondo le regole di accesso della piattaforma." },
    ],
    finalTitle: "Pronto per il tuo prossimo lavoro?", finalIntro: "Crea il tuo profilo gratuito e fatti conoscere dalle aziende che cercano lavoratori.", finalCta: "Registrati gratis",
  },
  de: {
    title: "Finde eine sichere Stelle direkt bei geprüften Arbeitgebern",
    intro: "Registriere dich in wenigen Minuten kostenlos, erstelle dein Profil und chatte direkt mit Unternehmen, die qualifizierte und ungelernte Arbeitskräfte suchen. Keine Gebühren für Bewerber und keine versteckten Vermittler.",
    signup: "Kostenloses Profil erstellen", howItWorks: "So funktioniert es",
    benefitsTitle: "Was wir dir bieten",
    benefits: [
      { title: "100 % kostenlose Registrierung", body: "Das Erstellen deines Bewerberkontos und Profils auf der Plattform ist kostenlos." },
      { title: "Zugang zu geprüften Arbeitgebern", body: "Entdecke Unternehmen auf unserer Website, die Arbeitskräfte suchen, und sprich direkt mit dem Arbeitgeber über eine Stelle." },
      { title: "Direkter Chat mit Arbeitgebern", body: "Kläre Gehalt, Arbeitszeiten, Unterkunft und Vertragsdauer im Chat, bevor du eine Stelle annimmst." },
      { title: "Chancen für jedes Erfahrungsniveau", body: "Finde passende Stellen, ob du einen Beruf und Erfahrung hast oder gerade beginnst und ungelernte Arbeit suchst." },
    ],
    stepsTitle: "So funktioniert es",
    steps: [
      { title: "Kostenloses Konto erstellen", body: "Gib deine Kontaktdaten und Informationen zu Beruf und Erfahrung ein." },
      { title: "Profil vervollständigen", body: "Ergänze Angaben zu Erfahrung, Verfügbarkeit und Qualifikationen, damit Arbeitgeber mehr über dich erfahren." },
      { title: "Unternehmen kontaktieren dich", body: "Interessierte Unternehmen können dich anrufen oder dir im Chat der Plattform schreiben, um ein Gespräch und eine Stelle zu besprechen." },
      { title: "Beschäftigungsdetails vereinbaren", body: "Besprich Vertrag und nächste Schritte direkt mit dem Arbeitgeber, bevor du anfängst." },
    ],
    whyTitle: "Warum ein Profil bei Fidelis WorkForce erstellen",
    reasons: [
      { title: "Keine Gebühren für Bewerber", body: "Das Erstellen eines Profils ist für Arbeitnehmer kostenlos." },
      { title: "Schnell und einfach", body: "Erstelle und aktualisiere dein Profil auf dem Smartphone oder Computer." },
      { title: "Datenschutz", body: "Deine Kontaktdaten werden Unternehmen gemäß den Zugriffsregeln der Plattform angezeigt." },
    ],
    finalTitle: "Bereit für deinen nächsten Job?", finalIntro: "Erstelle dein kostenloses Profil und werde für Unternehmen sichtbar, die Arbeitskräfte suchen.", finalCta: "Kostenlos registrieren",
  },
};
