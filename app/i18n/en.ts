import type { Texts } from "./ro";

export const en: Texts = {
  language: "Language",
  navCompanies: "Companies",
  navAccount: "Company account",
  privacyShort: "Privacy",
  termsShort: "Terms",
  back: "Back",
  backHome: "Back to the home page",

  homeTitle: "Workers and companies,",
  homeTitleAccent: "in one place",
  homeIntro:
    "Looking for work? Sign up for free. Looking for people? Find workers by category.",
  findJob: "I'm looking for a job",
  findWorkers: "I'm looking for workers",
  workersByCategory: "Workers by category",
  fullListInAccount: "The full list is available in the company account.",
  workerCount: (n) => `${n} ${n === 1 ? "worker" : "workers"}`,
  companies: "Registered companies",
  companiesHiring: "Companies looking for people.",
  seeAll: "See all",

  listFailed: "The list could not be loaded. Reload the page.",
  loading: "Loading...",
  filterByHiring: "Filter by the workers they need",
  allCategories: "All categories",
  noCompanyInCategory: "No company is currently hiring in this category.",
  noCompanies: "No companies are listed yet.",
  addCompany: "Add your company",
  lookingFor: "Looking for:",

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
  registerTitle: "Find a job",
  registerTitleAccent: "in 3 minutes",
  registerIntro:
    "Fill in the form and companies looking for people like you will contact you directly.",
  fullName: "Full name",
  phone: "Phone",
  city: "City",
  citizenship: "Citizenship",
  chooseCitizenship: "Choose your citizenship",
  citizenEu: "EU, EEA or Swiss citizen",
  citizenNonEu: "Non-EU citizen",
  euWorkers: "EU workers",
  nonEuWorkers: "Non-EU workers",
  nonEuIntro: "The list is available only to companies with a subscription.",
  requestWorker: "Request this worker",
  requestSubject: "Non-EU worker request",
  category: "Category",
  chooseCategory: "Choose a category",
  trade: "Trade (e.g. bricklayer, driver)",
  experienceYears: "Years of experience",
  certificatesTitle: "Certificates and qualifications (optional)",
  certificatesPlaceholder: "E.g. welder, goods transport, passenger transport",
  certificatesWhich: "Which certificates you have",
  certificatesUpload: "Upload your certificates",
  certificatesHelp: (files, mb) =>
    `Up to ${files} PDF, JPG or PNG files, ${mb} MB each at most. Cover your personal ID number and ID document number if they appear. Only companies with access to your contact details can open them.`,
  consentBefore:
    "I agree that my data may be used so that companies can contact me, as described in the ",
  consentLink: "Privacy Policy",
  sending: "Sending...",
  register: "Sign me up",
  profileCreated: "Your profile has been created!",
  profileCreatedText:
    "You will soon be contacted by companies that need workers like you.",

  forWorkers: "For workers",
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
  companyField: "Company industry (e.g. construction)",
  minTwoCharacters: "At least 2 characters",
  whoDoYouNeed: "Who are you looking for?",
  hiringDetails: "Details (e.g. 3 bricklayers and 2 electricians)",
  publicNotice:
    "Your city, industry and the workers you need are shown publicly in the company list. The company name and email are not shown, so don't write them in the details.",
  completeProfile: "Complete the company profile to see the workers",
  companyProfile: "Company profile",
  saving: "Saving...",
  saveProfile: "Save profile",

  availableWorkers: "Available workers",
  searchTrade: "Search by trade (e.g. bricklayer)",
  subscriptionActive: "Subscription active: you can see the contacts of all EU workers.",
  subscriptionUnpaid: "The subscription payment failed. Update your card.",
  manageSubscription: "Manage subscription",
  subscriptionPrice: (ron) => `Monthly subscription: ${ron} RON / month`,
  subscriptionIntro:
    "Unlimited contacts of EU workers and the list of non-EU workers while the subscription is active. It renews automatically every month and you can cancel at any time.",
  subscribe: "Subscribe",
  noWorkers: "No workers found.",
  yearsOfExperience: (n) => `${n} ${n === 1 ? "year" : "years"} of experience`,
  declaredCertificates: "Declared certificates:",
  seeFiles: "see the files",
  fileCount: (n) => `files: ${n}`,
  certificate: "Certificate",
  viewCertificates: "View certificates",
  unlockContact: (ron) => `Unlock contact (${ron} RON)`,

  messages: {
    registerFailed: "Something went wrong, please try again.",
    filesInvalid:
      "You can upload up to 5 PDF, JPG or PNG files, 5 MB each at most.",
    uploadFailed: "The certificates could not be uploaded. Please try again.",
    accountCreated:
      "Account created. Confirm the email you received, then sign in. Your company is listed after the first sign-in.",
    wrongLogin: "The email or password is incorrect.",
    emailNotConfirmed: "First confirm your address using the email you received.",
    accountExists: "An account with this email already exists.",
    weakPassword: "The password is too weak. Choose a longer one.",
    tooManyAttempts: "Too many attempts. Wait a moment and try again.",
    authFailed: "That didn't work. Please try again.",
    workersFailed: "The worker list could not be loaded. Reload the page.",
    contactsFailed: "The contacts could not be loaded. Reload the page.",
    subscriptionPending:
      "Your subscription is being activated. Reload the page in a few seconds.",
    paymentFailed: "Payment error.",
    alreadySubscribed:
      "You already have a subscription. Use “Manage subscription”.",
    certificatesFailed: "The certificates could not be opened.",
    profileLoadFailed: "The profile could not be loaded. Reload the page.",
    profileSaved: "Saved. Your company appears in the public list.",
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
          text: ["Data controller: WorkForceEurope, contact: {email}."],
        },
        {
          heading: "What data we collect",
          text: [
            "From workers: name, phone, city, citizenship (EU or non-EU), category, trade and years of experience, entered by you in the form, plus the date and time you gave your consent. Optionally, the certificates and qualifications you upload.",
            "From companies: the account email address and password, plus the list of unlocked contacts and the subscription status. When the account is created we also ask for the company profile: name, city, industry and the workers needed. Card details are entered directly with Stripe; we do not see or store them.",
            "The language you choose is stored only in your browser.",
          ],
        },
        {
          heading: "Why we use it",
          text: [
            "Workers' data: to put you in touch with companies looking for employees. The home page publicly shows only the number of workers in each category. Companies with an account see only your category, trade, city and experience. They also see which certificates you declare and whether you are an EU or non-EU citizen. Your name, phone number and certificate files become visible only to companies that pay to unlock your contact or have an active subscription. If you are a non-EU citizen, only companies with an active subscription see your profile, and we give your name, phone number and files only to companies that ask to hire you and with which we agree a price.",
            "Companies' data: for sign-in, payment and access to unlocked contacts. The city, industry and workers needed appear in the public list on the site; the company name and email are not shown.",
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
            "You can request access to, correction of or deletion of your data by writing to the contact address above. You have the right to lodge a complaint with the Romanian data protection authority, ANSPDCP (dataprotection.ro).",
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
            "WorkForceEurope connects workers and companies. We are not an employer and do not guarantee employment.",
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
            "When creating an account, the company enters real information: name, city, industry and the workers needed. The city, industry and workers needed appear publicly in the company list for as long as the account exists. The company name is not shown publicly.",
            "Unlocking a candidate's contact costs {contact} RON, a one-time payment through Stripe.",
            "The monthly subscription costs {sub} RON per month and gives access to the contacts of all available EU workers while it is active. It renews automatically every month, through Stripe, until you cancel it from your account using the “Manage subscription” button. After the subscription ends, only individually unlocked contacts remain visible.",
            "The list of non-EU workers is visible only with an active subscription. Their contact details are not included in the subscription and cannot be unlocked individually. The company writes to us and the price is agreed separately for each worker, in writing, before any payment. It is paid in three stages: on signing the contract, when the visa is obtained and on hiring.",
            "Contacts may be used only for job offers, not for advertising or resale.",
            "Certificates are uploaded by workers. WorkForceEurope does not verify them; the company must ask for the originals before hiring.",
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
