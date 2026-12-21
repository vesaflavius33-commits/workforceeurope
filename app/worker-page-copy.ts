import type { Language } from "./languages";

type WorkerPageCopy = {
  title: string; intro: string; signup: string; howItWorks: string;
  benefitsTitle: string; benefits: { title: string; body: string }[];
  sectorsTitle: string; stepsTitle: string; steps: { title: string; body: string }[];
  whyTitle: string; reasons: { title: string; body: string }[];
  faqTitle: string; faqs: { question: string; answer: string }[];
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
    sectorsTitle: "Domenii în care îți poți găsi de lucru",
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
    faqTitle: "Întrebări frecvente",
    faqs: [
      { question: "Chiar este gratuit să mă înscriu?", answer: "Da. Crearea contului și a profilului de candidat este gratuită." },
      { question: "Pot vorbi direct cu firmele pe site?", answer: "Da. Din «Noutăți» poți scrie firmelor care au publicat locuri de muncă, iar când o firmă îți scrie îi răspunzi din «Mesaje». Este gratuit. Pentru candidații din afara UE chatul nu este disponibil; legătura cu firmele o facem noi." },
      { question: "Trebuie să am experiență sau diplomă?", answer: "Nu neapărat. Pe platformă sunt oportunități pentru muncitori calificați și necalificați; cerințele diferă în funcție de post." },
      { question: "Ce limbi trebuie să vorbesc?", answer: "Cerințele lingvistice depind de angajator și de locul de muncă. Discută acest lucru direct când ești contactat." },
      { question: "În cât timp voi fi contactat?", answer: "Nu există un termen fix. Depinde de posturile disponibile și de cerințele companiilor; un profil complet te ajută să prezinți mai bine experiența și disponibilitatea ta." },
      { question: "Platforma se ocupă de viză sau biletul de avion?", answer: "Platforma nu promite servicii de viză sau transport. Dacă acestea sunt necesare, discută direct cu angajatorul și clarifică în scris cine se ocupă de ele și cine suportă costurile." },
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
    sectorsTitle: "Fields where you can find work", stepsTitle: "How it works",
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
    faqTitle: "Frequently asked questions",
    faqs: [
      { question: "Is registration really free?", answer: "Yes. Creating a candidate account and profile is free." },
      { question: "Can I talk directly to companies on the site?", answer: "Yes. From “News” you can write to companies that have posted jobs, and when a company writes to you, you reply from “Messages”. It is free. The chat is not available to candidates from outside the EU; we put them in touch with companies ourselves." },
      { question: "Do I need experience or a diploma?", answer: "Not necessarily. The platform has opportunities for skilled and unskilled workers; requirements vary by role." },
      { question: "What languages do I need to speak?", answer: "Language requirements depend on the employer and job. Discuss them directly when contacted." },
      { question: "How soon will I be contacted?", answer: "There is no fixed timeframe. It depends on available roles and company requirements; a complete profile helps present your experience and availability." },
      { question: "Does the platform arrange a visa or flight ticket?", answer: "The platform does not promise visa or travel services. If needed, discuss these directly with the employer and clarify in writing who handles them and who pays." },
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
    sectorsTitle: "Settori in cui puoi trovare lavoro", stepsTitle: "Come funziona",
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
    faqTitle: "Domande frequenti",
    faqs: [
      { question: "La registrazione è davvero gratuita?", answer: "Sì. Creare un account e un profilo candidato è gratuito." },
      { question: "Posso parlare direttamente con le aziende sul sito?", answer: "Sì. Da «Novità» puoi scrivere alle aziende che hanno pubblicato posti di lavoro e, quando un'azienda ti scrive, rispondi da «Messaggi». È gratis. Per i candidati extracomunitari la chat non è disponibile; il contatto con le aziende lo gestiamo noi." },
      { question: "Servono esperienza o diploma?", answer: "Non necessariamente. La piattaforma offre opportunità per lavoratori qualificati e non; i requisiti variano in base al ruolo." },
      { question: "Quali lingue devo parlare?", answer: "I requisiti linguistici dipendono dal datore di lavoro e dal posto. Parlane direttamente quando ti contatta." },
      { question: "Quanto tempo ci vuole per essere contattato?", answer: "Non c'è un tempo fisso. Dipende dalle posizioni disponibili e dai requisiti aziendali; un profilo completo aiuta a presentare esperienza e disponibilità." },
      { question: "La piattaforma organizza visto o biglietto aereo?", answer: "La piattaforma non promette servizi per visti o trasporti. Se necessari, parlane direttamente con il datore di lavoro e chiarisci per iscritto chi se ne occupa e chi sostiene i costi." },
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
    sectorsTitle: "Branchen mit Arbeitsmöglichkeiten", stepsTitle: "So funktioniert es",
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
    faqTitle: "Häufige Fragen",
    faqs: [
      { question: "Ist die Registrierung wirklich kostenlos?", answer: "Ja. Das Erstellen eines Bewerberkontos und Profils ist kostenlos." },
      { question: "Kann ich auf der Website direkt mit Firmen sprechen?", answer: "Ja. Unter „Neuigkeiten“ kannst du Firmen schreiben, die Stellen veröffentlicht haben, und wenn eine Firma dir schreibt, antwortest du unter „Nachrichten“. Das ist kostenlos. Für Bewerber aus Drittstaaten ist der Chat nicht verfügbar; den Kontakt zu den Firmen stellen wir her." },
      { question: "Brauche ich Erfahrung oder einen Abschluss?", answer: "Nicht unbedingt. Die Plattform bietet Stellen für qualifizierte und ungelernte Arbeitskräfte; die Anforderungen unterscheiden sich je nach Stelle." },
      { question: "Welche Sprachen muss ich sprechen?", answer: "Die Sprachanforderungen hängen vom Arbeitgeber und der Stelle ab. Besprich sie direkt, wenn du kontaktiert wirst." },
      { question: "Wie schnell werde ich kontaktiert?", answer: "Es gibt keinen festen Zeitraum. Das hängt von verfügbaren Stellen und den Anforderungen der Unternehmen ab; ein vollständiges Profil hilft, Erfahrung und Verfügbarkeit darzustellen." },
      { question: "Organisiert die Plattform ein Visum oder Flugticket?", answer: "Die Plattform verspricht keine Visa- oder Reisedienstleistungen. Falls erforderlich, kläre direkt mit dem Arbeitgeber schriftlich, wer sich darum kümmert und die Kosten trägt." },
    ],
    finalTitle: "Bereit für deinen nächsten Job?", finalIntro: "Erstelle dein kostenloses Profil und werde für Unternehmen sichtbar, die Arbeitskräfte suchen.", finalCta: "Kostenlos registrieren",
  },
};
