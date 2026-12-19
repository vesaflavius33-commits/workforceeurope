import type { Language } from "../languages";

// Cererea de modificare a datelor, din contul firmei sau al muncitorului, și răspunsul la ea.
const ro = {
  note: "Datele firmei se schimbă doar la cerere, din contul tău, după ce le verificăm noi.",
  ask: "Cere o modificare",
  intro: "Schimbă ce trebuie și trimite cererea. Datele noi apar după ce le acceptăm noi.",
  send: "Trimite cererea",
  sending: "Se trimite…",
  cancel: "Renunță",
  pending: "Cererea ta așteaptă răspuns",
  pendingText: "Până la răspuns rămân datele de acum. Îți scriem pe e-mail.",
  withdraw: "Retrage cererea",
  accepted: "Cererea ta a fost acceptată. Datele sunt schimbate.",
  refused: "Cererea ta nu a fost acceptată.",
  reason: "Motivul",
  errors: {
    same: "Nu ai schimbat nimic.",
    already: "Ai deja o cerere care așteaptă răspuns.",
    too_many: "Ai trimis prea multe cereri astăzi. Încearcă din nou mâine.",
    invalid: "Datele nu sunt scrise corect. Verifică-le și încearcă din nou.",
    failed: "Cererea nu s-a trimis. Încearcă din nou.",
  },
  mail: {
    acceptedTitle: "Datele firmei tale au fost schimbate",
    acceptedText: "Am acceptat cererea ta de modificare. Datele noi se văd în contul tău.",
    refusedTitle: "Răspuns la cererea ta de modificare",
    refusedText: "Nu am putut accepta cererea ta. Datele firmei au rămas neschimbate.",
    firm: "Firma",
    button: "Deschide contul",
    footer: "Primești acest e-mail pentru că firma ta are un cont pe Fidelis WorkForce.",
  },
  // Ce se scrie altfel pentru muncitori.
  worker: {
    note: "Numele, data nașterii, telefonul și orașul se schimbă doar la cerere, după ce le verificăm noi.",
    mail: {
      acceptedTitle: "Datele tale au fost schimbate",
      refusedText: "Nu am putut accepta cererea ta. Datele tale au rămas neschimbate.",
      firm: "Contul",
      footer: "Primești acest e-mail pentru că ai un cont pe Fidelis WorkForce.",
    },
  },
};

type ChangeTexts = typeof ro;

const it: ChangeTexts = {
  note: "I dati dell'azienda si cambiano solo su richiesta, dal tuo account, dopo il nostro controllo.",
  ask: "Chiedi una modifica",
  intro: "Cambia quello che serve e invia la richiesta. I nuovi dati compaiono dopo la nostra conferma.",
  send: "Invia la richiesta",
  sending: "Invio in corso…",
  cancel: "Annulla",
  pending: "La tua richiesta è in attesa di risposta",
  pendingText: "Fino alla risposta restano i dati attuali. Ti scriviamo via email.",
  withdraw: "Ritira la richiesta",
  accepted: "La tua richiesta è stata accettata. I dati sono stati cambiati.",
  refused: "La tua richiesta non è stata accettata.",
  reason: "Motivo",
  errors: {
    same: "Non hai cambiato nulla.",
    already: "Hai già una richiesta in attesa di risposta.",
    too_many: "Hai inviato troppe richieste oggi. Riprova domani.",
    invalid: "I dati non sono scritti correttamente. Controllali e riprova.",
    failed: "La richiesta non è stata inviata. Riprova.",
  },
  mail: {
    acceptedTitle: "I dati della tua azienda sono stati cambiati",
    acceptedText: "Abbiamo accettato la tua richiesta di modifica. I nuovi dati si vedono nel tuo account.",
    refusedTitle: "Risposta alla tua richiesta di modifica",
    refusedText: "Non abbiamo potuto accettare la tua richiesta. I dati dell'azienda sono rimasti invariati.",
    firm: "L'azienda",
    button: "Apri l'account",
    footer: "Ricevi questa email perché la tua azienda ha un account su Fidelis WorkForce.",
  },
  // Ce se scrie altfel pentru muncitori.
  worker: {
    note: "Nome, data di nascita, telefono e città si cambiano solo su richiesta, dopo il nostro controllo.",
    mail: {
      acceptedTitle: "I tuoi dati sono stati cambiati",
      refusedText: "Non abbiamo potuto accettare la tua richiesta. I tuoi dati sono rimasti invariati.",
      firm: "L'account",
      footer: "Ricevi questa email perché hai un account su Fidelis WorkForce.",
    },
  },
};

