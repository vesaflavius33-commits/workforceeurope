import type { LegalTexts } from "./legal";

// Traducerea în engleză a fișierului legal-ro.ts, punct cu punct.
export const en: LegalTexts = {
  updated: "Last updated",
  contents: "Contents",
  pending: "To be completed",
  company: {
    name: "Company name",
    address: "Registered office",
    register: "Trade Register no., Romania",
    taxCode: "Company registration code",
    phone: "Phone",
    email: "Email",
  },
  privacy: {
    title: "Privacy Policy",
    intro:
      "Protecting your personal data is important to us. This document explains which data we process when you use the Fidelis WorkForce platform, for what purposes, how long we keep it, who has access to it and how you can exercise your rights under Regulation EU 2016/679, referred to below as the GDPR.",
    sections: [
      {
        heading: "Data controller",
        text: [
          "The controller of your personal data is the company that operates the platform www.fidelisworkforce.com, referred to below as the “Platform”. The identification details of the company, referred to below as the “Operator”, are shown at the beginning of this document.",
          "For any question or request about your data, you can contact us at {email}.",
        ],
      },
      {
        heading: "The data we process",
        text: [
          "We process only the data needed to provide the services. It differs according to how you use the Platform.",
          "For candidates, also called workers on the Platform:",
          [
            "**Identification and contact data:** full name, date of birth, phone number, email address, city;",
            "**Data on the right to work:** citizenship, meaning whether you are a citizen of an EU or non-EU state;",
            "**Professional data:** fields of work, trade, years of experience, availability, notice period and whether you currently have an employment contract;",
            "**Optional documents:** the certificates and qualifications you choose to upload;",
            "**Proof of consent:** the date and time you gave your consent.",
          ],
          "For companies and their representatives:",
          [
            "**Company data:** name, tax or VAT number, registered address, industry;",
            "**Contact data:** contact person, phone number, email address;",
            "**Service data:** unlocked contacts, subscription status, billing details, partnership listings and requests, and contact requests from profiles;",
            "**Colleague data:** the name, email address and access rights of the people for whom the company creates additional accounts.",
          ],
          "For all users and visitors:",
          [
            "**Sign-in data:** the account email address and password, the latter stored only in encrypted form;",
            "**Technical data:** IP address, browser type and sign-in logs;",
            "**Correspondence:** name, email address and content of messages sent through the contact form, as well as requests sent from the account.",
          ],
          "Bank card details are entered directly into the system of the payment processor Stripe. The Operator does not see or store them.",
          "Please do not upload identity documents, passports, criminal records or other confidential official documents to the Platform. They are not needed to use the services.",
        ],
      },
      {
        heading: "Purposes and legal bases of processing",
        text: [
          "Data is processed only for the purposes below and on the legal bases set out in Article 6, paragraph 1, of the GDPR:",
          [
            "**Creating the candidate profile and presenting it to companies** – your consent, given when registering, under point a, and providing the requested service, under point b;",
            "**Managing company accounts, subscriptions and partnerships** – performance of the contract, under point b;",
            "**Sending notifications to your phone or computer** – your consent, given by turning them on, under point a. You can withdraw it at any time from your account, in the “Notifications” section;",
            "**Delivering messages between users** – provision of the service requested, under point b, and, for checking reported conversations, the legitimate interest in preventing abuse, under point f;",
            "**Checking companies' VAT numbers, including in the European VIES system** – performance of the contract, under point b, and the legitimate interest in preventing false registrations, under point f;",
            "**Invoicing and accounting** – compliance with legal obligations, under point c;",
            "**Platform security, prevention of fraud and of automated data extraction** – the Operator's legitimate interest, under point f;",
            "**Replying to messages and requests** – the legitimate interest in communicating with users, under point f.",
          ],
          "Data marked as mandatory in the forms is needed to create the account. Without it, the services cannot be provided. Uploading certificates is optional.",
          "The Operator does not make decisions based solely on automated processing, including profiling, that produce legal effects concerning you.",
        ],
      },
      {
        heading: "Who has access to candidates' data",
        text: [
          "Visitors without an account can see only the total number of registered people. Candidate profiles cannot be viewed without signing in.",
          "Candidates can turn their public profile on or off at any time from their account. While it is on, signed-in users can see their full name, city, trade, experience, availability, age and certificate summary. For a contact request, a company sees the candidate's phone only after the candidate accepts the request and the contact is unlocked under the existing rules; a candidate sees a company's phone only after the company accepts their request.",
          "Companies access the data in two stages:",
          [
            "**Before the contact is unlocked,** companies with an account can see the fields of work, trade, city, age, experience, availability, declared certificates and whether you are an EU or non-EU citizen. The date of birth is not shown;",
            "**After the request is accepted and the contact is unlocked,** through the free contacts of companies approved by the Operator, a one-time payment or an active subscription, the company can see the phone number; certificate files are not included in consent to share the phone.",
          ],
          "A company that can see your contact can write to you in the “Messages” section. You see the company name and the name of the person who wrote to you. You can reply for free, and you can block or report the conversation.",
          "When you press “I'm interested” on a job or write to the company, it learns your trade, city and experience. It sees your name, phone number and message only if it has access to your contact through a free contact, a subscription or an unlock. You can withdraw your interest at any time in the “News” section.",
          "Profiles of non-EU candidates are visible only to companies with an active subscription. Their name, phone number and documents are given only to companies that ask to hire them and with which the Operator has agreed a price.",
          "Companies may use the data received exclusively for their own recruitment. Once it receives the data, each company is itself responsible for complying with data protection law.",
        ],
      },
      {
        heading: "Who has access to companies' data",
        text: [
          "Jobs posted by a company are visible to candidates with an account, together with the company name.",
          "Visitors without an account can see only the total number of registered companies. A verified company can turn a profile visible to signed-in users on or off at any time; it shows the company name, logo, city and industries. Phone, contact person, address and tax details are not included.",
          "In the “Partnerships” section, other companies with an account can see the industry, city and the label “Verified company”. Companies with a subscription can also see the text of the listing and the company name, if that company has an active subscription too. The contact person, phone number and email address, and in all other cases the name as well, are disclosed only after the connection has been accepted, mutually between the two companies.",
          "A company with an active subscription can create accounts for its colleagues. They see the contacts unlocked by the company and, if the company allows it, partnership listings and requests. The holder of the main account sees the name, email address and status of the colleagues' accounts, as well as the actions they take on behalf of the company. In partnerships, once the connection has been accepted, the other company sees the name and email address of the colleague handling the collaboration.",
          "The messages in a conversation are visible to its parties. On the company side, conversations with candidates can be read by the holder of the main account and by colleagues with access, and conversations with other companies by the holder and by colleagues with access to “Partnerships”. The Operator consults only reported conversations, in order to resolve the report.",
        ],
      },
      {
        heading: "Providers and data transfers",
        text: [
          "To run the Platform we work with providers that process data on our behalf or under their own legal obligations:",
          [
            "**Supabase** – data storage and authentication;",
            "**Vercel** – hosting of the Platform;",
            "**Stripe** – payment processing;",
            "**Email service provider** – delivery of messages;",
            "**Browser or phone notification services, such as those offered by Google, Apple, Mozilla and Microsoft** – delivery of notifications, only if you have turned them on. The content is encrypted;",
            "**Invoicing and accounting providers** – issuing and recording invoices.",
          ],
          "Some of these providers may also process data outside the European Economic Area, for example in the United States of America. In such cases the transfer takes place with the safeguards required by the GDPR, such as an adequacy decision of the European Commission or standard contractual clauses.",
          "Data may be disclosed to public authorities when the law requires it. The Operator does not sell or rent personal data.",
        ],
      },
      {
        heading: "How long data is kept",
        text: [
          "Data is kept only for as long as needed for the purposes for which it was collected:",
          [
            "**Candidate accounts:** for as long as the account is active. Accounts not used for more than 24 months are deleted, after prior notice by email;",
            "**Company accounts, partnership listings and requests:** for as long as the account exists. Withdrawn listings are kept in order to count the subscription limits;",
            "**Jobs and candidates' interest in them:** at most 12 months after the job is closed, but no longer than the life of the account;",
            "**Colleague accounts:** until the company removes them or the company account is deleted. Invitations expire after 7 days and the company can withdraw them from its account. The history of actions taken on behalf of the company, with the person's name, is kept for a maximum of 12 months;",
            "**Messages between users:** no more than 12 months after they are sent, or until the account of one of the parties is deleted;",
            "**Data of devices with notifications turned on:** the technical address and encryption keys, until notifications are turned off, you sign out or the account is deleted;",
            "**Contact form messages, requests for non-EU staff and requests to change data:** no more than 12 months;",
            "**Invoices and accounting documents:** between 5 and 10 years, under Romanian tax and accounting law.",
          ],
          "When deletion of the account is requested, the data is deleted within 30 days, except for data we are required by law to keep.",
        ],
      },
      {
        heading: "Your rights",
        text: [
          "As a data subject, you have the following rights:",
          [
            "**Right of access** – to find out whether we process your data and to receive a copy of it;",
            "**Right to rectification** – to ask for inaccurate data to be corrected or incomplete data to be completed;",
            "**Right to erasure, also called the “right to be forgotten”** – to ask for your account and data to be deleted;",
            "**Right to restriction of processing** – to ask for the use of your data to be limited, in the cases provided by law;",
            "**Right to data portability** – to receive the data in a structured, machine-readable format;",
            "**Right to object** – to object to processing based on legitimate interest;",
            "**Right to withdraw consent** – at any time, without affecting the lawfulness of earlier processing.",
          ],
          "Candidates can update their professional data and hide their profile directly from their account. Changes to personal data and company data are also requested from the account.",
          "To delete your account and to exercise your other rights, write to us at {email}. We reply free of charge, within 30 calendar days. To protect your data, we may ask for additional information to confirm your identity.",
          "You have the right to lodge a complaint with the Romanian data protection authority – ANSPDCP, www.dataprotection.ro, or with the competent authority in the EU state where you live or work.",
        ],
      },
      {
        heading: "Cookies and browser storage",
        text: [
          "The Platform uses the browser's local storage only for necessary functions, such as keeping you signed in and remembering your chosen language. We do not use advertising cookies.",
          "When the site is opened, the approximate country, derived from the IP address, is used only to choose the page language. The resulting language is kept in a necessary cookie, which is deleted when the browser is closed. You can choose another language at any time.",
          "When you make a payment you are redirected to the Stripe page, which may use its own cookies under its own privacy policy.",
        ],
      },
      {
        heading: "Data security",
        text: [
          "We apply technical and organisational measures to protect data, such as an encrypted connection, access restricted according to account type and storage of documents in a private space.",
          "We recommend that you use a unique password and do not share it with anyone. If you suspect that someone else has accessed your account, tell us immediately at {email}.",
        ],
      },
      {
        heading: "Changes to this policy",
        text: [
          "We may update this policy when the services or the law change. The version in force is published on this page, together with the date of the last update.",
          "This policy is supplemented by the {termini}.",
        ],
      },
    ],
  },
  termini: {
    title: "Terms and Conditions",
    intro:
      "This document sets out the rules for using the Fidelis WorkForce platform, as well as the rights and obligations of candidates, companies and the company that operates the platform. Please read it carefully before creating an account or making a payment.",
    sections: [
      {
        heading: "General information and acceptance of the terms",
        text: [
          "The platform www.fidelisworkforce.com is operated by the company whose identification details are shown at the beginning of this document.",
          "Creating an account or using the Platform means accepting these Terms and Conditions. If you do not agree with them, please do not use the Platform.",
        ],
      },
      {
        heading: "Definitions",
        text: [
          "In this document, the terms below have the following meaning:",
          [
            "**Platform** – the website www.fidelisworkforce.com and the services offered through it;",
            "**Operator** – the company that operates the Platform;",
            "**Candidate** – the individual, also called a “worker” on the Platform, who creates a profile in order to find a job;",
            "**Company** – the legal entity or professional that creates an account in order to find staff or business partners;",
            "**User** – any candidate, company or visitor of the Platform;",
            "**Unlocking a contact** – obtaining access to a candidate's name, phone number and certificate files.",
          ],
        ],
      },
      {
        heading: "Nature of the services",
        text: [
          "Fidelis WorkForce is an online portal for presentation, professional networking and advertising, through which candidates and companies can find and contact each other.",
          "The Operator is not the candidates' employer and does not act as a placement agency, temporary work agency or intermediary within the meaning of Romanian Law no. 156/2000 or the labour law of the European Union member states.",
          "The Operator:",
          [
            "does not take part in negotiations between candidates and companies;",
            "does not draw up or sign employment contracts;",
            "does not guarantee that a job or staff will be found;",
            "does not charge candidates any fee or commission.",
          ],
          "For staff from outside the European Union, the special rules in section 7 also apply.",
        ],
      },
      {
        heading: "Candidate accounts",
        text: [
          "Creating an account and publishing a profile are free of charge. The minimum age for registration is 16.",
          "The candidate undertakes to:",
          [
            "provide real, accurate and up-to-date information about identity, experience, qualifications, availability, citizenship and right to work;",
            "upload only certificates and qualifications that belong to them;",
            "update their profile when their situation changes.",
          ],
          "Uploading identity documents, passports, criminal records or other confidential official documents is forbidden.",
          "The candidate can hide their profile at any time, directly from the account, and can ask for the account to be deleted at {email}.",
        ],
      },
      {
        heading: "Company accounts",
        text: [
          "When creating an account, the company provides real data: name, tax or VAT number, registered address, contact person, phone number and industry. The person creating the account declares that they are entitled to represent the company.",
          "Changes to company data are requested from the account and take effect once the Operator has accepted them.",
          "A company with an active subscription can create additional accounts for its colleagues from the main account. These are personal, are reserved for people who work for the company and use the same subscription and the same monthly limits. Colleagues act under their own name, on behalf of the company, and cannot change the subscription, payments, company data or team. The company is responsible for its colleagues' activity and removes the accounts of people who no longer work for it.",
          "The company undertakes to:",
          [
            "use candidates' data exclusively for its own recruitment;",
            "not resell, distribute or pass on this data to others;",
            "not use the data for advertising or unsolicited messages;",
            "comply with labour law and data protection law.",
          ],
          "Certificates are uploaded by candidates and are not verified by the Operator. The company is responsible for requesting and checking the original documents before hiring.",
        ],
      },
      {
        heading: "Prices, subscriptions and invoicing",
        text: [
          "Companies can choose one of the following options:",
          [
            "**Free account – €0, no card:** once the Operator has approved the company, one contact of an EU candidate in each calendar month and one active job;",
            "**Single unlock – €{contact}, one-time payment:** access to the contact of one EU candidate;",
            "**Basic subscription – €{basic} per month:** 10 contacts of EU candidates, opening 5 partnership listings and publishing 5 listings of your own in each paid month, 5 jobs active at the same time, plus one additional account for a colleague;",
            "**Premium subscription – €{premium} per month:** access to the contacts of all available EU candidates, partnerships and jobs without a monthly limit and 5 additional accounts for colleagues.",
          ],
          "Both subscriptions allow the list of non-EU staff to be viewed, under the conditions in section 7. Limits not used in one month do not carry over to the next.",
          "If more accounts are needed than the subscription includes, the number and price are agreed in writing with the Operator. If the subscription ends or the number of included accounts decreases, access is suspended for colleagues above the limit.",
          "Prices are in euros and do not include VAT, which applies according to the law. For companies in other EU member states with a VAT number valid in the VIES system, the reverse charge mechanism applies: the invoice is issued without VAT and the customer declares the tax in its own state.",
          "Payments are processed through Stripe. The Operator has no access to card details.",
          "For the first 100 companies approved by the Operator, the price of the Basic and Premium subscriptions is guaranteed for 12 months from approval: during this time the price does not go up for them. The guarantee does not cover VAT and is granted once per company.",
          "The launch offer consists of 2 free months of the Premium subscription, under the following conditions:",
          [
            "the company registered before the offer closed, has never had a subscription and has been approved by the Operator;",
            "the offer is granted once per company and VAT number and does not require a bank card;",
            "after the 2 months, the subscription ends by itself, without any payment. If the company added a card during the free period, it continues automatically at €{premium} per month, unless it is cancelled first;",
            "the Operator may close the offer to new companies at any time, and months already activated remain valid.",
          ],
        ],
      },
      {
        heading: "Staff from outside the European Union",
        text: [
          "The list of non-EU staff is visible only to companies with an active subscription. The contacts of these candidates are not included in the subscription and cannot be unlocked individually.",
          "An interested company sends a request through the Platform. The price is agreed separately for each person, in writing, before any payment.",
          "The price is paid exclusively by the company, in three stages:",
          [
            "when the contract is concluded;",
            "when the visa is obtained;",
            "on hiring.",
          ],
        ],
      },
      {
        heading: "Renewal, cancellation and refunds",
        text: [
          "Subscriptions renew automatically every month until cancelled.",
          "The company can cancel the subscription at any time, from the account, using the “Manage subscription” button. To avoid a new payment, cancellation must take place before the next renewal date.",
          "After the subscription ends, individually unlocked contacts and those opened for free or with the Basic subscription remain visible.",
          "Because access to the data is granted immediately, amounts paid for an unlocked contact or for a subscription period that has already started are not refunded, except in the cases provided by law.",
          "As an exception, if the data of an unlocked contact is clearly false, the company can ask for a refund to be considered at {email}.",
        ],
      },
      {
        heading: "Partnership listings between companies",
        text: [
          "Listings concern work, subcontracting and services. Any company with an account can publish a single free listing for the whole life of the account; a withdrawn listing still counts. Companies with an active subscription or in the free Premium period can publish more listings and open those of other companies, within the limits of the subscription.",
          "The name of the company that published a listing is visible only between companies with an active subscription. A company without a subscription is told that it has received a request, but can see who sent it and answer only after activating a subscription. Phone number and email address are exchanged only after the request has been accepted.",
          "Listings appear after the company has been verified by its VAT number. The label “Verified company” confirms only this check and is not a guarantee of the company's reliability or solvency.",
          "The following are not allowed:",
          [
            "listings in which a company makes its own staff available to another;",
            "false or misleading information;",
            "advertising unrelated to a collaboration;",
            "contact details written in the text of the listing.",
          ],
          "With the Basic subscription, withdrawn listings still count towards the monthly limit, while an opened listing no longer counts if the request sent has gone unanswered for 7 days. Regardless of the subscription, no more than 20 listings can be published and no more than 20 requests sent per day.",
          "Data received from another company may be used only for that collaboration.",
          "The Operator only facilitates the connection between companies, is not a party to their contracts and takes no commission. Responsibility for the legality, truthfulness and performance of the contracts lies exclusively with the companies involved.",
        ],
      },
      {
        heading: "Jobs posted by companies",
        text: [
          "Any company with an account can post jobs: only one active without a subscription, no more than 5 active at the same time with Basic and without limit with Premium, including the free period, but no more than 20 per day. Jobs appear after the company has been verified. When the subscription ends, those above the limit are hidden.",
          "The company confirms that the job exists and that the information about the work, pay, housing and transport is true and complete. The following are not allowed:",
          [
            "asking candidates for money, in any form;",
            "discriminatory conditions prohibited by law;",
            "work without a contract or under conditions contrary to the law of the state where the work is done;",
            "posts unrelated to a job.",
          ],
          "Candidates see the company name, can show that they are interested and can write to the company for free. The company sees the candidate's name, phone number and message under the terms of its account or subscription; opening a contact counts as the free contact of the month or, with Basic, towards the 10 included per month. For candidates from outside the European Union, the rules in section 7 apply.",
          "The Operator is not the employer, is not a party to the employment contract and does not guarantee employment. Jobs that are reported or breach these terms can be removed.",
        ],
      },
      {
        heading: "Rules of use and suspension of accounts",
        text: [
          "Each user keeps their password safe and is responsible for the activity carried out through their account.",
          "Users are forbidden to:",
          [
            "provide false data or pose as another person or company;",
            "extract data from the Platform automatically, using software or other technical means;",
            "attempt unauthorised access to accounts or to the Platform's systems;",
            "use messages for advertising, threats, scams, or to request money, bank details or identity documents;",
            "use the Platform for illegal or discriminatory purposes.",
          ],
          "In the “Messages” section, a conversation with a candidate can be started only by a company that can see their contact or by the candidate, from a posted job, and a conversation between two companies only after the collaboration request has been accepted. A company can start no more than 30 new conversations with candidates per day. Either party can block or report the conversation, and the Operator can close it if it breaches these terms.",
          "The Operator may remove content that breaks these terms and may suspend or close the account concerned. The user can contest the measure at {email}.",
        ],
      },
      {
        heading: "Limitation of liability",
        text: [
          "The information in profiles and listings is provided by users. The Operator does not guarantee its accuracy, the conduct of candidates or the solvency of companies.",
          "To the extent permitted by law, the Operator is not liable for direct or indirect damage resulting from employment or commercial relationships established between users.",
          "The Operator makes reasonable efforts to keep the Platform working, but does not guarantee that it will be available without interruption.",
          "Nothing in this document excludes liability which by law cannot be excluded or limited, including liability for intent or gross negligence.",
        ],
      },
      {
        heading: "Intellectual property",
        text: [
          "The content, design, the name “Fidelis WorkForce” and the Platform's database are protected by applicable law. Copying, distributing or reusing them without the Operator's written consent is forbidden.",
          "Users keep their rights in the content they upload and allow the Operator to display it on the Platform, to the extent needed to provide the services.",
        ],
      },
      {
        heading: "Protection of personal data",
        text: [
          "Personal data is processed in accordance with Regulation EU 2016/679, known as the GDPR. Full information can be found in the {privacy}.",
        ],
      },
      {
        heading: "Changes to the terms",
        text: [
          "The Operator may update these terms when the services or the law change. The version in force is published on this page, together with the date of the last update.",
          "Price changes do not apply to periods already paid for.",
        ],
      },
      {
        heading: "Governing law and dispute resolution",
        text: [
          "This document is governed by Romanian law.",
          "The parties will first try to settle any disagreement amicably. If no agreement is reached, the dispute will be decided by the competent courts at the Operator's registered office in Romania.",
          "Individuals continue to benefit from the rights and courts guaranteed by the mandatory rules of the state where they live.",
        ],
      },
      {
        heading: "Contact",
        text: [
          "For questions, reports or requests about these terms, you can write to us at {email} or contact us at the phone number shown at the beginning of the document.",
        ],
      },
    ],
  },
};
