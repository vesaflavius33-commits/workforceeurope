import type { Texts } from "./ro";

export const de: Texts = {
  language: "Sprache",
  navCompanies: "Firmen",
  navAccount: "Firmenkonto",
  privacyShort: "Datenschutz",
  termsShort: "AGB",
  back: "Zurück",

  homeTitle: "Arbeitskräfte und Firmen",
  homeTitleAccent: "an einem Ort",
  homeIntro:
    "Sie suchen Arbeit? Registrieren Sie sich kostenlos. Sie suchen Personal? Finden Sie Arbeitskräfte nach Kategorie.",
  findJob: "Ich suche Arbeit",
  findWorkers: "Ich suche Personal",
  workersByCategory: "Arbeitskräfte nach Kategorie",
  fullListInAccount: "Die vollständige Liste sehen Sie im Firmenkonto.",
  workerCount: (n) => `${n} ${n === 1 ? "Arbeitskraft" : "Arbeitskräfte"}`,
  companies: "Registrierte Firmen",
  companiesHiring: "Firmen, die Personal suchen.",
  seeAll: "Alle ansehen",

  listFailed: "Die Liste konnte nicht geladen werden. Laden Sie die Seite neu.",
  loading: "Wird geladen...",
  filterByHiring: "Nach gesuchtem Personal filtern",
  allCategories: "Alle Kategorien",
  noCompanyInCategory: "Derzeit sucht keine Firma in dieser Kategorie.",
  noCompanies: "Es ist noch keine Firma eingetragen.",
  addCompany: "Ihre Firma eintragen",
  lookingFor: "Sucht:",

  categories: {
    constructii: {
      label: "Bau und Installation",
      examples: "Maurer, Maler, Elektriker, Schweißer",
    },
    transport: {
      label: "Transport und Lager",
      examples: "Fahrer, Kuriere, Staplerfahrer",
    },
    productie: {
      label: "Fabrik und Landwirtschaft",
      examples: "Maschinenbediener, Verpackung, Saisonkräfte",
    },
    servicii: {
      label: "Gastronomie, Reinigung, Pflege",
      examples: "Köche, Kellner, Reinigungskräfte, Betreuer",
    },
    altele: { label: "Sonstiges", examples: "Jeder andere Beruf" },
  },

  freeForWorkers: "100 % kostenlos für Arbeitskräfte",
  registerTitle: "Finden Sie Arbeit",
  registerTitleAccent: "in 3 Minuten",
  registerIntro:
    "Füllen Sie das Formular aus. Firmen, die Personal wie Sie suchen, melden sich direkt bei Ihnen.",
  fullName: "Vor- und Nachname",
  phone: "Telefon",
  city: "Stadt",
  citizenship: "Staatsangehörigkeit",
  chooseCitizenship: "Staatsangehörigkeit wählen",
  citizenEu: "EU, EWR oder Schweiz",
  citizenNonEu: "Außerhalb der EU (Drittstaat)",
  euWorkers: "Arbeitskräfte aus der EU",
  nonEuWorkers: "Arbeitskräfte aus Drittstaaten",
  nonEuIntro:
    "Die Liste sehen nur Firmen mit Abo. Kontaktdaten werden nicht angezeigt: Schreiben Sie uns, den Preis vereinbaren wir für jede Arbeitskraft einzeln.",
  requestWorker: "Diese Arbeitskraft anfragen",
  requestSubject: "Anfrage Arbeitskraft aus Drittstaat",
  category: "Kategorie",
  chooseCategory: "Kategorie wählen",
  trade: "Beruf (z. B. Maurer, Fahrer)",
  experienceYears: "Jahre Berufserfahrung",
  certificatesTitle: "Nachweise und Zertifikate (optional)",
  certificatesPlaceholder: "Z. B. Schweißer, Gütertransport, Personenbeförderung",
  certificatesWhich: "Welche Nachweise Sie haben",
  certificatesUpload: "Nachweise hochladen",
  certificatesHelp: (files, mb) =>
    `Höchstens ${files} PDF-, JPG- oder PNG-Dateien mit je maximal ${mb} MB. Decken Sie persönliche Kennnummern und Ausweisnummern ab, falls sie zu sehen sind. Nur Firmen mit Zugang zu Ihren Kontaktdaten können die Dateien öffnen.`,
  consentBefore:
    "Ich bin damit einverstanden, dass meine Daten verwendet werden, damit Firmen mich kontaktieren können, gemäß der ",
  consentLink: "Datenschutzerklärung",
  sending: "Wird gesendet...",
  register: "Registrieren",

  forWorkers: "Für Arbeitskräfte",
  forCompanies: "Für Firmen",
  accountTitle: "Finden Sie das Personal,",
  accountTitleAccent: "das Sie brauchen",
  accountIntro:
    "Erstellen Sie ein Konto oder melden Sie sich an, um die Kandidaten zu sehen.",
  email: "E-Mail",
  password: "Passwort (mindestens 6 Zeichen)",
  createAccount: "Konto erstellen",
  signIn: "Anmelden",
  haveAccount: "Ich habe schon ein Konto",
  signOut: "Abmelden",

  companyName: "Name der Firma",
  companyField: "Branche der Firma (z. B. Bau)",
  minTwoCharacters: "Mindestens 2 Zeichen",
  whoDoYouNeed: "Wen suchen Sie?",
  hiringDetails: "Details (z. B. 3 Maurer und 2 Elektriker)",
  publicNotice:
    "Stadt, Branche und gesuchtes Personal erscheinen öffentlich in der Firmenliste. Firmenname und E-Mail werden nicht angezeigt, schreiben Sie sie daher nicht in die Details.",
  completeProfile:
    "Füllen Sie das Firmenprofil aus, um die Arbeitskräfte zu sehen",
  companyProfile: "Firmenprofil",
  saving: "Wird gespeichert...",
  saveProfile: "Profil speichern",

  availableWorkers: "Verfügbare Arbeitskräfte",
  searchTrade: "Nach Beruf suchen (z. B. Maurer)",
  subscriptionActive: "Abo aktiv: Sie sehen alle Kontakte von Arbeitskräften aus der EU.",
  subscriptionUnpaid:
    "Die Abo-Zahlung ist fehlgeschlagen. Aktualisieren Sie Ihre Karte.",
  manageSubscription: "Abo verwalten",
  subscriptionPrice: (ron) => `Monatsabo: ${ron} RON / Monat`,
  subscriptionIntro:
    "Unbegrenzte Kontakte von Arbeitskräften aus der EU und die Liste der Arbeitskräfte aus Drittstaaten, solange das Abo aktiv ist. Es verlängert sich automatisch jeden Monat und ist jederzeit kündbar.",
  subscribe: "Abonnieren",
  noWorkers: "Keine Arbeitskräfte gefunden.",
  yearsOfExperience: (n) => `${n} ${n === 1 ? "Jahr" : "Jahre"} Erfahrung`,
  declaredCertificates: "Angegebene Nachweise:",
  seeFiles: "siehe Dateien",
  fileCount: (n) => `Dateien: ${n}`,
  certificate: "Nachweis",
  viewCertificates: "Nachweise ansehen",
  unlockContact: (ron) => `Kontakt freischalten (${ron} RON)`,

  messages: {
    registered:
      "Die Registrierung war erfolgreich! Firmen werden sich bei Ihnen melden.",
    registerFailed: "Fehler, bitte versuchen Sie es erneut.",
    filesInvalid:
      "Sie können höchstens 5 PDF-, JPG- oder PNG-Dateien mit je maximal 5 MB hochladen.",
    uploadFailed:
      "Die Nachweise konnten nicht hochgeladen werden. Bitte versuchen Sie es erneut.",
    accountCreated:
      "Konto erstellt. Bestätigen Sie die erhaltene E-Mail und melden Sie sich dann an. Die Firma erscheint nach der ersten Anmeldung in der Liste.",
    wrongLogin: "E-Mail oder Passwort ist falsch.",
    emailNotConfirmed:
      "Bestätigen Sie zuerst Ihre Adresse über die erhaltene E-Mail.",
    accountExists: "Es gibt bereits ein Konto mit dieser E-Mail.",
    weakPassword: "Das Passwort ist zu schwach. Wählen Sie ein längeres.",
    tooManyAttempts:
      "Zu viele Versuche. Warten Sie kurz und versuchen Sie es erneut.",
    authFailed: "Das hat nicht geklappt. Bitte versuchen Sie es erneut.",
    workersFailed:
      "Die Liste der Arbeitskräfte konnte nicht geladen werden. Laden Sie die Seite neu.",
    contactsFailed:
      "Die Kontakte konnten nicht geladen werden. Laden Sie die Seite neu.",
    subscriptionPending:
      "Das Abo wird aktiviert. Laden Sie die Seite in einigen Sekunden neu.",
    paymentFailed: "Fehler bei der Zahlung.",
    alreadySubscribed: "Sie haben bereits ein Abo. Nutzen Sie „Abo verwalten“.",
    certificatesFailed: "Die Nachweise konnten nicht geöffnet werden.",
    profileLoadFailed:
      "Das Profil konnte nicht geladen werden. Laden Sie die Seite neu.",
    profileSaved: "Gespeichert. Ihre Firma erscheint in der öffentlichen Liste.",
    profileSaveFailed:
      "Das Profil wurde nicht gespeichert. Bitte versuchen Sie es erneut.",
  },

  legalNotice:
    "Diese Übersetzung dient nur zur Information. Bei Abweichungen gilt die rumänische Fassung.",
  legal: {
    privacy: {
      title: "Datenschutzerklärung",
      sections: [
        {
          heading: "",
          text: ["Verantwortlicher: WorkForceEurope, Kontakt: {email}."],
        },
        {
          heading: "Welche Daten wir erheben",
          text: [
            "Von Arbeitskräften: Name, Telefon, Stadt, Staatsangehörigkeit (EU oder Drittstaat), Kategorie, Beruf und Jahre Berufserfahrung, die Sie im Formular angeben, sowie Datum und Uhrzeit Ihrer Einwilligung. Optional die Nachweise und Zertifikate, die Sie hochladen.",
            "Von Firmen: E-Mail-Adresse und Passwort des Kontos sowie die Liste der freigeschalteten Kontakte und der Status des Abos. Bei der Kontoerstellung fragen wir auch das Firmenprofil ab: Name, Stadt, Branche und gesuchtes Personal. Kartendaten werden direkt bei Stripe eingegeben; wir sehen und speichern sie nicht.",
            "Die gewählte Sprache wird nur in Ihrem Browser gespeichert.",
          ],
        },
        {
          heading: "Wofür wir sie verwenden",
          text: [
            "Daten der Arbeitskräfte: um Sie mit Firmen in Kontakt zu bringen, die Personal suchen. Auf der Startseite ist öffentlich nur die Anzahl der Arbeitskräfte je Kategorie zu sehen. Firmen mit Konto sehen nur Ihre Kategorie, Ihren Beruf, Ihre Stadt und Ihre Erfahrung. Sie sehen auch, welche Nachweise Sie angeben und ob Sie aus der EU oder einem Drittstaat kommen. Name, Telefonnummer und die Dateien der Nachweise werden nur für Firmen sichtbar, die für die Freischaltung Ihres Kontakts bezahlen oder ein aktives Abo haben. Wenn Sie aus einem Drittstaat kommen, sehen nur Firmen mit aktivem Abo Ihr Profil. Name, Telefonnummer und Dateien geben wir nur an Firmen weiter, die Sie einstellen möchten und mit denen wir einen Preis vereinbaren.",
            "Daten der Firmen: für Anmeldung, Zahlung und Zugang zu den freigeschalteten Kontakten. Stadt, Branche und gesuchtes Personal erscheinen in der öffentlichen Liste auf der Website; Firmenname und E-Mail werden nicht angezeigt.",
          ],
        },
        {
          heading: "Rechtsgrundlage",
          text: [
            "Für Arbeitskräfte: Ihre Einwilligung, die Sie durch Ankreuzen des Kästchens im Formular geben. Sie können sie jederzeit widerrufen.",
            "Für Firmen: die Vertragserfüllung, also die Erbringung der angeforderten Leistung.",
          ],
        },
        {
          heading: "Wie lange wir die Daten speichern",
          text: [
            "Daten der Arbeitskräfte: solange Sie an einer Arbeitsstelle interessiert sind oder bis Sie die Löschung verlangen.",
            "Daten der Firmen: solange das Konto aktiv ist oder bis Sie die Löschung verlangen.",
          ],
        },
        {
          heading: "Ihre Rechte",
          text: [
            "Sie können Auskunft, Berichtigung oder Löschung Ihrer Daten verlangen, indem Sie an die oben genannte Kontaktadresse schreiben. Sie haben das Recht, eine Beschwerde bei der rumänischen Datenschutzbehörde ANSPDCP (dataprotection.ro) einzureichen.",
          ],
        },
        {
          heading: "Wer uns unterstützt",
          text: [
            "Wir nutzen Supabase zur Datenspeicherung, Vercel für das Hosting und Stripe für die Zahlungen der Firmen.",
            "Siehe auch: {termini}.",
          ],
        },
      ],
    },
    termini: {
      title: "Allgemeine Geschäftsbedingungen",
      sections: [
        {
          heading: "",
          text: [
            "WorkForceEurope bringt Arbeitskräfte und Firmen zusammen. Wir sind kein Arbeitgeber und garantieren keine Anstellung.",
          ],
        },
        {
          heading: "Für Arbeitskräfte",
          text: [
            "Die Registrierung ist kostenlos. Sie verpflichten sich, echte und aktuelle Daten anzugeben und nur Nachweise hochzuladen, die Ihnen gehören.",
          ],
        },
        {
          heading: "Für Firmen",
          text: [
            "Bei der Kontoerstellung gibt die Firma echte Daten an: Name, Stadt, Branche und gesuchtes Personal. Stadt, Branche und gesuchtes Personal erscheinen öffentlich in der Firmenliste, solange das Konto besteht. Der Firmenname wird nicht öffentlich angezeigt.",
            "Die Freischaltung eines Kandidatenkontakts kostet {contact} RON als einmalige Zahlung über Stripe.",
            "Das Monatsabo kostet {sub} RON pro Monat und bietet Zugang zu den Kontakten aller verfügbaren Arbeitskräfte aus der EU, solange es aktiv ist. Es verlängert sich automatisch jeden Monat über Stripe, bis Sie es in Ihrem Konto über die Schaltfläche „Abo verwalten“ kündigen. Nach dem Ende des Abos bleiben nur die einzeln freigeschalteten Kontakte sichtbar.",
            "Die Liste der Arbeitskräfte aus Drittstaaten ist nur mit aktivem Abo sichtbar. Ihre Kontaktdaten sind nicht im Abo enthalten und können nicht einzeln freigeschaltet werden. Die Firma schreibt uns, und der Preis wird für jede Arbeitskraft einzeln und vor jeder Zahlung schriftlich vereinbart. Gezahlt wird in drei Etappen: bei Vertragsabschluss, bei Erteilung des Visums und bei der Einstellung.",
            "Die Kontakte dürfen nur für Stellenangebote verwendet werden, nicht für Werbung oder Weiterverkauf.",
            "Die Nachweise werden von den Arbeitskräften hochgeladen. WorkForceEurope prüft sie nicht; die Firma muss vor der Einstellung die Originale verlangen.",
          ],
        },
        {
          heading: "Erstattungen",
          text: [
            "Die Zahlung für einen freigeschalteten Kontakt wird nicht erstattet, es sei denn, die Daten sind offensichtlich falsch. Schreiben Sie uns an {email}.",
          ],
        },
        {
          heading: "Personenbezogene Daten",
          text: ["Wie wir Daten verwenden, steht hier: {privacy}."],
        },
      ],
    },
  },
};