const en: ChangeTexts = {
  note: "Company details change only on request, from your account, after we check them.",
  ask: "Request a change",
  intro: "Change what you need and send the request. The new details appear once we accept them.",
  send: "Send the request",
  sending: "Sending…",
  cancel: "Cancel",
  pending: "Your request is waiting for an answer",
  pendingText: "The current details stay until we answer. We will email you.",
  withdraw: "Withdraw the request",
  accepted: "Your request was accepted. The details have been changed.",
  refused: "Your request was not accepted.",
  reason: "Reason",
  errors: {
    same: "You have not changed anything.",
    already: "You already have a request waiting for an answer.",
    too_many: "You have sent too many requests today. Try again tomorrow.",
    invalid: "The details are not written correctly. Check them and try again.",
    failed: "The request was not sent. Try again.",
  },
  mail: {
    acceptedTitle: "Your company details have been changed",
    acceptedText: "We have accepted your change request. You can see the new details in your account.",
    refusedTitle: "Answer to your change request",
    refusedText: "We could not accept your request. Your company details have not changed.",
    firm: "Company",
    button: "Open your account",
    footer: "You receive this email because your company has an account on Fidelis WorkForce.",
  },
  // Ce se scrie altfel pentru muncitori.
  worker: {
    note: "Name, date of birth, phone and city change only on request, after we check them.",
    mail: {
      acceptedTitle: "Your details have been changed",
      refusedText: "We could not accept your request. Your details have not changed.",
      firm: "Account",
      footer: "You receive this email because you have an account on Fidelis WorkForce.",
    },
  },
};

const de: ChangeTexts = {
  note: "Firmendaten werden nur auf Anfrage aus Ihrem Konto geändert, nachdem wir sie geprüft haben.",
  ask: "Änderung anfragen",
  intro: "Ändern Sie, was nötig ist, und senden Sie die Anfrage. Die neuen Daten erscheinen nach unserer Bestätigung.",
  send: "Anfrage senden",
  sending: "Wird gesendet…",
  cancel: "Abbrechen",
  pending: "Ihre Anfrage wartet auf Antwort",
  pendingText: "Bis zur Antwort bleiben die jetzigen Daten. Wir schreiben Ihnen per E-Mail.",
  withdraw: "Anfrage zurückziehen",
  accepted: "Ihre Anfrage wurde angenommen. Die Daten sind geändert.",
  refused: "Ihre Anfrage wurde nicht angenommen.",
  reason: "Grund",
  errors: {
    same: "Sie haben nichts geändert.",
    already: "Sie haben schon eine Anfrage, die auf Antwort wartet.",
    too_many: "Sie haben heute zu viele Anfragen gesendet. Versuchen Sie es morgen wieder.",
    invalid: "Die Daten sind nicht richtig geschrieben. Prüfen Sie sie und versuchen Sie es erneut.",
    failed: "Die Anfrage wurde nicht gesendet. Versuchen Sie es erneut.",
  },
  mail: {
    acceptedTitle: "Ihre Firmendaten wurden geändert",
    acceptedText: "Wir haben Ihre Änderungsanfrage angenommen. Die neuen Daten sehen Sie in Ihrem Konto.",
    refusedTitle: "Antwort auf Ihre Änderungsanfrage",
    refusedText: "Wir konnten Ihre Anfrage nicht annehmen. Ihre Firmendaten sind unverändert.",
    firm: "Firma",
    button: "Konto öffnen",
    footer: "Sie erhalten diese E-Mail, weil Ihre Firma ein Konto bei Fidelis WorkForce hat.",
  },
  // Ce se scrie altfel pentru muncitori.
  worker: {
    note: "Name, Geburtsdatum, Telefon und Stadt werden nur auf Anfrage geändert, nachdem wir sie geprüft haben.",
    mail: {
      acceptedTitle: "Ihre Daten wurden geändert",
      refusedText: "Wir konnten Ihre Anfrage nicht annehmen. Ihre Daten sind unverändert.",
      firm: "Konto",
      footer: "Sie erhalten diese E-Mail, weil Sie ein Konto bei Fidelis WorkForce haben.",
    },
  },
};

export const CHANGES: Record<Language, ChangeTexts> = { ro, it, en, de };
