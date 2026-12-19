import type { Language } from "./languages";

type Item = { title: string; body: string };

type CompanyPageCopy = {
  titlePeople: string;
  titlePartners: string;
  intro: string;
  plansCta: string;
  contactCta: string;
  example: string;
  peopleName: string;
  peopleTitle: string;
  peopleBody: string;
  peoplePoints: string[];
  worker: { trade: string; place: string; years: string; available: string; phone: string };
  nonEuTitle: string;
  nonEuBody: string;
  partnersName: string;
  partnersTitle: string;
  partnersBody: string;
  ads: { title: string; place: string; period: string }[]; // prima caută, a doua oferă
  yourFirm: string;
  otherFirm: string;
  partnerSteps: Item[];
  privacy: string;
  partnersIncluded: string;
  partnersCta: string;
  sectorsTitle: string;
  stepsTitle: string;
  steps: Item[];
  pricingTitle: string;
  pricingIntro: string;
  individualTitle: string;
  individualPrice: (eur: number) => string;
  individualBody: string;
  faqTitle: string;
  faqs: { question: string; answer: string }[];
  finalTitle: string;
  finalIntro: string;
  createAccount: string;
};

export const companyPageCopy: Record<Language, CompanyPageCopy> = {
  ro: {
    titlePeople: "Oameni pentru echipa ta.",
    titlePartners: "Parteneri pentru lucrările tale.",
    intro: "Găsești personal din UE și din afara UE și firme cu care să colaborezi. Totul dintr-un singur cont.",
    plansCta: "Vezi prețurile",
    contactCta: "Contactează-ne",
    example: "Exemplu",
    peopleName: "Personal",
    peopleTitle: "Omul potrivit, la un telefon distanță",
    peopleBody: "Cauți după meserie, alegi profilul și suni direct.",
    peoplePoints: ["Meserie, oraș, experiență și disponibilitate", "Filtre pe categorii și listă cu preferații tăi", "Atestate declarate de candidat"],
    worker: { trade: "Electrician", place: "Cluj-Napoca", years: "8 ani experiență", available: "Disponibil acum", phone: "Vezi contactul" },
    nonEuTitle: "Cauți personal din afara UE?",
    nonEuBody: "Cu abonament vezi lista și ne trimiți o cerere. Condițiile și prețul le stabilim separat, în scris.",
    partnersName: "Parteneriate",
    partnersTitle: "O lucrare prea mare? Găsește un partener.",
    partnersBody: "Pui un anunț, alegi firma care ți se potrivește, iar noi vă facem legătura.",
    ads: [
      { title: "Firmă de instalații", place: "Milano", period: "din martie, 3 luni" },
      { title: "Rigips și finisaje", place: "München", period: "din aprilie, 6 săptămâni" },
    ],
    yourFirm: "Firma ta",
    otherFirm: "Partenerul tău",
    partnerSteps: [
      { title: "Pui anunțul", body: "Spui ce firmă cauți sau ce lucrări oferi." },
      { title: "Alegi partenerul", body: "Primești cereri și accepți doar firma care îți convine." },
      { title: "Vă înțelegeți direct", body: "După accept, fiecare vede datele celeilalte." },
    ],
    privacy: "Numele, telefonul și e-mailul firmei tale le vede doar firma pe care o accepți.",
    partnersIncluded: "Parteneriatele sunt incluse în ambele abonamente, Basic și Premium.",
    partnersCta: "Înscrie-ți firma",
    sectorsTitle: "Orice domeniu, aceeași platformă",
    stepsTitle: "Începi în 3 pași",
    steps: [
      { title: "Creezi contul firmei", body: "Completezi datele firmei și domeniile care te interesează." },
      { title: "Alegi cum plătești", body: "Un singur contact sau un abonament lunar." },
      { title: "Iei legătura direct", body: "Cu omul pe care îl cauți sau cu firma parteneră." },
    ],
    pricingTitle: "Opțiuni și prețuri",
    pricingIntro: "Alege abonamentul potrivit pentru firma ta sau plătește doar un contact.",
    individualTitle: "Deblocare individuală",
    individualPrice: (eur) => `${eur} € / contact UE`,
    individualBody: "Plată unică pentru a debloca datele de contact ale unui candidat disponibil din UE.",
    faqTitle: "Întrebări frecvente",
    faqs: [
      { question: "Ce pot căuta la Parteneriate?", answer: "Firme pentru lucrări și servicii: cauți o firmă care să preia o parte din lucrare sau oferi tu lucrări. Parteneriatele nu sunt pentru împrumut de personal între firme. Anunțul tău devine vizibil după ce îți verificăm firma." },
      { question: "Cine plătește accesul la platformă?", answer: "Înregistrarea candidaților este gratuită. Companiile plătesc pentru deblocarea individuală a unui contact UE sau aleg un abonament lunar. Pentru personalul non-UE, costurile se comunică separat, în scris." },
      { question: "Cât durează angajarea unui candidat non-UE?", answer: "Nu există un termen unic pe care să îl putem garanta. Durata depinde de situația candidatului, documente și procedurile autorităților. Contactează-ne pentru a discuta pașii și așteptările pentru cazul tău." },
      { question: "Candidații sunt verificați independent?", answer: "Profilurile sunt completate de candidați și pot include experiență și atestate declarate. Nu prezentăm aceste informații ca verificări independente; recomandăm să discuți direct cu persoana și să verifici documentele relevante înainte de angajare." },
      { question: "Pot anula abonamentul?", answer: "Da. Abonamentul se reînnoiește lunar și îl poți anula oricând din cont, folosind opțiunea «Gestionează abonamentul». După încheiere, rămân accesibile contactele deblocate individual și cele deschise cu Basic." },
    ],
    finalTitle: "Echipa și partenerii tăi, la un cont distanță",
    finalIntro: "Înscrie-ți firma acum sau scrie-ne dacă ai întrebări.",
    createAccount: "Creează cont de companie",
  },
  en: {
    titlePeople: "People for your team.",
    titlePartners: "Partners for your projects.",
    intro: "Find workers from the EU and beyond, and companies to work with. All from one account.",
    plansCta: "View pricing",
    contactCta: "Contact us",
    example: "Example",
    peopleName: "Workers",
    peopleTitle: "The right person, one call away",
    peopleBody: "Search by trade, choose a profile and call directly.",
    peoplePoints: ["Trade, city, experience and availability", "Filters by category and a list of your favourites", "Certificates declared by the candidate"],
    worker: { trade: "Electrician", place: "Dublin", years: "8 years of experience", available: "Available now", phone: "See contact" },
    nonEuTitle: "Looking for workers from outside the EU?",
    nonEuBody: "With a subscription you see the list and send us a request. Terms and price are agreed separately, in writing.",
    partnersName: "Partnerships",
    partnersTitle: "Job too big for one company? Find your partner.",
    partnersBody: "Post an ad, choose the company that suits you, and we put you in touch.",
    ads: [
      { title: "Plumbing and heating company", place: "Milan", period: "from March, 3 months" },
      { title: "Drywall and finishing", place: "Munich", period: "from April, 6 weeks" },
    ],
    yourFirm: "Your company",
    otherFirm: "Your partner",
    partnerSteps: [
      { title: "Post your ad", body: "Say which company you need or what work you offer." },
      { title: "Choose your partner", body: "Receive requests and accept only the company you want." },
      { title: "Agree directly", body: "Once accepted, each of you sees the other's details." },
    ],
    privacy: "Your company's name, phone and email are seen only by the company you accept.",
    partnersIncluded: "Partnerships are included in both subscriptions, Basic and Premium.",
    partnersCta: "Register your company",
    sectorsTitle: "Every industry, one platform",
    stepsTitle: "Start in 3 steps",
    steps: [
      { title: "Create a company account", body: "Enter your company details and the industries you care about." },
      { title: "Choose how to pay", body: "A single contact or a monthly subscription." },
      { title: "Get in touch directly", body: "With the worker you need or with your partner company." },
    ],
    pricingTitle: "Access options and pricing",
    pricingIntro: "Choose the right subscription for your company or pay for a single contact.",
    individualTitle: "Single contact unlock",
    individualPrice: (eur) => `€${eur} / EU contact`,
    individualBody: "One-time payment to unlock the contact details of one available EU candidate.",
    faqTitle: "Frequently asked questions",
    faqs: [
      { question: "What can I look for under Partnerships?", answer: "Companies for works and services: find a company to take on part of a job, or offer work yourself. Partnerships are not for lending staff between companies. Your ad becomes visible once we have verified your company." },
      { question: "Who pays for platform access?", answer: "Candidates can register for free. Companies pay to unlock an individual EU contact or choose a monthly subscription. Costs for non-EU workers are shared separately in writing." },
      { question: "How long does hiring a non-EU candidate take?", answer: "There is no single timeline we can guarantee. It depends on the candidate's situation, documents, and the authorities' procedures. Contact us to discuss the steps and expectations for your case." },
      { question: "Are candidates independently verified?", answer: "Profiles are completed by candidates and may include declared experience and certificates. We do not present this information as independently verified; we recommend speaking directly with the person and checking relevant documents before hiring." },
      { question: "Can I cancel the subscription?", answer: "Yes. The subscription renews monthly and can be cancelled at any time from your account using “Manage subscription”. Individually unlocked contacts and those opened with Basic remain accessible after it ends." },
    ],
    finalTitle: "Your team and your partners, one account away",
    finalIntro: "Register your company now, or write to us if you have questions.",
    createAccount: "Create a company account",
  },
  it: {
    titlePeople: "Persone per la tua squadra.",
    titlePartners: "Partner per i tuoi lavori.",
    intro: "Trovi lavoratori UE e non UE e aziende con cui collaborare. Tutto da un unico account.",
    plansCta: "Vedi i prezzi",
    contactCta: "Contattaci",
    example: "Esempio",
    peopleName: "Personale",
    peopleTitle: "La persona giusta, a una telefonata da te",
    peopleBody: "Cerchi per mestiere, scegli il profilo e chiami direttamente.",
    peoplePoints: ["Mestiere, città, esperienza e disponibilità", "Filtri per categoria ed elenco dei tuoi preferiti", "Attestati dichiarati dal candidato"],
    worker: { trade: "Elettricista", place: "Bologna", years: "8 anni di esperienza", available: "Disponibile subito", phone: "Vedi il contatto" },
    nonEuTitle: "Cerchi personale extra UE?",
    nonEuBody: "Con un abbonamento vedi l'elenco e ci invii una richiesta. Condizioni e prezzo si concordano a parte, per iscritto.",
    partnersName: "Partnership",
    partnersTitle: "Un lavoro troppo grande? Trova il tuo partner.",
    partnersBody: "Pubblichi un annuncio, scegli l'azienda adatta e noi vi mettiamo in contatto.",
    ads: [
      { title: "Azienda di impianti", place: "Milano", period: "da marzo, 3 mesi" },
      { title: "Cartongesso e finiture", place: "Monaco di Baviera", period: "da aprile, 6 settimane" },
    ],
    yourFirm: "La tua azienda",
    otherFirm: "Il tuo partner",
    partnerSteps: [
      { title: "Pubblichi l'annuncio", body: "Dici quale azienda cerchi o quali lavori offri." },
      { title: "Scegli il partner", body: "Ricevi richieste e accetti solo l'azienda che preferisci." },
      { title: "Vi accordate direttamente", body: "Dopo il sì, ognuno vede i dati dell'altro." },
    ],
    privacy: "Nome, telefono ed e-mail della tua azienda li vede solo l'azienda che accetti.",
    partnersIncluded: "Le partnership sono incluse in entrambi gli abbonamenti, Basic e Premium.",
    partnersCta: "Registra l'azienda",
    sectorsTitle: "Ogni settore, una sola piattaforma",
    stepsTitle: "Inizi in 3 passi",
    steps: [
      { title: "Crei l'account aziendale", body: "Inserisci i dati dell'azienda e i settori che ti interessano." },
      { title: "Scegli come pagare", body: "Un singolo contatto o un abbonamento mensile." },
      { title: "Parli direttamente", body: "Con la persona che cerchi o con l'azienda partner." },
    ],
    pricingTitle: "Opzioni e prezzi",
    pricingIntro: "Scegli l'abbonamento giusto per la tua azienda o paga un solo contatto.",
    individualTitle: "Sblocco singolo contatto",
    individualPrice: (eur) => `${eur} € / contatto UE`,
    individualBody: "Pagamento una tantum per sbloccare i contatti di un candidato UE disponibile.",
    faqTitle: "Domande frequenti",
    faqs: [
      { question: "Cosa posso cercare nelle Partnership?", answer: "Aziende per lavori e servizi: cerchi un'azienda che prenda una parte del lavoro oppure offri tu dei lavori. Le partnership non servono per prestare personale tra aziende. Il tuo annuncio diventa visibile dopo la verifica della tua azienda." },
      { question: "Chi paga l'accesso alla piattaforma?", answer: "I candidati possono registrarsi gratuitamente. Le aziende pagano per sbloccare un singolo contatto UE oppure scelgono un abbonamento mensile. I costi per i lavoratori non UE vengono comunicati separatamente per iscritto." },
      { question: "Quanto dura l'assunzione di un candidato non UE?", answer: "Non possiamo garantire una tempistica unica. Dipende dalla situazione del candidato, dai documenti e dalle procedure delle autorità. Contattaci per discutere i passaggi e le aspettative del tuo caso." },
      { question: "I candidati sono verificati in modo indipendente?", answer: "I profili sono compilati dai candidati e possono contenere esperienza e attestati dichiarati. Non presentiamo queste informazioni come verifiche indipendenti; consigliamo di parlare direttamente con la persona e controllare i documenti pertinenti prima dell'assunzione." },
      { question: "Posso annullare l'abbonamento?", answer: "Sì. L'abbonamento si rinnova ogni mese e può essere annullato in qualsiasi momento dall'account, usando “Gestisci abbonamento”. I contatti sbloccati singolarmente e quelli aperti con Basic restano accessibili dopo la scadenza." },
    ],
    finalTitle: "La tua squadra e i tuoi partner, con un solo account",
    finalIntro: "Registra ora la tua azienda o scrivici se hai domande.",
    createAccount: "Crea un account aziendale",
  },
  de: {
    titlePeople: "Personal für Ihr Team.",
    titlePartners: "Partner für Ihre Aufträge.",
    intro: "Sie finden Arbeitskräfte aus der EU und aus Drittstaaten und Firmen für die Zusammenarbeit. Alles in einem Konto.",
    plansCta: "Preise ansehen",
    contactCta: "Kontaktieren Sie uns",
    example: "Beispiel",
    peopleName: "Personal",
    peopleTitle: "Die richtige Person, nur einen Anruf entfernt",
    peopleBody: "Sie suchen nach Beruf, wählen ein Profil und rufen direkt an.",
    peoplePoints: ["Beruf, Ort, Erfahrung und Verfügbarkeit", "Filter nach Kategorien und Ihre Merkliste", "Vom Bewerber angegebene Nachweise"],
    worker: { trade: "Elektriker", place: "Stuttgart", years: "8 Jahre Erfahrung", available: "Sofort verfügbar", phone: "Kontakt ansehen" },
    nonEuTitle: "Sie suchen Personal aus Drittstaaten?",
    nonEuBody: "Mit einem Abo sehen Sie die Liste und senden uns eine Anfrage. Bedingungen und Preis vereinbaren wir separat und schriftlich.",
    partnersName: "Partnerschaften",
    partnersTitle: "Auftrag zu groß? Finden Sie Ihren Partner.",
    partnersBody: "Sie veröffentlichen eine Anzeige, wählen die passende Firma, und wir stellen den Kontakt her.",
    ads: [
      { title: "Firma für Haustechnik", place: "Mailand", period: "ab März, 3 Monate" },
      { title: "Trockenbau und Ausbau", place: "München", period: "ab April, 6 Wochen" },
    ],
    yourFirm: "Ihre Firma",
    otherFirm: "Ihr Partner",
    partnerSteps: [
      { title: "Anzeige veröffentlichen", body: "Sie sagen, welche Firma Sie suchen oder welche Arbeiten Sie anbieten." },
      { title: "Partner wählen", body: "Sie erhalten Anfragen und nehmen nur die Firma an, die Ihnen passt." },
      { title: "Direkt absprechen", body: "Danach sehen beide Firmen die Kontaktdaten der anderen." },
    ],
    privacy: "Name, Telefon und E-Mail Ihrer Firma sieht nur die Firma, die Sie annehmen.",
    partnersIncluded: "Partnerschaften sind in beiden Abos enthalten, Basic und Premium.",
    partnersCta: "Firma registrieren",
    sectorsTitle: "Jede Branche, eine Plattform",
    stepsTitle: "In 3 Schritten starten",
    steps: [
      { title: "Firmenkonto erstellen", body: "Sie geben Ihre Firmendaten und Ihre Branchen an." },
      { title: "Zahlung wählen", body: "Ein einzelner Kontakt oder ein Monatsabo." },
      { title: "Direkt Kontakt aufnehmen", body: "Mit der gesuchten Person oder mit der Partnerfirma." },
    ],
    pricingTitle: "Zugangsoptionen und Preise",
    pricingIntro: "Wählen Sie das passende Abo für Ihre Firma oder zahlen Sie nur einen Kontakt.",
    individualTitle: "Einzelnen Kontakt freischalten",
    individualPrice: (eur) => `${eur} € / EU-Kontakt`,
    individualBody: "Einmalige Zahlung, um die Kontaktdaten einer verfügbaren EU-Arbeitskraft freizuschalten.",
    faqTitle: "Häufige Fragen",
    faqs: [
      { question: "Was kann ich unter Partnerschaften suchen?", answer: "Firmen für Arbeiten und Dienstleistungen: Sie suchen eine Firma für einen Teil des Auftrags oder bieten selbst Arbeiten an. Partnerschaften sind nicht für die Überlassung von Personal gedacht. Ihre Anzeige wird sichtbar, sobald wir Ihre Firma geprüft haben." },
      { question: "Wer bezahlt den Plattformzugang?", answer: "Bewerber können sich kostenlos registrieren. Unternehmen bezahlen für die Freischaltung eines einzelnen EU-Kontakts oder wählen ein Monatsabo. Kosten für Arbeitskräfte aus Drittstaaten werden separat schriftlich mitgeteilt." },
      { question: "Wie lange dauert die Einstellung einer Arbeitskraft aus einem Drittstaat?", answer: "Eine einheitliche Dauer können wir nicht garantieren. Sie hängt von der Situation, den Unterlagen und den Verfahren der Behörden ab. Kontaktieren Sie uns, um die Schritte und Erwartungen für Ihren Fall zu besprechen." },
      { question: "Werden Bewerber unabhängig überprüft?", answer: "Die Profile werden von den Bewerbern erstellt und können angegebene Erfahrung und Nachweise enthalten. Wir stellen diese Angaben nicht als unabhängig überprüft dar. Wir empfehlen, direkt mit der Person zu sprechen und relevante Dokumente vor der Einstellung zu prüfen." },
      { question: "Kann ich das Abo kündigen?", answer: "Ja. Das Abo verlängert sich monatlich und kann jederzeit im Konto über „Abo verwalten“ gekündigt werden. Einzeln freigeschaltete und mit Basic geöffnete Kontakte bleiben danach zugänglich." },
    ],
    finalTitle: "Ihr Team und Ihre Partner in einem Konto",
    finalIntro: "Registrieren Sie jetzt Ihre Firma oder schreiben Sie uns bei Fragen.",
    createAccount: "Firmenkonto erstellen",
  },
};
