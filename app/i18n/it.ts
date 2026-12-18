import type { Texts } from "./ro";

export const it: Texts = {
  language: "Lingua",
  navWorker: "Account lavoratore",
  signedIn: "Connesso",
  myAccountDetails: "Il mio account (disponibilità e dati)",
  navAccount: "Account azienda",
  privacyShort: "Privacy",
  termsShort: "Termini",
  contactShort: "Contatti",
  contactBadge: "Siamo qui per te",
  contactTitle: "Contattaci",
  contactIntro: "Hai una domanda sul sito, sul tuo account o sulle assunzioni? Scrivici qui e ti risponderemo il prima possibile.",
  contactReply: "Di solito rispondiamo entro 1–2 giorni lavorativi.",
  formName: "Il tuo nome",
  formEmail: "Il tuo indirizzo email",
  formWho: "Chi sei?",
  formWhoCompany: "Azienda",
  formWhoWorker: "Cerco lavoro",
  formMessage: "Il tuo messaggio",
  formSend: "Invia il messaggio",
  formSending: "Invio in corso...",
  formSentTitle: "Messaggio inviato!",
  formSentText: "Ti risponderemo al tuo indirizzo email, di solito entro 1–2 giorni lavorativi.",
  formNewMessage: "Scrivi un altro messaggio",
  formError: "Non è stato possibile inviare il messaggio. Riprova o scrivici direttamente a ",
  formInvalid: "Compila tutti i campi. Il messaggio deve avere almeno 10 caratteri.",
  formTooMany: "Hai inviato troppi messaggi. Riprova tra qualche minuto.",
  formPrivacy: "Usiamo i tuoi dati solo per risponderti.",
  contactDirect: "Oppure scrivici direttamente a",
  back: "Indietro",
  backHome: "Torna alla pagina principale",

  homeTitle: "Il lavoro trova",
  homeTitleAccent: "le persone giuste",
  homeIntro:
    "Cerchi lavoro? Ti registri gratis.\nCerchi persone? Trovi personale per categoria.",
  findJob: "Cerco lavoro",
  findWorkers: "Personale per la tua azienda",
  offerTitle: "Cosa offriamo",
  offerIntro:
    "Un unico posto per chi cerca lavoro e per le aziende che cercano personale.",
  offerWorkersTitle: "Per chi cerca lavoro",
  offerWorkersBadge: "Gratis",
  offerWorkersPoints: [
    "Ti iscrivi gratis, in pochi minuti",
    "Scegli quando puoi iniziare: subito, dopo il preavviso o da una data",
    "Le aziende che cercano persone come te ti contattano direttamente",
    "Nome e telefono li vedono solo le aziende che pagano per vederli",
  ],
  offerCompaniesTitle: "Per le aziende",
  offerCompaniesBadge: "Personale per categoria",
  offerCompaniesPoints: (contact, sub) => [
    `Vedi il personale per categoria, con mestiere, città, età, esperienza e disponibilità`,
    `Sblocchi un contatto con ${contact} RON`,
    `Oppure hai contatti illimitati con l’abbonamento da ${sub} RON al mese`,
    `Personale extracomunitario: ti aiutiamo con contratto, visto e assunzione`,
  ],
  workersByCategory: "Lavoratori per categoria",
  fullListInAccount: "L'elenco completo si vede dall'account azienda.",
  beFirst: "Sii il primo iscritto",
  workerCount: (n) => `${n} ${n === 1 ? "lavoratore" : "lavoratori"}`,
  registeredStaff: "Personale registrato",
  companies: "Aziende registrate",

  loading: "Caricamento...",
  allCategories: "Tutte le categorie",

  categories: {
    constructii: {
      label: "Edilizia e impianti",
      examples: "Muratori, imbianchini, elettricisti, saldatori",
    },
    transport: {
      label: "Trasporti e magazzino",
      examples: "Autisti, corrieri, carrellisti",
    },
    productie: {
      label: "Fabbrica e agricoltura",
      examples: "Operai, confezionamento, stagionali",
    },
    servicii: {
      label: "Ristorazione, pulizie, assistenza",
      examples: "Cuochi, camerieri, addetti alle pulizie, badanti",
    },
    altele: { label: "Altro", examples: "Qualsiasi altro mestiere" },
  },

  freeForWorkers: "100% gratis per i lavoratori",
  registerTitle: "Il tuo mestiere",
  registerTitleAccent: "è richiesto",
  registerIntro:
    "Compila il modulo e le aziende che cercano persone come te ti contatteranno direttamente.",
  fullName: "Nome e cognome",
  birthDate: "Data di nascita",
  birthDateHint: "Devi avere tra 16 e 80 anni.",
  addBirthDate: "Inserisci la data di nascita. Dopo il salvataggio non si può più cambiare.",
  saveBirthDate: "Salva la data di nascita",
  birthDateFailed: "La data di nascita non è stata salvata. Controlla la data e riprova.",
  ageYears: (n: number) => `${n} anni`,
  workerFixedNote: (email: string) =>
    `Nome, data di nascita e indirizzo email non si possono cambiare. Se vanno corretti, scrivici a ${email}.`,
  phone: "Telefono",
  city: "Città",
  citizenship: "Cittadinanza",
  chooseCitizenship: "Scegli la cittadinanza",
  citizenEu: "Cittadino UE, SEE o svizzero",
  citizenNonEu: "Cittadino extracomunitario",
  euWorkers: "Lavoratori UE",
  nonEuWorkers: "Personale extracomunitario",
  nonEuIntro: "La lista è disponibile solo per le aziende abbonate.",
  requestWorker: "Richiedi questo lavoratore",
  requestSubject: "Richiesta personale extracomunitario",
  category: "Categoria",
  chooseCategory: "Scegli la categoria",
  trade: "Mestiere (es. muratore, autista)",
  experienceYears: "Anni di esperienza",
  certificatesTitle: "Attestati e certificati (facoltativo)",
  certificatesPlaceholder: "Es. saldatore, trasporto merci, trasporto persone",
  certificatesWhich: "Quali attestati hai",
  certificatesUpload: "Carica gli attestati",
  certificatesHelp: (files, mb) =>
    `Massimo ${files} file PDF, JPG o PNG, fino a ${mb} MB ciascuno. Le foto grandi del telefono vengono ridotte automaticamente. Copri il codice fiscale e il numero del documento d'identità, se compaiono. Possono aprirli solo le aziende che hanno accesso al tuo contatto.`,
  consentBefore:
    "Accetto che i miei dati siano usati per essere contattato dalle aziende, secondo l'",
  consentLink: "Informativa sulla privacy",
  sending: "Invio in corso...",
  register: "Registrami",
  companyCreated: "Abbiamo creato l’account della tua azienda!",
  confirmCompanyEmail:
    "Ultimo passo: apri l’email ricevuta e conferma l’indirizzo. Il link ti porta direttamente all’account dell’azienda.",
  companyCreatedText:
    "Dopo la conferma vedi i lavoratori disponibili per categoria e puoi contattarli.",
  profileCreated: "Abbiamo creato il tuo profilo!",
  profileCreatedText:
    "Sarai contattato a breve dalle aziende che hanno bisogno di lavoratori come te.",

  forCompanies: "Per le aziende",
  accountTitle: "Trova i lavoratori",
  accountTitleAccent: "di cui hai bisogno",
  accountIntro: "Crea un account o accedi per vedere i candidati.",
  email: "Email",
  password: "Password (minimo 6 caratteri)",
  createAccount: "Crea account",
  signIn: "Accedi",
  haveAccount: "Ho già un account",
  signOut: "Esci",

  companyName: "Nome dell'azienda",
  companyPhone: "Telefono dell’azienda (lo vediamo solo noi)",
  fixedDetailsNote: (email: string) =>
    `Nome, città e telefono non si possono più cambiare dopo l’iscrizione. Se vanno corretti, scrivici a ${email}.`,
  companyField: "Settore dell'azienda (es. edilizia)",
  minTwoCharacters: "Minimo 2 caratteri",
  whoDoYouNeed: "Chi cerchi?",
  hiringDetails: "Dettagli (es. 3 muratori e 2 elettricisti)",
  publicNotice:
    "I dati dell'azienda non sono pubblici. Sul sito si vede solo il numero delle aziende registrate.",
  completeProfile: "Completa il profilo dell'azienda per vedere i lavoratori",
  companyProfile: "Profilo dell'azienda",
  saving: "Salvataggio...",
  saveProfile: "Salva il profilo",

  availableWorkers: "Lavoratori disponibili",
  findStaffSection: "Cerca personale",
  contactSection: "Contattaci",
  chooseWorker: "☆ Scegli",
  chosenWorker: "★ Scelto",
  chosenSection: "Personale scelto",
  chosenEmpty: "Premi «☆ Scegli» sulle persone che ti interessano e le trovi qui.",
  searchTrade: "Cerca per mestiere (es. muratore)",
  subscriptionActive: "Abbonamento attivo: vedi tutti i contatti dei lavoratori UE.",
  subscriptionActiveShort: "Abbonamento attivo",
  subscriptionUnpaid:
    "Il pagamento dell'abbonamento non è riuscito. Aggiorna la carta.",
  manageSubscription: "Gestisci l'abbonamento",
  subscriptionPrice: (ron) => `Abbonamento mensile: ${ron} RON / mese`,
  subscriptionIntro:
    "Contatti illimitati dei lavoratori UE ed elenco del personale extracomunitario finché l'abbonamento è attivo. Si rinnova automaticamente ogni mese e puoi annullarlo quando vuoi.",
  subscribe: "Abbonati",
  noWorkers: "Nessun lavoratore trovato.",
  showAllWorkers: "Mostra tutti i lavoratori",
  yearsOfExperience: (n) => `${n} ${n === 1 ? "anno" : "anni"} di esperienza`,
  declaredCertificates: "Attestati dichiarati:",
  seeFiles: "vedi i file",
  fileCount: (n) => `file: ${n}`,
  chooseFiles: "Scegli i file",
  noFilesChosen: "Nessun file scelto",
  filesChosen: (n: number) => `${n} file scelti`,
  certificate: "Attestato",
  viewCertificates: "Vedi gli attestati",
  unlockContact: (ron) => `Sblocca il contatto (${ron} RON)`,

  workerAccount: "Il mio account lavoratore",
  noWorkerAccount: "Non hai un account? Registrati",
  haveCompanyAccount: "Hai già un account aziendale? Entra qui",
  haveWorkerAccount: "Hai già un account lavoratore? Entra qui",
  passwordShort: "Password",
  forgotPassword: "Ho dimenticato la password",
  resetSent:
    "Ti abbiamo inviato un'email. Apri il link, poi scegli una nuova password nella tua pagina.",
  confirmEmail:
    "Ultimo passo: apri l'email ricevuta e conferma l'indirizzo. Solo dopo le aziende ti vedono.",
  goToMyPage: "Vai alla mia pagina",
  chooseAvailability: "Scegli qui sotto quando puoi iniziare.",
  profileHidden: "Il tuo profilo è nascosto: le aziende non ti vedono.",
  availability: "Disponibilità",
  lookingForWork: "Cerco lavoro",
  lookingForWorkHelp:
    "Se togli la spunta, le aziende non ti vedono più nell'elenco.",
  employedNow: "Ho attualmente un contratto di lavoro",
  whenCanYouStart: "Quando puoi iniziare?",
  startNow: "Subito",
  startAfterNotice: "Dopo il preavviso al lavoro attuale",
  startFromDate: "Da una certa data",
  noticeDays: "Quanti giorni di preavviso?",
  startDate: "Disponibile dal",
  myDetails: "I miei dati",
  editDetails: "Modifica i dati",
  editAvailability: "Modifica disponibilità",
  cancel: "Annulla",
  saveChanges: "Salva",
  changesSaved: "Le modifiche sono state salvate.",
  changePassword: "Cambia password",
  passwordChanged: "La password è stata cambiata.",
  hasContract: "Ha attualmente un contratto di lavoro",
  availableNow: "Disponibile subito",
  hello: (name) => `Ciao, ${name}!`,
  availableAfterNotice: (n) => `Disponibile dopo il preavviso: ${n} ${n === 1 ? "giorno" : "giorni"}`,
  availableFromDate: (date) => `Disponibile da: ${date}`,

  messages: {
    emailNeeded: "Prima scrivi l'indirizzo email.",
    registerFailed: "Errore, riprova.",
    filesInvalid:
      "Puoi caricare al massimo 5 file PDF, JPG o PNG, fino a 10 MB ciascuno.",
    uploadFailed: "Impossibile caricare gli attestati. Riprova.",
    wrongLogin: "Email o password non corrette.",
    emailNotConfirmed: "Prima conferma l'indirizzo dall'email ricevuta.",
    accountExists: "Esiste già un account con questa email.",
    weakPassword: "La password è troppo debole. Scegline una più lunga.",
    tooManyAttempts: "Troppi tentativi. Aspetta un momento e riprova.",
    authFailed: "Non ha funzionato. Riprova.",
    connectionFailed: "Non siamo riusciti a connetterci. Controlla internet o disattiva il blocco pubblicità per questo sito, poi riprova.",
    emailInvalid: "L’indirizzo email non è valido. Controllalo e riprova.",
    workersFailed:
      "Impossibile caricare l'elenco dei lavoratori. Ricarica la pagina.",
    contactsFailed: "Impossibile caricare i contatti. Ricarica la pagina.",
    subscriptionPending:
      "L'abbonamento si sta attivando. Ricarica la pagina tra qualche secondo.",
    paymentFailed: "Errore nel pagamento.",
    alreadySubscribed:
      "Hai già un abbonamento. Usa «Gestisci l'abbonamento».",
    certificatesFailed: "Impossibile aprire gli attestati.",
    profileLoadFailed: "Impossibile caricare il profilo. Ricarica la pagina.",
    profileSaved: "Il profilo dell'azienda è stato salvato.",
    profileSaveFailed: "Il profilo non è stato salvato. Riprova.",
  },

  legalNotice:
    "Questa traduzione è fornita a titolo informativo. In caso di differenze vale la versione in rumeno.",
  legal: {
    privacy: {
      title: "Informativa sulla privacy",
      sections: [
        {
          heading: "",
          text: ["Titolare del trattamento: Fidelis Workforce, contatto: {email}."],
        },
        {
          heading: "Quali dati raccogliamo",
          text: [
            "Dai lavoratori: nome, data di nascita, telefono, città, cittadinanza (UE o extracomunitaria), categoria, mestiere e anni di esperienza, inseriti da te nel modulo, l'indirizzo email e la password dell'account, la disponibilità che scegli (quando puoi iniziare, il preavviso e se hai attualmente un contratto di lavoro), più la data e l'ora in cui hai dato il consenso. Facoltativamente, gli attestati e i certificati che carichi.",
            "Dalle aziende: l'indirizzo email e la password dell'account, più l'elenco dei contatti sbloccati e lo stato dell'abbonamento. Alla creazione dell'account chiediamo anche il profilo dell'azienda: nome, città, settore e personale cercato. I dati della carta vengono inseriti direttamente su Stripe; noi non li vediamo e non li conserviamo.",
            "La lingua scelta viene salvata solo nel tuo browser.",
          ],
        },
        {
          heading: "Perché li usiamo",
          text: [
            "Dati dei lavoratori: per metterti in contatto con aziende che cercano personale. Nella pagina principale compare pubblicamente solo il numero totale delle persone registrate. Le aziende con un account vedono solo categoria, mestiere, città, età (non la data di nascita), esperienza e disponibilità. Vedono anche quali attestati dichiari e se sei cittadino UE o extracomunitario. Nome, telefono e file degli attestati diventano visibili solo alle aziende che pagano per sbloccare il tuo contatto o che hanno un abbonamento attivo. Se sei cittadino extracomunitario, il tuo profilo lo vedono solo le aziende con abbonamento attivo, e diamo nome, telefono e file solo alle aziende che chiedono di assumerti e con cui concordiamo un prezzo.",
            "Dati delle aziende: per l'accesso, il pagamento e la consultazione dei contatti sbloccati. Sul sito compare pubblicamente solo il numero delle aziende registrate; i dati dell'azienda non vengono mostrati.",
          ],
        },
        {
          heading: "Base giuridica",
          text: [
            "Per i lavoratori: il tuo consenso, dato spuntando la casella nel modulo. Puoi ritirarlo in qualsiasi momento.",
            "Per le aziende: l'esecuzione del contratto, cioè la fornitura del servizio richiesto.",
          ],
        },
        {
          heading: "Per quanto tempo conserviamo i dati",
          text: [
            "Dati dei lavoratori: finché ti interessa trovare lavoro o finché non ne chiedi la cancellazione.",
            "Dati delle aziende: finché l'account è attivo o finché non ne chiedi la cancellazione.",
          ],
        },
        {
          heading: "I tuoi diritti",
          text: [
            "Puoi chiedere l'accesso, la correzione o la cancellazione dei dati scrivendo all'indirizzo di contatto qui sopra. I lavoratori possono correggere i propri dati e nascondere il profilo direttamente dal loro account. Hai il diritto di presentare un reclamo all'autorità rumena per la protezione dei dati, ANSPDCP (dataprotection.ro).",
          ],
        },
        {
          heading: "Chi ci aiuta",
          text: [
            "Usiamo Supabase per conservare i dati, Vercel per l'hosting e Stripe per i pagamenti delle aziende.",
            "Vedi anche: {termini}.",
          ],
        },
      ],
    },
    termini: {
      title: "Termini e condizioni",
      sections: [
        {
          heading: "",
          text: [
            "Fidelis Workforce mette in contatto lavoratori e aziende. Non siamo un datore di lavoro e non garantiamo l'assunzione.",
          ],
        },
        {
          heading: "Per i lavoratori",
          text: [
            "La registrazione è gratuita. Ti impegni a inserire dati reali e aggiornati e a caricare solo attestati che ti appartengono.",
          ],
        },
        {
          heading: "Per le aziende",
          text: [
            "Alla creazione dell'account l'azienda inserisce dati reali: nome, città, settore e personale cercato. Sul sito compare pubblicamente solo il numero delle aziende registrate; i dati dell'azienda non vengono mostrati.",
            "Sbloccare il contatto di un candidato costa {contact} RON, pagamento unico, tramite Stripe.",
            "L'abbonamento mensile costa {sub} RON al mese e dà accesso ai contatti di tutti i lavoratori UE disponibili finché è attivo. Si rinnova automaticamente ogni mese, tramite Stripe, finché non lo annulli dal tuo account con il pulsante «Gestisci l'abbonamento». Dopo la fine dell'abbonamento restano visibili solo i contatti sbloccati singolarmente.",
            "L'elenco del personale extracomunitario è visibile solo con un abbonamento attivo. Il loro contatto non è incluso nell'abbonamento e non si può sbloccare singolarmente. L'azienda ci scrive e il prezzo si concorda separatamente per ogni lavoratore, per iscritto, prima di qualsiasi pagamento. Si paga in tre tappe: al contratto, all'ottenimento del visto e all'assunzione.",
            "I contatti possono essere usati solo per offerte di lavoro, non per pubblicità o rivendita.",
            "Gli attestati sono caricati dai lavoratori. Fidelis Workforce non li verifica; l'azienda deve chiedere gli originali prima dell'assunzione.",
          ],
        },
        {
          heading: "Rimborsi",
          text: [
            "Il pagamento per un contatto sbloccato non viene rimborsato, salvo che i dati siano palesemente falsi. Scrivici a {email}.",
          ],
        },
        {
          heading: "Dati personali",
          text: ["Il modo in cui usiamo i dati è descritto qui: {privacy}."],
        },
      ],
    },
  },
};
