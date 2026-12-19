import type { Language } from "./languages";

type CompanyPageCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  plansCta: string;
  contactCta: string;
  servicesTitle: string;
  servicesIntro: string;
  services: { title: string; body: string }[];
  sectorsTitle: string;
  stepsTitle: string;
  steps: { title: string; body: string }[];
  benefitsTitle: string;
  benefits: { title: string; body: string }[];
  pricingTitle: string;
  pricingIntro: string;
  individualTitle: string;
  individualPrice: (ron: number) => string;
  individualBody: string;
  subscriptionTitle: string;
  subscriptionPrice: (ron: number) => string;
  subscriptionBody: string;
  pricingNote: string;
  faqTitle: string;
  faqs: { question: string; answer: string }[];
  finalTitle: string;
  finalIntro: string;
  createAccount: string;
  finalContact: string;
};

export const companyPageCopy: Record<Language, CompanyPageCopy> = {
  ro: {
    eyebrow: "Fidelis Workforce · Soluții pentru angajatori",
    title: "Recrutare simplificată de personal pentru compania ta, din UE și din afara UE",
    intro: "Răsfoiește profiluri de muncitori înscriși și consultă meseria, experiența, disponibilitatea și atestatele declarate. Accesezi datele de contact conform opțiunii de plată alese; pentru personalul din afara UE, echipa noastră îți comunică separat pașii și condițiile.",
    plansCta: "Vezi prețurile",
    contactCta: "Contactează-ne",
    servicesTitle: "Ce oferim companiilor",
    servicesIntro: "Instrumente clare pentru a găsi profiluri potrivite și a lua legătura direct cu oamenii.",
    services: [
      { title: "Profiluri cu detalii utile", body: "Vezi categoria, meseria, orașul, experiența și disponibilitatea. Profilurile pot include atestate declarate și fișiere încărcate de candidat." },
      { title: "Căutare și selecție", body: "Explorează personalul pe categorii, filtrează după meserie și salvează profilurile care te interesează pentru a le găsi ușor." },
      { title: "Acces transparent la contacte", body: "Deblochează un contact individual sau alege abonamentul lunar pentru acces nelimitat la contactele personalului disponibil din UE." },
      { title: "Cereri pentru personal non-UE", body: "Cu abonament activ poți vedea lista de personal non-UE și trimite o cerere echipei noastre. Condițiile și costurile se stabilesc separat, în scris." },
    ],
    sectorsTitle: "Domenii și meserii",
    stepsTitle: "Cum funcționează",
    steps: [
      { title: "Creezi contul firmei", body: "Îți completezi profilul companiei și ne spui ce categorii de personal cauți." },
      { title: "Alegi opțiunea de acces", body: "Deblochezi un contact UE sau alegi abonamentul dacă ai nevoie de acces repetat la profiluri." },
      { title: "Explorezi și salvezi profiluri", body: "Compari meseria, experiența, orașul și disponibilitatea declarate de candidați." },
      { title: "Iei legătura și stabilești pașii", body: "Contactezi direct candidații UE. Pentru personalul non-UE, trimiți o cerere și primești separat condițiile în scris." },
    ],
    benefitsTitle: "De ce Fidelis Workforce",
    benefits: [
      { title: "Costuri vizibile", body: "Prețurile pentru accesul la contacte sunt afișate înainte de plată." },
      { title: "Mai mult control", body: "Cauți după categoriile disponibile, examinezi profilurile și alegi cu cine vrei să discuți." },
      { title: "Contact direct", body: "După deblocarea contactului, discuți nemijlocit cu candidatul despre experiență și condițiile postului." },
    ],
    pricingTitle: "Opțiuni și prețuri",
    pricingIntro: "Alege cum vrei să accesezi datele de contact ale candidaților.",
    individualTitle: "Deblocare individuală",
    individualPrice: (ron) => `${ron} RON / contact UE`,
    individualBody: "Plată unică pentru a debloca datele de contact ale unui candidat disponibil din UE.",
    subscriptionTitle: "Abonament lunar",
    subscriptionPrice: (ron) => `${ron} RON / lună`,
    subscriptionBody: "Contacte nelimitate pentru personalul disponibil din UE și acces la lista de personal non-UE cât timp abonamentul este activ.",
    pricingNote: "Abonamentul se reînnoiește automat lunar și îl poți anula oricând din cont. Contactele non-UE nu sunt incluse: prețul și condițiile se stabilesc separat, în scris, înainte de plată.",
    faqTitle: "Întrebări frecvente",
    faqs: [
      { question: "Cine plătește accesul la platformă?", answer: "Înregistrarea candidaților este gratuită. Companiile plătesc pentru deblocarea individuală a unui contact UE sau aleg abonamentul lunar. Pentru personalul non-UE, costurile se comunică separat, în scris." },
      { question: "Cât durează angajarea unui candidat non-UE?", answer: "Nu există un termen unic pe care să îl putem garanta. Durata depinde de situația candidatului, documente și procedurile autorităților. Contactează-ne pentru a discuta pașii și așteptările pentru cazul tău." },
      { question: "Candidații sunt verificați independent?", answer: "Profilurile sunt completate de candidați și pot include experiență și atestate declarate. Nu prezentăm aceste informații ca verificări independente; recomandăm să discuți direct cu persoana și să verifici documentele relevante înainte de angajare." },
      { question: "Pot anula abonamentul?", answer: "Da. Abonamentul se reînnoiește lunar și îl poți anula oricând din cont, folosind opțiunea «Gestionează abonamentul». După încheiere, rămân accesibile contactele deblocate individual." },
    ],
    finalTitle: "Ești pregătit să-ți completezi echipa?",
    finalIntro: "Creează un cont de companie pentru a explora profilurile sau scrie-ne pentru informații despre recrutarea personalului non-UE.",
    createAccount: "Creează cont de companie",
    finalContact: "Solicită o discuție",
  },
  en: {
    eyebrow: "Fidelis Workforce · Employer solutions",
    title: "Simpler recruitment for your company, with workers from the EU and beyond",
    intro: "Browse registered worker profiles and review their trade, experience, availability, and declared certificates. Contact details are available according to the access option you choose; for non-EU workers, our team will share the next steps and terms separately.",
    plansCta: "View pricing",
    contactCta: "Contact us",
    servicesTitle: "What we offer companies",
    servicesIntro: "Clear tools to find relevant profiles and contact people directly.",
    services: [
      { title: "Profiles with useful details", body: "Review category, trade, city, experience, and availability. Profiles may include declared certificates and files uploaded by the candidate." },
      { title: "Search and shortlist", body: "Explore workers by category, filter by trade, and save profiles you are interested in so you can find them again easily." },
      { title: "Transparent contact access", body: "Unlock one contact at a time or choose a monthly subscription for unlimited contacts of available EU workers." },
      { title: "Requests for non-EU workers", body: "With an active subscription, view the non-EU worker list and send our team a request. Terms and costs are agreed separately in writing." },
    ],
    sectorsTitle: "Industries and trades",
    stepsTitle: "How it works",
    steps: [
      { title: "Create a company account", body: "Complete your company profile and tell us what categories of workers you need." },
      { title: "Choose your access option", body: "Unlock one EU contact or select a subscription if you need ongoing access to profiles." },
      { title: "Explore and save profiles", body: "Compare trades, experience, cities, and availability as declared by candidates." },
      { title: "Make contact and agree next steps", body: "Contact EU candidates directly. For non-EU workers, submit a request and receive the terms separately in writing." },
    ],
    benefitsTitle: "Why Fidelis Workforce",
    benefits: [
      { title: "Visible pricing", body: "Prices for contact access are shown before payment." },
      { title: "More control", body: "Browse available categories, review profiles, and choose who you want to speak with." },
      { title: "Direct contact", body: "After unlocking a contact, talk directly with the candidate about experience and job conditions." },
    ],
    pricingTitle: "Access options and pricing",
    pricingIntro: "Choose how you want to access candidate contact details.",
    individualTitle: "Single contact unlock",
    individualPrice: (ron) => `${ron} RON / EU contact`,
    individualBody: "One-time payment to unlock the contact details of one available EU candidate.",
    subscriptionTitle: "Monthly subscription",
    subscriptionPrice: (ron) => `${ron} RON / month`,
    subscriptionBody: "Unlimited contacts for available EU workers and access to the non-EU worker list while your subscription is active.",
    pricingNote: "The subscription renews automatically each month and can be cancelled at any time from your account. Non-EU contacts are not included: their price and terms are agreed separately in writing before payment.",
    faqTitle: "Frequently asked questions",
    faqs: [
      { question: "Who pays for platform access?", answer: "Candidates can register for free. Companies pay to unlock an individual EU contact or choose the monthly subscription. Costs for non-EU workers are shared separately in writing." },
      { question: "How long does hiring a non-EU candidate take?", answer: "There is no single timeline we can guarantee. It depends on the candidate's situation, documents, and the authorities' procedures. Contact us to discuss the steps and expectations for your case." },
      { question: "Are candidates independently verified?", answer: "Profiles are completed by candidates and may include declared experience and certificates. We do not present this information as independently verified; we recommend speaking directly with the person and checking relevant documents before hiring." },
      { question: "Can I cancel the subscription?", answer: "Yes. The subscription renews monthly and can be cancelled at any time from your account using “Manage subscription”. Individually unlocked contacts remain accessible after it ends." },
    ],
    finalTitle: "Ready to grow your team?",
    finalIntro: "Create a company account to explore profiles, or contact us for information about recruiting non-EU workers.",
    createAccount: "Create a company account",
    finalContact: "Request a conversation",
  },
  it: {
    eyebrow: "Fidelis Workforce · Soluzioni per aziende",
    title: "Reclutamento più semplice per la tua azienda, con lavoratori UE e non UE",
    intro: "Consulta i profili dei lavoratori registrati e valuta mestiere, esperienza, disponibilità e attestati dichiarati. I contatti sono accessibili secondo l'opzione scelta; per i lavoratori non UE, il nostro team ti comunica separatamente i passaggi e le condizioni.",
    plansCta: "Vedi i prezzi",
    contactCta: "Contattaci",
    servicesTitle: "Cosa offriamo alle aziende",
    servicesIntro: "Strumenti chiari per trovare profili pertinenti e contattare direttamente le persone.",
    services: [
      { title: "Profili con dettagli utili", body: "Consulta categoria, mestiere, città, esperienza e disponibilità. I profili possono includere attestati dichiarati e file caricati dal candidato." },
      { title: "Ricerca e selezione", body: "Esplora i lavoratori per categoria, filtra per mestiere e salva i profili che ti interessano per ritrovarli facilmente." },
      { title: "Accesso trasparente ai contatti", body: "Sblocca un contatto alla volta oppure scegli l'abbonamento mensile per contatti illimitati dei lavoratori UE disponibili." },
      { title: "Richieste per lavoratori non UE", body: "Con un abbonamento attivo puoi vedere l'elenco non UE e inviare una richiesta al nostro team. Condizioni e costi vengono concordati separatamente per iscritto." },
    ],
    sectorsTitle: "Settori e professioni",
    stepsTitle: "Come funziona",
    steps: [
      { title: "Crea l'account aziendale", body: "Completa il profilo della tua azienda e indica le categorie di personale che cerchi." },
      { title: "Scegli l'accesso", body: "Sblocca un contatto UE oppure scegli l'abbonamento se hai bisogno di accesso continuativo ai profili." },
      { title: "Esplora e salva i profili", body: "Confronta mestiere, esperienza, città e disponibilità dichiarati dai candidati." },
      { title: "Contatta e concorda i passaggi", body: "Contatta direttamente i candidati UE. Per il personale non UE, invia una richiesta e ricevi separatamente le condizioni per iscritto." },
    ],
    benefitsTitle: "Perché Fidelis Workforce",
    benefits: [
      { title: "Prezzi visibili", body: "I prezzi per l'accesso ai contatti sono mostrati prima del pagamento." },
      { title: "Più controllo", body: "Esplora le categorie disponibili, consulta i profili e scegli con chi parlare." },
      { title: "Contatto diretto", body: "Dopo aver sbloccato il contatto, parli direttamente con il candidato di esperienza e condizioni di lavoro." },
    ],
    pricingTitle: "Opzioni e prezzi",
    pricingIntro: "Scegli come accedere ai contatti dei candidati.",
    individualTitle: "Sblocco singolo contatto",
    individualPrice: (ron) => `${ron} RON / contatto UE`,
    individualBody: "Pagamento una tantum per sbloccare i contatti di un candidato UE disponibile.",
    subscriptionTitle: "Abbonamento mensile",
    subscriptionPrice: (ron) => `${ron} RON / mese`,
    subscriptionBody: "Contatti illimitati dei lavoratori UE disponibili e accesso all'elenco non UE mentre l'abbonamento è attivo.",
    pricingNote: "L'abbonamento si rinnova automaticamente ogni mese e può essere annullato in qualsiasi momento dal tuo account. I contatti non UE non sono inclusi: prezzo e condizioni vengono concordati separatamente per iscritto prima del pagamento.",
    faqTitle: "Domande frequenti",
    faqs: [
      { question: "Chi paga l'accesso alla piattaforma?", answer: "I candidati possono registrarsi gratuitamente. Le aziende pagano per sbloccare un singolo contatto UE oppure scelgono l'abbonamento mensile. I costi per i lavoratori non UE vengono comunicati separatamente per iscritto." },
      { question: "Quanto dura l'assunzione di un candidato non UE?", answer: "Non possiamo garantire una tempistica unica. Dipende dalla situazione del candidato, dai documenti e dalle procedure delle autorità. Contattaci per discutere i passaggi e le aspettative del tuo caso." },
      { question: "I candidati sono verificati in modo indipendente?", answer: "I profili sono compilati dai candidati e possono contenere esperienza e attestati dichiarati. Non presentiamo queste informazioni come verifiche indipendenti; consigliamo di parlare direttamente con la persona e controllare i documenti pertinenti prima dell'assunzione." },
      { question: "Posso annullare l'abbonamento?", answer: "Sì. L'abbonamento si rinnova ogni mese e può essere annullato in qualsiasi momento dall'account, usando “Gestisci abbonamento”. I contatti sbloccati singolarmente restano accessibili dopo la scadenza." },
    ],
    finalTitle: "Pronto a completare il tuo team?",
    finalIntro: "Crea un account aziendale per esplorare i profili oppure contattaci per informazioni sul reclutamento di lavoratori non UE.",
    createAccount: "Crea un account aziendale",
    finalContact: "Richiedi un colloquio",
  },
  de: {
    eyebrow: "Fidelis Workforce · Lösungen für Unternehmen",
    title: "Einfachere Personalsuche für Ihr Unternehmen – aus der EU und aus Drittstaaten",
    intro: "Durchsuchen Sie registrierte Profile und sehen Sie Beruf, Erfahrung, Verfügbarkeit und angegebene Nachweise. Kontaktdaten erhalten Sie je nach gewählter Zugangsoption. Für Arbeitskräfte aus Drittstaaten informiert Sie unser Team separat über die nächsten Schritte und Bedingungen.",
    plansCta: "Preise ansehen",
    contactCta: "Kontaktieren Sie uns",
    servicesTitle: "Unser Angebot für Unternehmen",
    servicesIntro: "Klare Werkzeuge, um passende Profile zu finden und direkt Kontakt aufzunehmen.",
    services: [
      { title: "Profile mit hilfreichen Angaben", body: "Sehen Sie Kategorie, Beruf, Ort, Erfahrung und Verfügbarkeit. Profile können angegebene Nachweise und vom Bewerber hochgeladene Dateien enthalten." },
      { title: "Suchen und vormerken", body: "Durchsuchen Sie Arbeitskräfte nach Kategorien, filtern Sie nach Beruf und speichern Sie interessante Profile für später." },
      { title: "Transparenter Kontaktzugang", body: "Schalten Sie einen Kontakt einzeln frei oder wählen Sie das Monatsabo für unbegrenzte Kontakte verfügbarer EU-Arbeitskräfte." },
      { title: "Anfragen für Arbeitskräfte aus Drittstaaten", body: "Mit einem aktiven Abo sehen Sie die Liste aus Drittstaaten und können unserem Team eine Anfrage senden. Bedingungen und Kosten werden separat schriftlich vereinbart." },
    ],
    sectorsTitle: "Branchen und Berufe",
    stepsTitle: "So funktioniert es",
    steps: [
      { title: "Firmenkonto erstellen", body: "Vervollständigen Sie Ihr Firmenprofil und geben Sie an, welche Kategorien Sie suchen." },
      { title: "Zugangsoption wählen", body: "Schalten Sie einen EU-Kontakt frei oder wählen Sie ein Abo für wiederkehrenden Profilzugang." },
      { title: "Profile ansehen und speichern", body: "Vergleichen Sie Beruf, Erfahrung, Ort und die von Bewerbern angegebene Verfügbarkeit." },
      { title: "Kontakt aufnehmen und Schritte vereinbaren", body: "Kontaktieren Sie EU-Bewerber direkt. Für Arbeitskräfte aus Drittstaaten senden Sie eine Anfrage und erhalten die Bedingungen separat schriftlich." },
    ],
    benefitsTitle: "Warum Fidelis Workforce",
    benefits: [
      { title: "Klare Preise", body: "Die Preise für den Kontaktzugang werden vor der Zahlung angezeigt." },
      { title: "Mehr Kontrolle", body: "Durchsuchen Sie verfügbare Kategorien, prüfen Sie Profile und wählen Sie Ihre Gesprächspartner selbst." },
      { title: "Direkter Kontakt", body: "Nach Freischaltung sprechen Sie direkt mit dem Bewerber über Erfahrung und Arbeitsbedingungen." },
    ],
    pricingTitle: "Zugangsoptionen und Preise",
    pricingIntro: "Wählen Sie, wie Sie auf die Kontaktdaten der Bewerber zugreifen möchten.",
    individualTitle: "Einzelnen Kontakt freischalten",
    individualPrice: (ron) => `${ron} RON / EU-Kontakt`,
    individualBody: "Einmalige Zahlung, um die Kontaktdaten einer verfügbaren EU-Arbeitskraft freizuschalten.",
    subscriptionTitle: "Monatsabo",
    subscriptionPrice: (ron) => `${ron} RON / Monat`,
    subscriptionBody: "Unbegrenzte Kontakte verfügbarer EU-Arbeitskräfte und Zugang zur Liste aus Drittstaaten, solange das Abo aktiv ist.",
    pricingNote: "Das Abo verlängert sich automatisch monatlich und kann jederzeit im Konto gekündigt werden. Kontakte aus Drittstaaten sind nicht enthalten: Preis und Bedingungen werden vor der Zahlung separat schriftlich vereinbart.",
    faqTitle: "Häufige Fragen",
    faqs: [
      { question: "Wer bezahlt den Plattformzugang?", answer: "Bewerber können sich kostenlos registrieren. Unternehmen bezahlen für die Freischaltung eines einzelnen EU-Kontakts oder wählen das Monatsabo. Kosten für Arbeitskräfte aus Drittstaaten werden separat schriftlich mitgeteilt." },
      { question: "Wie lange dauert die Einstellung einer Arbeitskraft aus einem Drittstaat?", answer: "Eine einheitliche Dauer können wir nicht garantieren. Sie hängt von der Situation, den Unterlagen und den Verfahren der Behörden ab. Kontaktieren Sie uns, um die Schritte und Erwartungen für Ihren Fall zu besprechen." },
      { question: "Werden Bewerber unabhängig überprüft?", answer: "Die Profile werden von den Bewerbern erstellt und können angegebene Erfahrung und Nachweise enthalten. Wir stellen diese Angaben nicht als unabhängig überprüft dar. Wir empfehlen, direkt mit der Person zu sprechen und relevante Dokumente vor der Einstellung zu prüfen." },
      { question: "Kann ich das Abo kündigen?", answer: "Ja. Das Abo verlängert sich monatlich und kann jederzeit im Konto über „Abo verwalten“ gekündigt werden. Einzeln freigeschaltete Kontakte bleiben danach zugänglich." },
    ],
    finalTitle: "Möchten Sie Ihr Team verstärken?",
    finalIntro: "Erstellen Sie ein Firmenkonto, um Profile anzusehen, oder kontaktieren Sie uns für Informationen zur Vermittlung von Arbeitskräften aus Drittstaaten.",
    createAccount: "Firmenkonto erstellen",
    finalContact: "Gespräch anfragen",
  },
};
