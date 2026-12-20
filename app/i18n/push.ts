import type { Language } from "../languages";

// Secțiunea „Notificări” și ce se scrie în notificările care nu au deja un text în e-mailuri.
const ro = {
  menu: "Notificări",
  tile: "Află pe telefon când ai ceva nou",
  intro: {
    company: "Primești pe telefon mesajele noi, cererile de colaborare și răspunsurile noastre, chiar dacă site-ul este închis.",
    worker: "Afli imediat când o firmă îți scrie, chiar dacă site-ul este închis.",
    admin: "Afli imediat când apare o cerere, o firmă de verificat sau o raportare.",
  },
  enable: "Activează notificările",
  on: "Notificările sunt active pe acest dispozitiv.",
  disable: "Oprește-le",
  sendTest: "Trimite una de probă",
  testSent: "Am trimis-o. Ar trebui să apară în câteva secunde.",
  failed: "Nu a mers. Verifică internetul și încearcă din nou.",
  too_many: "Ai trimis prea multe probe. Încearcă din nou peste 10 minute.",
  denied: "Notificările sunt blocate pentru acest site. Deschide setările telefonului sau ale browserului, permite notificările pentru Fidelis WorkForce, apoi revino aici.",
  old: "Acest browser nu poate primi notificări. Actualizează telefonul sau deschide site-ul în Chrome, Edge, Firefox ori Safari. Pe iPhone ai nevoie de iOS 16.4 sau mai nou.",
  iosTitle: "Pe iPhone, pune întâi aplicația pe ecranul principal:",
  iosSteps: [
    "Deschide site-ul în Safari și apasă „Partajează”.",
    "Alege „Adaugă la ecranul principal”.",
    "Deschide aplicația de pe ecran și intră în cont.",
    "Revino la „Notificări” și apasă „Activează notificările”.",
  ],
  note: "Se activează separat pe fiecare telefon sau calculator și se opresc singure când ieși din cont. E-mailurile vin ca până acum.",
  open: "Apasă ca să deschizi contul.",
  read: "Apasă ca să citești și să răspunzi.",
  test: { title: "Notificările funcționează", body: "Așa vei afla când ai ceva nou pe Fidelis WorkForce." },
};

export type PushTexts = typeof ro;

const it: PushTexts = {
  menu: "Notifiche",
  tile: "Scopri sul telefono quando c'è una novità",
  intro: {
    company: "Ricevi sul telefono i nuovi messaggi, le richieste di collaborazione e le nostre risposte, anche a sito chiuso.",
    worker: "Sai subito quando un'azienda ti scrive, anche a sito chiuso.",
    admin: "Sai subito quando arriva una richiesta, un'azienda da verificare o una segnalazione.",
  },
  enable: "Attiva le notifiche",
  on: "Le notifiche sono attive su questo dispositivo.",
  disable: "Disattiva",
  sendTest: "Invia una prova",
  testSent: "Inviata. Dovrebbe apparire tra pochi secondi.",
  failed: "Non ha funzionato. Controlla la connessione e riprova.",
  too_many: "Hai inviato troppe prove. Riprova tra 10 minuti.",
  denied: "Le notifiche sono bloccate per questo sito. Apri le impostazioni del telefono o del browser, consenti le notifiche per Fidelis WorkForce, poi torna qui.",
  old: "Questo browser non può ricevere notifiche. Aggiorna il telefono o apri il sito in Chrome, Edge, Firefox o Safari. Su iPhone serve iOS 16.4 o successivo.",
  iosTitle: "Su iPhone, aggiungi prima l'app alla schermata Home:",
  iosSteps: [
    "Apri il sito in Safari e tocca «Condividi».",
    "Scegli «Aggiungi alla schermata Home».",
    "Apri l'app dalla schermata e accedi al tuo account.",
    "Torna su «Notifiche» e tocca «Attiva le notifiche».",
  ],
  note: "Si attivano separatamente su ogni telefono o computer e si disattivano da sole quando esci dall'account. Le email arrivano come prima.",
  open: "Tocca per aprire il tuo account.",
  read: "Tocca per leggere e rispondere.",
  test: { title: "Le notifiche funzionano", body: "Così saprai quando c'è una novità su Fidelis WorkForce." },
};

