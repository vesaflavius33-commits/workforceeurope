import type { Texts } from "./ro";

export const de: Texts = {
  language: "Sprache",
  navWorker: "Bewerberkonto",
  signedIn: "Angemeldet",
  myAccountDetails: "Mein Konto (Verfügbarkeit und Daten)",
  navAccount: "Firmenkonto",
  privacyShort: "Datenschutz",
  termsShort: "AGB",
  contactShort: "Kontakt",
  menuOpen: "Menü",
  menuClose: "Menü schließen",
  homeShort: "Startseite",
  menuCollapse: "Menü einklappen",
  menuExpand: "Menü ausklappen",
  accountHome: "Mein Konto",
  companyWelcomeTitle: "Willkommen im Konto Ihrer Firma",
  companyWelcomeIntro: "Das ist Ihr Konto. Hier finden Sie passendes Personal, behalten die ausgewählten Personen und verwalten Firma und Abo.",
  workerWelcomeTitle: "Willkommen in Ihrem Konto",
  workerWelcomeIntro: "Das ist Ihr Konto. Hier sagen Sie Firmen, wann Sie anfangen können, halten Ihre Daten aktuell und ändern Ihr Passwort.",
  tileFindStaff: "Personal nach Kategorie ansehen und Kontakte freischalten",
  tileChosen: "Ihre ausgewählten Personen an einem Ort",
  tileProfile: "Firmendaten und Abo",
  tilePassword: "Neues Passwort wählen",
  tileContact: "Schreiben Sie uns bei Fragen",
  tileAvailability: "Sagen Sie Firmen, wann Sie anfangen können",
  tileDetails: "Telefon, Stadt, Beruf, Erfahrung",
  contactBadge: "Wir sind für Sie da",
  contactTitle: "Kontaktieren Sie uns",
  contactIntro: "Haben Sie eine Frage zur Website, zu Ihrem Konto oder zur Einstellung? Schreiben Sie uns hier, wir antworten so schnell wie möglich.",
  contactReply: "Wir antworten in der Regel innerhalb von 1–2 Werktagen.",
  formName: "Ihr Name",
  formEmail: "Ihre E-Mail-Adresse",
  formWho: "Wer sind Sie?",
  formWhoCompany: "Firma",
  formWhoWorker: "Ich suche Arbeit",
  formMessage: "Ihre Nachricht",
  formSend: "Nachricht senden",
  formSending: "Wird gesendet...",
  formSentTitle: "Nachricht gesendet!",
  formSentText: "Wir antworten an Ihre E-Mail-Adresse, meist innerhalb von 1–2 Werktagen.",
  formNewMessage: "Weitere Nachricht schreiben",
  formError: "Die Nachricht konnte nicht gesendet werden. Versuchen Sie es erneut oder schreiben Sie uns direkt an ",
  formInvalid: "Bitte alle Felder ausfüllen. Die Nachricht muss mindestens 10 Zeichen lang sein.",
  formTooMany: "Sie haben zu viele Nachrichten gesendet. Versuchen Sie es in einigen Minuten erneut.",
  formPrivacy: "Wir verwenden Ihre Daten nur, um Ihnen zu antworten.",
  contactDirect: "Oder schreiben Sie uns direkt an",
  back: "Zurück",
  backHome: "Zurück zur Startseite",
  backToAccount: "Zurück zu meinem Konto",

  homeTitle: "Fleißige Menschen und seriöse Firmen,",
  homeTitleAccent: "von Angesicht zu Angesicht",
  homeIntro:
    "Sie suchen Arbeit? Kostenlos registrieren.\nSie suchen Leute? Personal nach Kategorie.",
  findJob: "Registrieren und Arbeit finden",
  findWorkers: "Personal für Ihre Firma",
  registerCompany: "Firma registrieren und Personal finden",
  offerTitle: "Was wir bieten",
  offerIntro:
    "Hier treffen Menschen, die arbeiten wollen, auf Firmen, die sie brauchen.",
  offerWorkersTitle: "Für Arbeitsuchende",
  offerWorkersBadge: "Kostenlos",
  offerWorkersPoints: [
    "Kostenlos registrieren, in wenigen Minuten",
    "Wählen Sie, wann Sie anfangen können: sofort, nach der Kündigungsfrist oder ab einem Datum",
    "Firmen, die Leute wie Sie brauchen, melden sich direkt bei Ihnen",
    "Name und Telefon sehen nur Firmen, die dafür bezahlen",
  ],
  offerCompaniesTitle: "Für Firmen",
  offerCompaniesBadge: "Personal nach Kategorie",
  offerCompaniesPoints: (contact, sub) => [
    `Personal nach Kategorie, mit Beruf, Stadt, Alter, Erfahrung und Verfügbarkeit`,
    `Einen Kontakt für ${contact} RON freischalten`,
    `Oder unbegrenzte Kontakte im Abo für ${sub} RON im Monat`,
    `Personal aus Drittstaaten: wir helfen bei Vertrag, Visum und Einstellung`,
  ],
  workersByCategory: "Arbeitskräfte nach Kategorie",
  fullListInAccount: "Die vollständige Liste sehen Sie im Firmenkonto.",
  beFirst: "Jetzt als Erste/r registrieren",
  workerCount: (n) => `${n} ${n === 1 ? "Arbeitskraft" : "Arbeitskräfte"}`,
  registeredStaff: "Registriertes Personal",
  companies: "Registrierte Firmen",

  loading: "Wird geladen...",
  allCategories: "Alle Kategorien",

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
  registerTitle: "Ihr Können",
  registerTitleAccent: "ist gefragt",
  registerIntro:
    "Füllen Sie das Formular aus. Firmen, die Personal wie Sie suchen, melden sich direkt bei Ihnen.",
  fullName: "Vor- und Nachname",
  birthDate: "Geburtsdatum",
  birthDateHint: "Sie müssen zwischen 16 und 80 Jahre alt sein.",
  addBirthDate: "Tragen Sie Ihr Geburtsdatum ein. Nach dem Speichern kann es nicht mehr geändert werden.",
  saveBirthDate: "Geburtsdatum speichern",
  birthDateFailed: "Das Geburtsdatum wurde nicht gespeichert. Prüfen Sie das Datum und versuchen Sie es erneut.",
  ageYears: (n: number) => `${n} Jahre`,
  workerFixedNote: (email: string) =>
    `Name, Geburtsdatum und E-Mail-Adresse können nicht geändert werden. Falls sie korrigiert werden müssen, schreiben Sie uns an ${email}.`,
  phone: "Telefon",
  city: "Stadt",
  citizenship: "Staatsangehörigkeit",
  chooseCitizenship: "Staatsangehörigkeit wählen",
  citizenEu: "EU, EWR oder Schweiz",
  citizenNonEu: "Außerhalb der EU (Drittstaat)",
  euWorkers: "Arbeitskräfte aus der EU",
  nonEuWorkers: "Personal aus Drittstaaten",
  nonEuIntro: "Die Liste ist nur für Firmen mit Abo verfügbar.",
  requestWorker: "Diese Arbeitskraft anfragen",
  requestSending: "Anfrage wird gesendet…",
  requestSent: "✓ Anfrage gesendet. Wir melden uns bald.",
  requestFailed: "Die Anfrage konnte nicht gesendet werden. Bitte erneut versuchen.",
  requestSubject: "Anfrage Personal aus Drittstaaten",
  category: "Kategorie",
  chooseCategory: "Kategorie wählen",
  trade: "Beruf (z. B. Maurer, Fahrer)",
  experienceYears: "Jahre Berufserfahrung",
  certificatesTitle: "Nachweise und Zertifikate (optional)",
  certificatesPlaceholder: "Z. B. Schweißer, Gütertransport, Personenbeförderung",
  certificatesWhich: "Welche Nachweise Sie haben",
  certificatesUpload: "Nachweise hochladen",
  certificatesHelp: (files, mb) =>
    `Höchstens ${files} PDF-, JPG- oder PNG-Dateien mit je maximal ${mb} MB. Große Handyfotos werden automatisch verkleinert. Decken Sie persönliche Kennnummern und Ausweisnummern ab, falls sie zu sehen sind. Nur Firmen mit Zugang zu Ihren Kontaktdaten können die Dateien öffnen.`,
  consentBefore:
    "Ich bin damit einverstanden, dass meine Daten verwendet werden, damit Firmen mich kontaktieren können, gemäß der ",
  consentLink: "Datenschutzerklärung",
  sending: "Wird gesendet...",
  register: "Registrieren",
  companyCreated: "Ihr Firmenkonto wurde erstellt!",
  confirmCompanyEmail:
    "Letzter Schritt: Öffnen Sie die erhaltene E-Mail und bestätigen Sie Ihre Adresse. Der Link führt Sie direkt zu Ihrem Firmenkonto.",
  companyCreatedText:
    "Nach der Bestätigung sehen Sie die verfügbaren Arbeitskräfte nach Kategorien und können sie kontaktieren.",
  profileCreated: "Ihr Profil wurde erstellt!",
  profileCreatedText:
    "Firmen, die Arbeitskräfte wie Sie brauchen, werden sich in Kürze bei Ihnen melden.",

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
  companyPhone: "Telefon der Firma (sehen nur wir)",
  fixedDetailsNote: (email: string) =>
    `Name, Stadt und Telefon können nach der Anmeldung nicht mehr geändert werden. Falls sie korrigiert werden müssen, schreiben Sie uns an ${email}.`,
  companyField: "Branche der Firma (z. B. Bau)",
  minTwoCharacters: "Mindestens 2 Zeichen",
  whoDoYouNeed: "Wen suchen Sie?",
  hiringDetails: "Details (z. B. 3 Maurer und 2 Elektriker)",
  publicNotice:
    "Die Daten der Firma sind nicht öffentlich. Auf der Website ist nur die Anzahl der registrierten Firmen zu sehen.",
  completeProfile:
    "Füllen Sie das Firmenprofil aus, um die Arbeitskräfte zu sehen",
  companyProfile: "Firmenprofil",
  saving: "Wird gespeichert...",
  saveProfile: "Profil speichern",

  availableWorkers: "Verfügbare Arbeitskräfte",
  findStaffSection: "Personal suchen",
  staffTotal: (n: number) => `${n} registriert`,
  contactSection: "Kontaktieren Sie uns",
  chooseWorker: "☆ Merken",
  chosenWorker: "★ Gemerkt",
  chosenSection: "Gemerktes Personal",
  chosenEmpty: "Tippen Sie bei interessanten Personen auf „☆ Merken“, dann finden Sie sie hier.",
  searchTrade: "Nach Beruf suchen (z. B. Maurer)",
  subscriptionActive: "Abo aktiv: Sie sehen alle Kontakte von Arbeitskräften aus der EU.",
  subscriptionActiveShort: "Abo aktiv",
  subscribeFor: (ron: number) => `Abonnieren · ${ron} RON / Monat`,
  subscriptionUnpaidShort: "Abo-Zahlung fehlgeschlagen",
  subscriptionUnpaid:
    "Die Abo-Zahlung ist fehlgeschlagen. Aktualisieren Sie Ihre Karte.",
  manageSubscription: "Abo verwalten",
  subscriptionPrice: (ron) => `Monatsabo: ${ron} RON / Monat`,
  subscriptionIntro:
    "Unbegrenzte Kontakte von Arbeitskräften aus der EU und die Liste des Personals aus Drittstaaten, solange das Abo aktiv ist. Es verlängert sich automatisch jeden Monat und ist jederzeit kündbar.",
  subscribe: "Abonnieren",
  noWorkers: "Keine Arbeitskräfte gefunden.",
  showAllWorkers: "Alle Arbeitskräfte anzeigen",
  yearsOfExperience: (n) => `${n} ${n === 1 ? "Jahr" : "Jahre"} Erfahrung`,
  declaredCertificates: "Angegebene Nachweise:",
  seeFiles: "siehe Dateien",
  fileCount: (n) => `Dateien: ${n}`,
  chooseFiles: "Dateien wählen",
  noFilesChosen: "Keine Datei gewählt",
  filesChosen: (n: number) => `${n} Dateien gewählt`,
  certificate: "Nachweis",
  viewCertificates: "Nachweise ansehen",
  unlockContact: (ron) => `Kontakt freischalten (${ron} RON)`,

  workerAccount: "Mein Konto als Arbeitskraft",
  noWorkerAccount: "Noch kein Konto? Registrieren",
  haveCompanyAccount: "Sie haben schon ein Firmenkonto? Hier anmelden",
  haveWorkerAccount:
    "Sie haben schon ein Konto als Arbeitskraft? Hier anmelden",
  passwordShort: "Passwort",
  forgotPassword: "Passwort vergessen",
  resetSent:
    "Wir haben Ihnen eine E-Mail geschickt. Öffnen Sie den Link und wählen Sie dann auf Ihrer Seite ein neues Passwort.",
  confirmEmail:
    "Letzter Schritt: Öffnen Sie die erhaltene E-Mail und bestätigen Sie Ihre Adresse. Erst dann sehen Firmen Sie.",
  goToMyPage: "Zu meiner Seite",
  chooseAvailability: "Wählen Sie unten, wann Sie anfangen können.",
  profileHidden: "Ihr Profil ist verborgen: Firmen sehen Sie nicht.",
  availability: "Verfügbarkeit",
  lookingForWork: "Ich suche Arbeit",
  lookingForWorkHelp: "Ohne Häkchen sehen Firmen Sie nicht mehr in der Liste.",
  employedNow: "Ich habe derzeit einen Arbeitsvertrag",
  whenCanYouStart: "Wann können Sie anfangen?",
  startNow: "Sofort",
  startAfterNotice: "Nach der Kündigungsfrist beim jetzigen Arbeitgeber",
  startFromDate: "Ab einem bestimmten Datum",
  noticeDays: "Wie viele Tage Kündigungsfrist?",
  startDate: "Verfügbar ab",
  myDetails: "Meine Daten",
  editDetails: "Daten ändern",
  editAvailability: "Verfügbarkeit ändern",
  cancel: "Abbrechen",
  saveChanges: "Speichern",
  changesSaved: "Ihre Änderungen wurden gespeichert.",
  changePassword: "Passwort ändern",
  passwordChanged: "Das Passwort wurde geändert.",
  hasContract: "Hat derzeit einen Arbeitsvertrag",
  availableNow: "Sofort verfügbar",
  hello: (name) => `Hallo, ${name}!`,
  availableAfterNotice: (n) => `Verfügbar nach Kündigungsfrist: ${n} ${n === 1 ? "Tag" : "Tage"}`,
  availableFromDate: (date) => `Verfügbar ab ${date}`,

  messages: {
    emailNeeded: "Geben Sie zuerst Ihre E-Mail-Adresse ein.",
    registerFailed: "Fehler, bitte versuchen Sie es erneut.",
    filesInvalid:
      "Sie können höchstens 5 PDF-, JPG- oder PNG-Dateien mit je maximal 10 MB hochladen.",
    uploadFailed:
      "Die Nachweise konnten nicht hochgeladen werden. Bitte versuchen Sie es erneut.",
    wrongLogin: "E-Mail oder Passwort ist falsch.",
    emailNotConfirmed:
      "Bestätigen Sie zuerst Ihre Adresse über die erhaltene E-Mail.",
    accountExists: "Es gibt bereits ein Konto mit dieser E-Mail.",
    weakPassword: "Das Passwort ist zu schwach. Wählen Sie ein längeres.",
    tooManyAttempts:
      "Zu viele Versuche. Warten Sie kurz und versuchen Sie es erneut.",
    authFailed: "Das hat nicht geklappt. Bitte versuchen Sie es erneut.",
    connectionFailed: "Keine Verbindung möglich. Prüfe das Internet oder schalte den Werbeblocker für diese Seite aus und versuche es erneut.",
    emailInvalid: "Die E-Mail-Adresse ist ungültig. Prüfe sie und versuche es erneut.",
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
    profileSaved: "Das Firmenprofil wurde gespeichert.",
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
          text: ["Verantwortlicher: Fidelis Workforce, Kontakt: {email}."],
        },
        {
          heading: "Welche Daten wir erheben",
          text: [
            "Von Arbeitskräften: Name, Geburtsdatum, Telefon, Stadt, Staatsangehörigkeit (EU oder Drittstaat), Kategorie, Beruf und Jahre Berufserfahrung, die Sie im Formular angeben, E-Mail-Adresse und Passwort des Kontos, die von Ihnen gewählte Verfügbarkeit (wann Sie anfangen können, Ihre Kündigungsfrist und ob Sie derzeit einen Arbeitsvertrag haben) sowie Datum und Uhrzeit Ihrer Einwilligung. Optional die Nachweise und Zertifikate, die Sie hochladen.",
            "Von Firmen: E-Mail-Adresse und Passwort des Kontos sowie die Liste der freigeschalteten Kontakte und der Status des Abos. Bei der Kontoerstellung fragen wir auch das Firmenprofil ab: Name, Stadt, Branche und gesuchtes Personal. Kartendaten werden direkt bei Stripe eingegeben; wir sehen und speichern sie nicht.",
            "Die gewählte Sprache wird nur in Ihrem Browser gespeichert.",
          ],
        },
        {
          heading: "Wofür wir sie verwenden",
          text: [
            "Daten der Arbeitskräfte: um Sie mit Firmen in Kontakt zu bringen, die Personal suchen. Auf der Startseite ist öffentlich nur die Gesamtzahl der registrierten Personen zu sehen. Firmen mit Konto sehen nur Ihre Kategorie, Ihren Beruf, Ihre Stadt, Ihr Alter (nicht Ihr Geburtsdatum), Ihre Erfahrung und Ihre Verfügbarkeit. Sie sehen auch, welche Nachweise Sie angeben und ob Sie aus der EU oder einem Drittstaat kommen. Name, Telefonnummer und die Dateien der Nachweise werden nur für Firmen sichtbar, die für die Freischaltung Ihres Kontakts bezahlen oder ein aktives Abo haben. Wenn Sie aus einem Drittstaat kommen, sehen nur Firmen mit aktivem Abo Ihr Profil. Name, Telefonnummer und Dateien geben wir nur an Firmen weiter, die Sie einstellen möchten und mit denen wir einen Preis vereinbaren.",
            "Daten der Firmen: für Anmeldung, Zahlung und Zugang zu den freigeschalteten Kontakten. Auf der Website ist öffentlich nur die Anzahl der registrierten Firmen zu sehen; Firmendaten werden nicht angezeigt.",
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
            "Sie können Auskunft, Berichtigung oder Löschung Ihrer Daten verlangen, indem Sie an die oben genannte Kontaktadresse schreiben. Arbeitskräfte können ihre Daten direkt in ihrem Konto korrigieren und ihr Profil verbergen. Sie haben das Recht, eine Beschwerde bei der rumänischen Datenschutzbehörde ANSPDCP (dataprotection.ro) einzureichen.",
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
            "Fidelis Workforce bringt Arbeitskräfte und Firmen zusammen. Wir sind kein Arbeitgeber und garantieren keine Anstellung.",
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
            "Bei der Kontoerstellung gibt die Firma echte Daten an: Name, Stadt, Branche und gesuchtes Personal. Auf der Website ist öffentlich nur die Anzahl der registrierten Firmen zu sehen; Firmendaten werden nicht angezeigt.",
            "Die Freischaltung eines Kandidatenkontakts kostet {contact} RON als einmalige Zahlung über Stripe.",
            "Das Monatsabo kostet {sub} RON pro Monat und bietet Zugang zu den Kontakten aller verfügbaren Arbeitskräfte aus der EU, solange es aktiv ist. Es verlängert sich automatisch jeden Monat über Stripe, bis Sie es in Ihrem Konto über die Schaltfläche „Abo verwalten“ kündigen. Nach dem Ende des Abos bleiben nur die einzeln freigeschalteten Kontakte sichtbar.",
            "Die Liste des Personals aus Drittstaaten ist nur mit aktivem Abo sichtbar. Dessen Kontaktdaten sind nicht im Abo enthalten und können nicht einzeln freigeschaltet werden. Die Firma schreibt uns, und der Preis wird für jede Arbeitskraft einzeln und vor jeder Zahlung schriftlich vereinbart. Gezahlt wird in drei Etappen: bei Vertragsabschluss, bei Erteilung des Visums und bei der Einstellung.",
            "Die Kontakte dürfen nur für Stellenangebote verwendet werden, nicht für Werbung oder Weiterverkauf.",
            "Die Nachweise werden von den Arbeitskräften hochgeladen. Fidelis Workforce prüft sie nicht; die Firma muss vor der Einstellung die Originale verlangen.",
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
