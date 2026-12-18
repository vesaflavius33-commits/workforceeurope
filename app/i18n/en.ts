import type { Texts } from "./ro";

export const en: Texts = {
  language: "Language",
  navWorker: "Worker account",
  signedIn: "Signed in",
  myAccountDetails: "My account (availability and details)",
  navAccount: "Company account",
  privacyShort: "Privacy",
  termsShort: "Terms",
  contactShort: "Contact",
  contactBadge: "We are here for you",
  contactTitle: "Contact us",
  contactIntro: "Do you have a question about the site, your account or hiring? Write to us here and we will reply as soon as we can.",
  contactReply: "We usually reply within 1–2 working days.",
  formName: "Your name",
  formEmail: "Your email address",
  formWho: "Who are you?",
  formWhoCompany: "Company",
  formWhoWorker: "I am looking for work",
  formMessage: "Your message",
  formSend: "Send message",
  formSending: "Sending...",
  formSentTitle: "Message sent!",
  formSentText: "We will reply to your email address, usually within 1–2 working days.",
  formNewMessage: "Write another message",
  formError: "The message could not be sent. Try again or write to us directly at ",
  formInvalid: "Fill in all fields. The message must be at least 10 characters long.",
  formTooMany: "You have sent too many messages. Try again in a few minutes.",
  formPrivacy: "We use your details only to reply to you.",
  contactDirect: "Or write to us directly at",
  back: "Back",
  backHome: "Back to the home page",

  homeTitle: "Where work finds",
  homeTitleAccent: "the right people",
  homeIntro:
    "Looking for work? Sign up for free.\nLooking for people? Find staff by category.",
  findJob: "I'm looking for a job",
  findWorkers: "Staff for your company",
  offerTitle: "What we offer",
  offerIntro:
    "One place for people looking for work and for companies looking for staff.",
  offerWorkersTitle: "For people looking for work",
  offerWorkersBadge: "Free",
  offerWorkersPoints: [
    "Sign up for free in a few minutes",
    "Choose when you can start: right away, after notice or from a date",
    "Companies that need people like you contact you directly",
    "Only companies that pay for it see your name and phone",
  ],
  offerCompaniesTitle: "For companies",
  offerCompaniesBadge: "Staff by category",
  offerCompaniesPoints: (contact, sub) => [
    `See staff by category, with trade, city, age, experience and availability`,
    `Unlock a contact for ${contact} RON`,
    `Or get unlimited contacts with a subscription of ${sub} RON a month`,
    `Non-EU staff: we help with the contract, the visa and the hiring`,
  ],
  workersByCategory: "Workers by category",
  fullListInAccount: "The full list is available in the company account.",
  beFirst: "Be the first to sign up",
  workerCount: (n) => `${n} ${n === 1 ? "worker" : "workers"}`,
  registeredStaff: "Registered staff",
  companies: "Registered companies",

  loading: "Loading...",
  allCategories: "All categories",

  categories: {
    constructii: {
      label: "Construction and installation",
      examples: "Bricklayers, painters, electricians, welders",
    },
    transport: {
      label: "Transport and warehouse",
      examples: "Drivers, couriers, forklift operators",
    },
    productie: {
      label: "Factory and agriculture",
      examples: "Machine operators, packing, seasonal workers",
    },
    servicii: {
      label: "Hospitality, cleaning, care",
      examples: "Cooks, waiters, cleaners, carers",
    },
    altele: { label: "Other", examples: "Any other trade" },
  },

  freeForWorkers: "100% free for workers",
  registerTitle: "Your skills",
  registerTitleAccent: "are in demand",
  registerIntro:
    "Fill in the form and companies looking for people like you will contact you directly.",
  fullName: "Full name",
  birthDate: "Date of birth",
  birthDateHint: "You must be between 16 and 80 years old.",
  addBirthDate: "Add your date of birth. Once saved, it cannot be changed.",
  saveBirthDate: "Save date of birth",
  birthDateFailed: "The date of birth was not saved. Check the date and try again.",
  ageYears: (n: number) => `${n} years old`,
  workerFixedNote: (email: string) =>
    `Your name, date of birth and email address cannot be changed. If they need correcting, write to us at ${email}.`,
  phone: "Phone",
  city: "City",
  citizenship: "Citizenship",
  chooseCitizenship: "Choose your citizenship",
  citizenEu: "EU, EEA or Swiss citizen",
  citizenNonEu: "Non-EU citizen",
  euWorkers: "EU workers",
  nonEuWorkers: "Non-EU staff",
  nonEuIntro: "The list is available only to companies with a subscription.",
  requestWorker: "Request this worker",
  requestSubject: "Non-EU staff request",
  category: "Category",
  chooseCategory: "Choose a category",
  trade: "Trade (e.g. bricklayer, driver)",
  experienceYears: "Years of experience",
  certificatesTitle: "Certificates and qualifications (optional)",
  certificatesPlaceholder: "E.g. welder, goods transport, passenger transport",
  certificatesWhich: "Which certificates you have",
  certificatesUpload: "Upload your certificates",
  certificatesHelp: (files, mb) =>
    `Up to ${files} PDF, JPG or PNG files, ${mb} MB each at most. Large phone photos are shrunk automatically. Cover your personal ID number and ID document number if they appear. Only companies with access to your contact details can open them.`,
  consentBefore:
    "I agree that my data may be used so that companies can contact me, as described in the ",
  consentLink: "Privacy Policy",
  sending: "Sending...",
  register: "Sign me up",
  companyCreated: "Your company account has been created!",
  confirmCompanyEmail:
    "Last step: open the email you received and confirm your address. The link takes you straight to your company account.",
  companyCreatedText:
    "After confirming, you will see the available workers by category and can contact them.",
  profileCreated: "Your profile has been created!",
  profileCreatedText:
    "You will soon be contacted by companies that need workers like you.",

  forCompanies: "For companies",
  accountTitle: "Find the workers",
  accountTitleAccent: "you need",
  accountIntro: "Create an account or sign in to see the candidates.",
  email: "Email",
  password: "Password (at least 6 characters)",
  createAccount: "Create account",
  signIn: "Sign in",
  haveAccount: "I already have an account",
  signOut: "Sign out",

  companyName: "Company name",
  companyPhone: "Company phone (only we see it)",
  fixedDetailsNote: (email: string) =>
    `The name, city and phone cannot be changed after sign-up. If they need correcting, write to us at ${email}.`,
  companyField: "Company industry (e.g. construction)",
  minTwoCharacters: "At least 2 characters",
  whoDoYouNeed: "Who are you looking for?",
  hiringDetails: "Details (e.g. 3 bricklayers and 2 electricians)",
  publicNotice:
    "Your company's details are not public. The site shows only the number of registered companies.",
  completeProfile: "Complete the company profile to see the workers",
  companyProfile: "Company profile",
  saving: "Saving...",
  saveProfile: "Save profile",

  availableWorkers: "Available workers",

  findStaffSection: "Find staff",

  contactSection: "Contact us",
  searchTrade: "Search by trade (e.g. bricklayer)",
  subscriptionActive: "Subscription active: you can see the contacts of all EU workers.",
  subscriptionActiveShort: "Subscription active",
  subscriptionUnpaid: "The subscription payment failed. Update your card.",
  manageSubscription: "Manage subscription",
  subscriptionPrice: (ron) => `Monthly subscription: ${ron} RON / month`,
  subscriptionIntro:
    "Unlimited contacts of EU workers and the list of non-EU staff while the subscription is active. It renews automatically every month and you can cancel at any time.",
  subscribe: "Subscribe",
  noWorkers: "No workers found.",
  showAllWorkers: "Show all workers",
  yearsOfExperience: (n) => `${n} ${n === 1 ? "year" : "years"} of experience`,
  declaredCertificates: "Declared certificates:",
  seeFiles: "see the files",
  fileCount: (n) => `files: ${n}`,
  chooseFiles: "Choose files",
  noFilesChosen: "No file chosen",
  filesChosen: (n: number) => `${n} files chosen`,
  certificate: "Certificate",
  viewCertificates: "View certificates",
  unlockContact: (ron) => `Unlock contact (${ron} RON)`,

  workerAccount: "My worker account",
  noWorkerAccount: "No account? Sign up",
  haveCompanyAccount: "Already have a company account? Sign in here",
  haveWorkerAccount: "Already have a worker account? Sign in here",
  passwordShort: "Password",
  forgotPassword: "I forgot my password",
  resetSent:
    "We have sent you an email. Open the link, then choose a new password on your page.",
  confirmEmail:
    "Last step: open the email you received and confirm your address. Only then can companies see you.",
  goToMyPage: "Go to my page",
  chooseAvailability: "Choose below when you can start.",
  profileHidden: "Your profile is hidden: companies cannot see you.",
  availability: "Availability",
  lookingForWork: "I'm looking for work",
  lookingForWorkHelp:
    "If you untick this, companies no longer see you in the list.",
  employedNow: "I currently have an employment contract",
  whenCanYouStart: "When can you start?",
  startNow: "Immediately",
  startAfterNotice: "After giving notice at my current job",
  startFromDate: "From a specific date",
  noticeDays: "How many days of notice?",
  startDate: "Available from",
  myDetails: "My details",
  editDetails: "Edit my details",
  editAvailability: "Change availability",
  cancel: "Cancel",
  saveChanges: "Save",
  changesSaved: "Your changes have been saved.",
  changePassword: "Change password",
  passwordChanged: "The password has been changed.",
  hasContract: "Currently has an employment contract",
  availableNow: "Available immediately",
  hello: (name) => `Hello, ${name}!`,
  availableAfterNotice: (n) => `Available after notice: ${n} ${n === 1 ? "day" : "days"}`,
  availableFromDate: (date) => `Available from ${date}`,

  messages: {
    emailNeeded: "First enter your email address.",
    registerFailed: "Something went wrong, please try again.",
    filesInvalid:
      "You can upload up to 5 PDF, JPG or PNG files, 10 MB each at most.",
    uploadFailed: "The certificates could not be uploaded. Please try again.",
    wrongLogin: "The email or password is incorrect.",
    emailNotConfirmed: "First confirm your address using the email you received.",
    accountExists: "An account with this email already exists.",
    weakPassword: "The password is too weak. Choose a longer one.",
    tooManyAttempts: "Too many attempts. Wait a moment and try again.",
    authFailed: "That didn't work. Please try again.",
    connectionFailed: "We could not connect. Check your internet or turn off the ad blocker for this site, then try again.",
    emailInvalid: "The email address is not valid. Check it and try again.",
    workersFailed: "The worker list could not be loaded. Reload the page.",
    contactsFailed: "The contacts could not be loaded. Reload the page.",
    subscriptionPending:
      "Your subscription is being activated. Reload the page in a few seconds.",
    paymentFailed: "Payment error.",
    alreadySubscribed:
      "You already have a subscription. Use “Manage subscription”.",
    certificatesFailed: "The certificates could not be opened.",
    profileLoadFailed: "The profile could not be loaded. Reload the page.",
    profileSaved: "The company profile has been saved.",
    profileSaveFailed: "The profile was not saved. Please try again.",
  },

  legalNotice:
    "This translation is provided for information. If there are differences, the Romanian version applies.",
  legal: {
    privacy: {
      title: "Privacy Policy",
      sections: [
        {
          heading: "",
          text: ["Data controller: Fidelis Workforce, contact: {email}."],
        },
        {
          heading: "What data we collect",
          text: [
            "From workers: name, date of birth, phone, city, citizenship (EU or non-EU), category, trade and years of experience, entered by you in the form, the account email address and password, the availability you choose (when you can start, your notice period and whether you currently have an employment contract), plus the date and time you gave your consent. Optionally, the certificates and qualifications you upload.",
            "From companies: the account email address and password, plus the list of unlocked contacts and the subscription status. When the account is created we also ask for the company profile: name, city, industry and the workers needed. Card details are entered directly with Stripe; we do not see or store them.",
            "The language you choose is stored only in your browser.",
          ],
        },
        {
          heading: "Why we use it",
          text: [
            "Workers' data: to put you in touch with companies looking for employees. The home page publicly shows only the total number of registered people. Companies with an account see only your category, trade, city, age (not your date of birth), experience and availability. They also see which certificates you declare and whether you are an EU or non-EU citizen. Your name, phone number and certificate files become visible only to companies that pay to unlock your contact or have an active subscription. If you are a non-EU citizen, only companies with an active subscription see your profile, and we give your name, phone number and files only to companies that ask to hire you and with which we agree a price.",
            "Companies' data: for sign-in, payment and access to unlocked contacts. The site publicly shows only the number of registered companies; company details are not shown.",
          ],
        },
        {
          heading: "Legal basis",
          text: [
            "For workers: your consent, given by ticking the box in the form. You can withdraw it at any time.",
            "For companies: performance of the contract, meaning providing the requested service.",
          ],
        },
        {
          heading: "How long we keep the data",
          text: [
            "Workers' data: for as long as you are interested in a job or until you ask for deletion.",
            "Companies' data: for as long as the account is active or until you ask for deletion.",
          ],
        },
        {
          heading: "Your rights",
          text: [
            "You can request access to, correction of or deletion of your data by writing to the contact address above. Workers can correct their data and hide their profile directly from their account. You have the right to lodge a complaint with the Romanian data protection authority, ANSPDCP (dataprotection.ro).",
          ],
        },
        {
          heading: "Who helps us",
          text: [
            "We use Supabase for data storage, Vercel for hosting and Stripe for company payments.",
            "See also the {termini}.",
          ],
        },
      ],
    },
    termini: {
      title: "Terms and Conditions",
      sections: [
        {
          heading: "",
          text: [
            "Fidelis Workforce connects workers and companies. We are not an employer and do not guarantee employment.",
          ],
        },
        {
          heading: "For workers",
          text: [
            "Registration is free. You agree to enter real, up-to-date information and to upload only certificates that belong to you.",
          ],
        },
        {
          heading: "For companies",
          text: [
            "When creating an account, the company enters real information: name, city, industry and the workers needed. The site publicly shows only the number of registered companies; company details are not shown.",
            "Unlocking a candidate's contact costs {contact} RON, a one-time payment through Stripe.",
            "The monthly subscription costs {sub} RON per month and gives access to the contacts of all available EU workers while it is active. It renews automatically every month, through Stripe, until you cancel it from your account using the “Manage subscription” button. After the subscription ends, only individually unlocked contacts remain visible.",
            "The list of non-EU staff is visible only with an active subscription. Their contact details are not included in the subscription and cannot be unlocked individually. The company writes to us and the price is agreed separately for each worker, in writing, before any payment. It is paid in three stages: on signing the contract, when the visa is obtained and on hiring.",
            "Contacts may be used only for job offers, not for advertising or resale.",
            "Certificates are uploaded by workers. Fidelis Workforce does not verify them; the company must ask for the originals before hiring.",
          ],
        },
        {
          heading: "Refunds",
          text: [
            "Payment for an unlocked contact is not refunded, unless the information is clearly false. Write to us at {email}.",
          ],
        },
        {
          heading: "Personal data",
          text: ["How we use data is described in the {privacy}."],
        },
      ],
    },
  },
};
