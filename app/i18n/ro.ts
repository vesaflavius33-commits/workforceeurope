// Textele site-ului. Celelalte limbi trebuie să aibă exact aceleași chei.
// În `legal`: {email}, {privacy}, {termini}, {contact} și {sub} sunt înlocuite la afișare.
export const ro = {
  language: "Limba",
  navWorker: "Cont personal",
  signedIn: "Conectat",
  myAccountDetails: "Contul meu (disponibilitate și date)",
  navAccount: "Cont firmă",
  privacyShort: "Confidențialitate",
  termsShort: "Termeni",
  contactShort: "Contact",
  contactBadge: "Suntem aici pentru tine",
  contactTitle: "Contactează-ne",
  contactIntro: "Ai o întrebare despre site, contul tău sau angajare? Scrie-ne aici și îți răspundem cât de repede putem.",
  contactReply: "De obicei răspundem în 1–2 zile lucrătoare.",
  formName: "Numele tău",
  formEmail: "Adresa ta de email",
  formWho: "Cine ești?",
  formWhoCompany: "Firmă",
  formWhoWorker: "Caut un loc de muncă",
  formMessage: "Mesajul tău",
  formSend: "Trimite mesajul",
  formSending: "Se trimite...",
  formSentTitle: "Mesaj trimis!",
  formSentText: "Îți răspundem la adresa ta de email, de obicei în 1–2 zile lucrătoare.",
  formNewMessage: "Scrie alt mesaj",
  formError: "Mesajul nu a putut fi trimis. Încearcă din nou sau scrie-ne direct la ",
  formInvalid: "Completează toate câmpurile. Mesajul trebuie să aibă cel puțin 10 caractere.",
  formTooMany: "Ai trimis prea multe mesaje. Încearcă din nou peste câteva minute.",
  formPrivacy: "Folosim datele tale doar ca să-ți răspundem.",
  contactDirect: "Sau scrie-ne direct la",
  back: "Înapoi",
  backHome: "Înapoi la pagina principală",
  backToAccount: "Înapoi la contul meu",

  homeTitle: "Munca își găsește",
  homeTitleAccent: "oamenii potriviți",
  homeIntro:
    "Cauți de lucru? Te înregistrezi gratuit.\nCauți oameni? Găsești personal pe categorii.",
  findJob: "Caut un loc de muncă",
  findWorkers: "Personal pentru firma ta",
  offerTitle: "Ce oferim",
  offerIntro:
    "Un singur loc pentru oamenii care caută un loc de muncă și pentru firmele care caută personal.",
  offerWorkersTitle: "Pentru cine caută un loc de muncă",
  offerWorkersBadge: "Gratuit",
  offerWorkersPoints: [
    "Te înscrii gratuit, în câteva minute",
    "Alegi când poți începe: imediat, după preaviz sau de la o dată",
    "Firmele care au nevoie de oameni ca tine te contactează direct",
    "Numele și telefonul tău le văd doar firmele care plătesc pentru ele",
  ],
  offerCompaniesTitle: "Pentru firme",
  offerCompaniesBadge: "Personal pe categorii",
  offerCompaniesPoints: (contact: number, sub: number) => [
    `Vezi personalul pe categorii, cu meserie, oraș, vârstă, experiență și disponibilitate`,
    `Deblochezi un contact cu ${contact} RON`,
    `Sau ai contacte nelimitate cu abonament de ${sub} RON pe lună`,
    `Personal extracomunitar: te ajutăm cu contractul, viza și angajarea`,
  ],
  workersByCategory: "Personal pe categorii",
  fullListInAccount: "Lista completă se vede din contul firmei.",
  beFirst: "Fii primul înscris",
  workerCount: (n: number) =>
    `${n} ${n === 1 ? "persoană" : n % 100 === 0 || n % 100 >= 20 ? "de persoane" : "persoane"}`,
  registeredStaff: "Personal înregistrat",
  companies: "Firme înregistrate",

  loading: "Se încarcă...",
  allCategories: "Toate categoriile",

  categories: {
    constructii: {
      label: "Construcții și instalații",
      examples: "Zidari, zugravi, electricieni, sudori",
    },
    transport: {
      label: "Transport și depozit",
      examples: "Șoferi, curieri, stivuitoriști",
    },
    productie: {
      label: "Fabrică și agricultură",
      examples: "Operatori, ambalare, sezonieri",
    },
    servicii: {
      label: "HoReCa, curățenie, îngrijire",
      examples: "Bucătari, ospătari, menaj, îngrijitori",
    },
    altele: { label: "Altele", examples: "Orice altă meserie" },
  },

  freeForWorkers: "100% gratuit pentru tine",
  registerTitle: "Meseria ta",
  registerTitleAccent: "are căutare",
  registerIntro:
    "Completează formularul și firmele care caută oameni ca tine te vor contacta direct.",
  fullName: "Nume complet",
  birthDate: "Data nașterii",
  birthDateHint: "Trebuie să ai între 16 și 80 de ani.",
  addBirthDate: "Completează data nașterii. După salvare nu se mai poate schimba.",
  saveBirthDate: "Salvează data nașterii",
  birthDateFailed: "Data nașterii nu s-a salvat. Verifică data și încearcă din nou.",
  ageYears: (n: number) => n >= 20 ? `${n} de ani` : `${n} ani`,
  workerFixedNote: (email: string) =>
    `Numele, data nașterii și adresa de e-mail nu se pot schimba. Dacă trebuie corectate, scrie-ne la ${email}.`,
  phone: "Telefon",
  city: "Oraș",
  citizenship: "Cetățenie",
  chooseCitizenship: "Alege cetățenia",
  citizenEu: "Cetățean UE, SEE sau Elveția",
  citizenNonEu: "Cetățean din afara UE (extracomunitar)",
  euWorkers: "Personal din UE",
  nonEuWorkers: "Personal extracomunitar",
  nonEuIntro: "Lista este disponibilă doar firmelor cu abonament.",
  requestWorker: "Cere această persoană",
  requestSubject: "Cerere personal extracomunitar",
  category: "Categorie",
  chooseCategory: "Alege categoria",
  trade: "Meserie (ex: zidar, șofer)",
  experienceYears: "Ani de experiență",
  certificatesTitle: "Atestate și certificate (opțional)",
  certificatesPlaceholder: "Ex: sudor, transport marfă, transport persoane",
  certificatesWhich: "Ce atestate ai",
  certificatesUpload: "Încarcă atestatele",
  certificatesHelp: (files: number, mb: number) =>
    `Maximum ${files} fișiere PDF, JPG sau PNG, de cel mult ${mb} MB fiecare. Pozele mari de pe telefon se micșorează automat. Acoperă CNP-ul și seria actului de identitate, dacă apar. Le pot deschide doar firmele care au acces la contactul tău.`,
  consentBefore:
    "Sunt de acord ca datele mele să fie folosite pentru a fi contactat de firme, conform ",
  consentLink: "Politicii de confidențialitate",
  sending: "Se trimite...",
  register: "Înregistrează-mă",
  companyCreated: "Am creat contul firmei!",
  confirmCompanyEmail:
    "Ultimul pas: deschide e-mailul primit și confirmă adresa. Linkul te duce direct în contul firmei.",
  companyCreatedText:
    "După confirmare vezi personalul disponibil, pe categorii, și îl poți contacta.",
  profileCreated: "Am creat profilul tău!",
  profileCreatedText:
    "Vei fi contactat în scurt timp de firmele care au nevoie de oameni ca tine.",

  forCompanies: "Pentru firme",
  accountTitle: "Găsește personalul",
  accountTitleAccent: "de care ai nevoie",
  accountIntro: "Creează un cont sau autentifică-te ca să vezi candidații.",
  email: "E-mail",
  password: "Parolă (minim 6 caractere)",
  createAccount: "Creează cont",
  signIn: "Autentifică-te",
  haveAccount: "Am deja cont",
  signOut: "Ieși din cont",

  companyName: "Numele firmei",
  companyPhone: "Telefonul firmei (îl vedem doar noi)",
  fixedDetailsNote: (email: string) =>
    `Numele, orașul și telefonul nu se mai pot schimba după înscriere. Dacă trebuie corectate, scrie-ne la ${email}.`,
  companyField: "Domeniul firmei (ex: construcții)",
  minTwoCharacters: "Minim 2 caractere",
  whoDoYouNeed: "Ce oameni cauți?",
  hiringDetails: "Detalii (ex: 3 zidari și 2 electricieni)",
  publicNotice:
    "Datele firmei nu apar public. Pe site se vede doar numărul firmelor înregistrate.",
  completeProfile: "Completează profilul firmei ca să vezi personalul",
  companyProfile: "Profilul firmei",
  saving: "Se salvează...",
  saveProfile: "Salvează profilul",

  availableWorkers: "Personal disponibil",
  findStaffSection: "Caută personal",
  staffTotal: (n: number) => `${n} înscriși`,
  contactSection: "Contactează-ne",
  chooseWorker: "☆ Alege",
  chosenWorker: "★ Ales",
  chosenSection: "Personal ales",
  chosenEmpty: "Apasă „☆ Alege” la oamenii din listă care te interesează și îi găsești aici.",
  searchTrade: "Caută după meserie (ex: zidar)",
  subscriptionActive: "Abonament activ: vezi toate contactele personalului din UE.",
  subscriptionActiveShort: "Abonament activ",
  subscribeFor: (ron: number) => `Abonează-te · ${ron} RON / lună`,
  subscriptionUnpaidShort: "Plata abonamentului nu a reușit",
  subscriptionUnpaid: "Plata abonamentului nu a reușit. Actualizează cardul.",
  manageSubscription: "Gestionează abonamentul",
  subscriptionPrice: (ron: number) => `Abonament lunar: ${ron} RON / lună`,
  subscriptionIntro:
    "Contacte nelimitate pentru personalul din UE și lista de personal extracomunitar, cât timp abonamentul este activ. Se reînnoiește automat în fiecare lună și îl poți anula oricând.",
  subscribe: "Abonează-te",
  noWorkers: "Nicio persoană găsită.",
  showAllWorkers: "Arată tot personalul",
  yearsOfExperience: (n: number) => `${n} ${n === 1 ? "an" : "ani"} experiență`,
  declaredCertificates: "Atestate declarate:",
  seeFiles: "vezi fișierele",
  fileCount: (n: number) => `fișiere: ${n}`,
  chooseFiles: "Alege fișierele",
  noFilesChosen: "Niciun fișier ales",
  filesChosen: (n: number) => `${n} fișiere alese`,
  certificate: "Atestat",
  viewCertificates: "Vezi atestatele",
  unlockContact: (ron: number) => `Deblochează contactul (${ron} RON)`,

  workerAccount: "Contul meu personal",
  noWorkerAccount: "Nu ai cont? Înregistrează-te",
  haveCompanyAccount: "Ai deja cont de firmă? Intră aici",
  haveWorkerAccount: "Ai deja cont personal? Intră aici",
  passwordShort: "Parolă",
  forgotPassword: "Am uitat parola",
  resetSent:
    "Ți-am trimis un e-mail. Deschide linkul, apoi alege o parolă nouă în pagina ta.",
  confirmEmail:
    "Ultimul pas: deschide e-mailul primit și confirmă adresa. Abia apoi te văd firmele.",
  goToMyPage: "Intră în pagina mea",
  chooseAvailability: "Alege mai jos când poți începe.",
  profileHidden: "Profilul tău este ascuns: firmele nu te văd.",
  availability: "Disponibilitate",
  lookingForWork: "Caut de lucru",
  lookingForWorkHelp: "Dacă scoți bifa, firmele nu te mai văd în listă.",
  employedNow: "Am acum un contract de muncă",
  whenCanYouStart: "Când poți începe?",
  startNow: "Imediat",
  startAfterNotice: "După preaviz la locul de muncă actual",
  startFromDate: "De la o anumită dată",
  noticeDays: "Câte zile de preaviz?",
  startDate: "Disponibil de la",
  myDetails: "Datele mele",
  editDetails: "Modifică datele",
  editAvailability: "Modifică disponibilitatea",
  cancel: "Renunță",
  saveChanges: "Salvează",
  changesSaved: "Modificările au fost salvate.",
  changePassword: "Schimbă parola",
  passwordChanged: "Parola a fost schimbată.",
  hasContract: "Are acum un contract de muncă",
  availableNow: "Disponibil imediat",
  hello: (name: string) => `Bună, ${name}!`,
  availableAfterNotice: (n: number) => `Disponibil după preaviz: ${n} ${n === 1 ? "zi" : "zile"}`,
  availableFromDate: (date: string) => `Disponibil din ${date}`,

  messages: {
    emailNeeded: "Scrie întâi adresa de e-mail.",
    registerFailed: "Eroare, încearcă din nou.",
    filesInvalid:
      "Poți încărca maximum 5 fișiere PDF, JPG sau PNG, de cel mult 10 MB fiecare.",
    uploadFailed: "Atestatele nu s-au putut încărca. Încearcă din nou.",
    wrongLogin: "E-mailul sau parola nu sunt corecte.",
    emailNotConfirmed: "Confirmă întâi adresa din e-mailul primit.",
    accountExists: "Există deja un cont cu acest e-mail.",
    weakPassword: "Parola este prea slabă. Alege una mai lungă.",
    tooManyAttempts: "Prea multe încercări. Așteaptă puțin și încearcă din nou.",
    authFailed: "Nu a mers. Încearcă din nou.",
    connectionFailed: "Nu ne-am putut conecta. Verifică internetul sau oprește blocantul de reclame pentru acest site, apoi încearcă din nou.",
    emailInvalid: "Adresa de e-mail nu este validă. Verific-o și încearcă din nou.",
    workersFailed: "Lista personalului nu s-a putut încărca. Reîncarcă pagina.",
    contactsFailed: "Eroare la încărcarea contactelor. Reîncarcă pagina.",
    subscriptionPending:
      "Abonamentul se activează. Reîncarcă pagina în câteva secunde.",
    paymentFailed: "Eroare la plată.",
    alreadySubscribed:
      "Ai deja un abonament. Folosește „Gestionează abonamentul”.",
    certificatesFailed: "Atestatele nu s-au putut deschide.",
    profileLoadFailed: "Profilul nu s-a putut încărca. Reîncarcă pagina.",
    profileSaved: "Profilul firmei a fost salvat.",
    profileSaveFailed: "Profilul nu s-a salvat. Încearcă din nou.",
  },

  legalNotice: "",
  legal: {
    privacy: {
      title: "Politica de confidențialitate",
      sections: [
        {
          heading: "",
          text: ["Operator de date: Fidelis Workforce, contact: {email}."],
        },
        {
          heading: "Ce date colectăm",
          text: [
            "De la muncitori: nume, data nașterii, telefon, oraș, cetățenie (din UE sau din afara UE), categorie, meserie și ani de experiență, introduse de tine în formular, adresa de e-mail și parola contului, disponibilitatea pe care o alegi (când poți începe, preavizul și dacă ai acum un contract de muncă), plus data și ora la care ți-ai dat consimțământul. Opțional, atestatele și certificatele pe care le încarci.",
            "De la firme: adresa de e-mail și parola contului, plus lista contactelor deblocate și starea abonamentului. La crearea contului cerem și profilul firmei: nume, oraș, domeniu și oamenii căutați. Datele cardului sunt introduse direct la Stripe; noi nu le vedem și nu le stocăm.",
            "Limba aleasă se păstrează doar în browserul tău.",
          ],
        },
        {
          heading: "De ce le folosim",
          text: [
            "Datele muncitorilor: pentru a te pune în legătură cu firme care caută angajați. Pe pagina principală apare public doar numărul total al persoanelor înregistrate. Firmele cu cont văd doar categoria, meseria, orașul, vârsta (nu și data nașterii), experiența și disponibilitatea ta. Văd și ce atestate declari și dacă ești cetățean din UE sau din afara UE. Numele, telefonul și fișierele atestatelor devin vizibile doar firmelor care plătesc pentru deblocarea contactului tău sau care au un abonament activ. Dacă ești cetățean din afara UE, profilul tău îl văd doar firmele cu abonament activ, iar numele, telefonul și fișierele le dăm doar firmelor care cer să te angajeze și cu care stabilim un preț.",
            "Datele firmelor: pentru autentificare, plată și acces la contactele deblocate. Pe site apare public doar numărul firmelor înregistrate; datele firmei nu se afișează.",
          ],
        },
        {
          heading: "Temei legal",
          text: [
            "Pentru muncitori: consimțământul tău, dat prin bifarea căsuței din formular. Îl poți retrage oricând.",
            "Pentru firme: executarea contractului, adică furnizarea serviciului cerut.",
          ],
        },
        {
          heading: "Cât păstrăm datele",
          text: [
            "Datele muncitorilor: cât timp ești interesat de un loc de muncă sau până când ceri ștergerea.",
            "Datele firmelor: cât timp contul este activ sau până când ceri ștergerea.",
          ],
        },
        {
          heading: "Drepturile tale",
          text: [
            "Poți cere accesul, corectarea sau ștergerea datelor, scriind la adresa de contact de mai sus. Muncitorii își pot corecta datele și își pot ascunde profilul direct din contul lor. Ai dreptul să depui o plângere la ANSPDCP (dataprotection.ro).",
          ],
        },
        {
          heading: "Cine ne ajută",
          text: [
            "Folosim Supabase pentru stocarea datelor, Vercel pentru găzduire și Stripe pentru plățile firmelor.",
            "Vezi și {termini}.",
          ],
        },
      ],
    },
    termini: {
      title: "Termeni și condiții",
      sections: [
        {
          heading: "",
          text: [
            "Fidelis Workforce pune în legătură muncitori și firme. Nu suntem angajator și nu garantăm angajarea.",
          ],
        },
        {
          heading: "Pentru muncitori",
          text: [
            "Înregistrarea este gratuită. Te angajezi să introduci date reale și actuale și să încarci doar atestate care îți aparțin.",
          ],
        },
        {
          heading: "Pentru firme",
          text: [
            "La crearea contului, firma completează date reale: nume, oraș, domeniu și oamenii căutați. Pe site apare public doar numărul firmelor înregistrate; datele firmei nu se afișează.",
            "Deblocarea contactului unui candidat costă {contact} RON, plată unică, prin Stripe.",
            "Abonamentul lunar costă {sub} RON pe lună și oferă acces la contactele tuturor muncitorilor disponibili din UE, cât timp este activ. Se reînnoiește automat în fiecare lună, prin Stripe, până când îl anulezi din contul tău, cu butonul „Gestionează abonamentul”. După încheierea abonamentului rămân vizibile doar contactele deblocate individual.",
            "Lista de personal extracomunitar se vede doar cu abonament activ. Contactul lor nu este inclus în abonament și nu poate fi deblocat individual. Firma ne scrie, iar prețul se stabilește separat pentru fiecare muncitor, în scris, înainte de orice plată. Se plătește în trei etape: la contract, la obținerea vizei și la angajare.",
            "Contactele pot fi folosite doar pentru oferte de muncă, nu pentru publicitate sau revânzare.",
            "Atestatele sunt încărcate de muncitori. Fidelis Workforce nu le verifică; firma trebuie să ceară originalele înainte de angajare.",
          ],
        },
        {
          heading: "Rambursări",
          text: [
            "Plata pentru un contact deblocat nu se rambursează, cu excepția cazului în care datele sunt evident false. Scrie-ne la {email}.",
          ],
        },
        {
          heading: "Datele personale",
          text: ["Modul în care folosim datele este descris în {privacy}."],
        },
      ],
    },
  },
};

export type Texts = typeof ro;
export type Message = keyof Texts["messages"];
export type CategoryKey = keyof Texts["categories"];