const en: PushTexts = {
  menu: "Notifications",
  tile: "Know on your phone when something is new",
  intro: {
    company: "Get new messages, collaboration requests and our replies on your phone, even when the site is closed.",
    worker: "Know right away when a company writes to you, even when the site is closed.",
    admin: "Know right away about a new request, a company to verify or a report.",
  },
  enable: "Turn on notifications",
  on: "Notifications are on for this device.",
  disable: "Turn off",
  sendTest: "Send a test",
  testSent: "Sent. It should appear in a few seconds.",
  failed: "That did not work. Check your connection and try again.",
  too_many: "You have sent too many tests. Try again in 10 minutes.",
  denied: "Notifications are blocked for this site. Open your phone or browser settings, allow notifications for Fidelis WorkForce, then come back here.",
  old: "This browser cannot receive notifications. Update your phone or open the site in Chrome, Edge, Firefox or Safari. On iPhone you need iOS 16.4 or later.",
  iosTitle: "On iPhone, first add the app to your Home Screen:",
  iosSteps: [
    "Open the site in Safari and tap “Share”.",
    "Choose “Add to Home Screen”.",
    "Open the app from your Home Screen and sign in.",
    "Come back to “Notifications” and tap “Turn on notifications”.",
  ],
  note: "You turn them on separately for each phone or computer, and they turn off when you sign out. Emails keep coming as before.",
  open: "Tap to open your account.",
  read: "Tap to read and reply.",
  test: { title: "Notifications are working", body: "This is how you will know when something is new on Fidelis WorkForce." },
};

const de: PushTexts = {
  menu: "Benachrichtigungen",
  tile: "Auf dem Handy erfahren, wenn es Neues gibt",
  intro: {
    company: "Sie erhalten neue Nachrichten, Anfragen zur Zusammenarbeit und unsere Antworten auf dem Handy, auch wenn die Seite geschlossen ist.",
    worker: "Sie erfahren sofort, wenn eine Firma Ihnen schreibt, auch wenn die Seite geschlossen ist.",
    admin: "Sie erfahren sofort von neuen Anfragen, zu prüfenden Firmen und Meldungen.",
  },
  enable: "Benachrichtigungen einschalten",
  on: "Benachrichtigungen sind auf diesem Gerät aktiv.",
  disable: "Ausschalten",
  sendTest: "Test senden",
  testSent: "Gesendet. Sie sollte in wenigen Sekunden erscheinen.",
  failed: "Das hat nicht geklappt. Prüfen Sie die Verbindung und versuchen Sie es erneut.",
  too_many: "Sie haben zu viele Tests gesendet. Versuchen Sie es in 10 Minuten erneut.",
  denied: "Benachrichtigungen sind für diese Seite blockiert. Erlauben Sie sie in den Einstellungen von Handy oder Browser für Fidelis WorkForce und kommen Sie dann hierher zurück.",
  old: "Dieser Browser kann keine Benachrichtigungen empfangen. Aktualisieren Sie Ihr Handy oder öffnen Sie die Seite in Chrome, Edge, Firefox oder Safari. Auf dem iPhone brauchen Sie iOS 16.4 oder neuer.",
  iosTitle: "Legen Sie die App auf dem iPhone zuerst auf den Home-Bildschirm:",
  iosSteps: [
    "Öffnen Sie die Seite in Safari und tippen Sie auf „Teilen“.",
    "Wählen Sie „Zum Home-Bildschirm“.",
    "Öffnen Sie die App vom Home-Bildschirm und melden Sie sich an.",
    "Gehen Sie wieder zu „Benachrichtigungen“ und tippen Sie auf „Benachrichtigungen einschalten“.",
  ],
  note: "Sie werden auf jedem Handy oder Computer einzeln eingeschaltet und beim Abmelden automatisch ausgeschaltet. E-Mails kommen wie bisher.",
  open: "Tippen, um Ihr Konto zu öffnen.",
  read: "Tippen, um zu lesen und zu antworten.",
  test: { title: "Benachrichtigungen funktionieren", body: "So erfahren Sie, wenn es auf Fidelis WorkForce Neues gibt." },
};

export const PUSH: Record<Language, PushTexts> = { ro, it, en, de };
