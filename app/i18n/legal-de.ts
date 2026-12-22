import type { LegalTexts } from "./legal";

// Traducerea în germană a fișierului legal-ro.ts, punct cu punct.
export const de: LegalTexts = {
  updated: "Letzte Aktualisierung",
  contents: "Inhalt",
  pending: "Wird ergänzt",
  company: {
    name: "Firmenname",
    address: "Firmensitz",
    register: "Handelsregister-Nr., Rumänien",
    taxCode: "Einheitlicher Registrierungscode",
    phone: "Telefon",
    email: "E-Mail",
  },
  privacy: {
    title: "Datenschutzerklärung",
    intro:
      "Der Schutz Ihrer personenbezogenen Daten ist uns wichtig. Dieses Dokument informiert Sie darüber, welche Daten wir bei der Nutzung der Plattform Fidelis WorkForce verarbeiten, zu welchen Zwecken, wie lange wir sie speichern, wer Zugang dazu hat und wie Sie Ihre Rechte nach der Verordnung EU 2016/679, im Folgenden DSGVO genannt, ausüben können.",
    sections: [
      {
        heading: "Verantwortlicher",
        text: [
          "Verantwortlich für die Verarbeitung der personenbezogenen Daten ist die Gesellschaft, die die Plattform www.fidelisworkforce.com betreibt, im Folgenden „Plattform“ genannt. Die Angaben zur Gesellschaft, im Folgenden „Betreiber“ genannt, stehen am Anfang dieses Dokuments.",
          "Bei Fragen oder Anliegen zu Ihren Daten erreichen Sie uns unter {email}.",
        ],
      },
      {
        heading: "Welche Daten wir verarbeiten",
        text: [
          "Wir verarbeiten nur die Daten, die für die Leistungen erforderlich sind. Sie unterscheiden sich je nachdem, wie Sie die Plattform nutzen.",
          "Bei Kandidaten, auf der Plattform auch Arbeitskräfte genannt:",
          [
            "**Identifikations- und Kontaktdaten:** Vor- und Nachname, Geburtsdatum, Telefonnummer, E-Mail-Adresse, Stadt;",
            "**Daten zum Recht auf Arbeit:** die Staatsangehörigkeit, also ob Sie Bürger eines EU-Staates oder eines Drittstaates sind;",
            "**Berufliche Daten:** Arbeitsbereiche, Beruf, Jahre Berufserfahrung, Verfügbarkeit, Kündigungsfrist und ein bestehender Arbeitsvertrag;",
            "**Freiwillige Dokumente:** die Nachweise und Qualifikationszertifikate, die Sie hochladen möchten;",
            "**Nachweis der Einwilligung:** Datum und Uhrzeit Ihrer Einwilligung.",
          ],
          "Bei Firmen und ihren Vertretern:",
          [
            "**Firmendaten:** Name, Steuernummer oder USt-IdNr., Firmenadresse, Branche;",
            "**Kontaktdaten:** Ansprechperson, Telefonnummer, E-Mail-Adresse;",
            "**Daten zu den Leistungen:** freigeschaltete Kontakte, Status des Abos, Rechnungsdaten, Partnerschaftsanzeigen und -anfragen sowie Kontaktanfragen von Profilen;",
            "**Daten von Kollegen:** Name, E-Mail-Adresse und Zugriffsrechte der Personen, für die die Firma zusätzliche Konten anlegt.",
          ],
          "Bei allen Nutzern und Besuchern:",
          [
            "**Anmeldedaten:** E-Mail-Adresse und Passwort des Kontos, wobei das Passwort nur verschlüsselt gespeichert wird;",
            "**Technische Daten:** IP-Adresse, Browsertyp und Anmeldeprotokolle;",
            "**Korrespondenz:** Name, E-Mail-Adresse und Inhalt der über das Kontaktformular gesendeten Nachrichten sowie Anfragen aus dem Konto.",
          ],
          "Die Daten der Bankkarte werden direkt im System des Zahlungsdienstleisters Stripe eingegeben. Der Betreiber sieht und speichert sie nicht.",
          "Bitte laden Sie keine Ausweise, Reisepässe, Führungszeugnisse oder andere vertrauliche amtliche Dokumente auf die Plattform hoch. Sie werden für die Nutzung der Leistungen nicht benötigt.",
        ],
      },
      {
        heading: "Zwecke und Rechtsgrundlagen der Verarbeitung",
        text: [
          "Die Daten werden nur zu den folgenden Zwecken und auf den Rechtsgrundlagen des Art. 6 Abs. 1 DSGVO verarbeitet:",
          [
            "**Erstellung des Kandidatenprofils und dessen Vorstellung bei Firmen** – Ihre Einwilligung bei der Registrierung nach lit. a und die Erbringung der angeforderten Leistung nach lit. b;",
            "**Verwaltung der Firmenkonten, Abos und Partnerschaften** – die Vertragserfüllung nach lit. b;",
            "**Versand von Benachrichtigungen auf Handy oder Computer** – Ihre Einwilligung durch das Einschalten nach lit. a. Sie können sie jederzeit im Konto unter „Benachrichtigungen“ widerrufen;",
            "**Übermittlung von Nachrichten zwischen Nutzern** – die Erbringung des angeforderten Dienstes nach lit. b und, zur Prüfung gemeldeter Gespräche, das berechtigte Interesse an der Verhinderung von Missbrauch nach lit. f;",
            "**Prüfung der USt-IdNr. der Firmen, auch im europäischen System VIES** – die Vertragserfüllung nach lit. b und das berechtigte Interesse, falsche Registrierungen zu verhindern, nach lit. f;",
            "**Rechnungsstellung und Buchhaltung** – die Erfüllung gesetzlicher Pflichten nach lit. c;",
            "**Sicherheit der Plattform, Verhinderung von Betrug und automatisiertem Auslesen von Daten** – das berechtigte Interesse des Betreibers nach lit. f;",
            "**Beantwortung von Nachrichten und Anfragen** – das berechtigte Interesse an der Kommunikation mit den Nutzern nach lit. f.",
          ],
          "Die in den Formularen als Pflichtangaben gekennzeichneten Daten sind für die Kontoerstellung erforderlich. Ohne sie können die Leistungen nicht erbracht werden. Das Hochladen von Nachweisen ist freiwillig.",
          "Der Betreiber trifft keine Entscheidungen, die ausschließlich auf automatisierter Verarbeitung einschließlich Profiling beruhen und Ihnen gegenüber rechtliche Wirkung entfalten.",
        ],
      },
      {
        heading: "Wer Zugang zu den Daten der Kandidaten hat",
        text: [
          "Besucher ohne Konto sehen nur die Gesamtzahl der registrierten Personen. Kandidatenprofile sind nur nach der Anmeldung einsehbar.",
          "Kandidaten können ihr öffentliches Profil jederzeit in ihrem Konto aktivieren oder deaktivieren. Solange es aktiv ist, sehen angemeldete Nutzer den vollständigen Namen, die Stadt, den Beruf, die Erfahrung, die Verfügbarkeit, das Alter und eine Zusammenfassung der Nachweise. Telefonnummer und Nachweisdateien gehören nicht zum öffentlichen Profil und bleiben durch die Kontaktfreigabe geschützt. Bei einer Anfrage über ein Profil sieht die Firma die Telefonnummer des Kandidaten erst nach Annahme der Anfrage und Freischaltung gemäß den bestehenden Regeln; der Kandidat sieht die Telefonnummer der Firma erst, nachdem diese seine Anfrage angenommen hat.",
          "Firmen erhalten in zwei Stufen Zugang zu den Daten:",
          [
            "**Vor der Freischaltung des Kontakts** sehen Firmen mit Konto die Arbeitsbereiche, den Beruf, die Stadt, das Alter, die Erfahrung, die Verfügbarkeit, die angegebenen Nachweise und ob Sie aus der EU oder einem Drittstaat kommen. Das Geburtsdatum wird nicht angezeigt;",
            "**Nach Annahme der Anfrage und Freischaltung des Kontakts** über kostenlose Kontakte der vom Betreiber freigegebenen Firmen, durch Einzelzahlung oder mit einem aktiven Abo sieht die Firma die Telefonnummer; Nachweisdateien sind von der Einwilligung zur Telefonnummer nicht umfasst.",
          ],
          "Eine Firma, die Ihren Kontakt sehen kann, kann Ihnen im Bereich „Nachrichten“ schreiben. Sie sehen den Firmennamen und den Namen der Person, die Ihnen geschrieben hat. Sie können kostenlos antworten und das Gespräch blockieren oder melden.",
          "Wenn Sie bei einer Stelle „Interessiert mich“ drücken oder der Firma schreiben, erfährt diese Ihren Beruf, Ihre Stadt und Ihre Erfahrung. Name, Telefonnummer und Nachricht sieht sie nur, wenn sie über einen kostenlosen Kontakt, ein Abo oder eine Freischaltung Zugang zu Ihrem Kontakt hat. Sie können Ihr Interesse jederzeit im Bereich „Neuigkeiten“ zurücknehmen.",
          "Die Profile von Kandidaten aus Drittstaaten sind nur für Firmen mit aktivem Abo sichtbar. Name, Telefonnummer und Dokumente werden nur Firmen mitgeteilt, die diese Personen einstellen möchten und mit denen der Betreiber einen Preis vereinbart hat.",
          "Die Firmen dürfen die erhaltenen Daten ausschließlich für die eigene Personalsuche verwenden. Ab dem Erhalt der Daten ist jede Firma selbst für die Einhaltung des Datenschutzrechts verantwortlich.",
        ],
      },
      {
        heading: "Wer Zugang zu den Daten der Firmen hat",
        text: [
          "Von der Firma veröffentlichte Stellen sind für Bewerber mit Konto zusammen mit dem Firmennamen sichtbar.",
          "Besucher ohne Konto sehen nur die Gesamtzahl der registrierten Firmen. Eine geprüfte Firma kann jederzeit ein Profil aktivieren oder deaktivieren, das für angemeldete Nutzer sichtbar ist und Firmenname, Logo, Stadt und Branchen zeigt. Telefon, Ansprechperson, Adresse und Steuerdaten sind nicht enthalten.",
          "Im Bereich „Partnerschaften“ sehen andere Firmen mit Konto die Branche, die Stadt und den Hinweis „Geprüfte Firma“. Firmen mit Abo sehen außerdem den Text der Anzeige und den Firmennamen, wenn auch diese Firma ein aktives Abo hat. Ansprechperson, Telefonnummer und E-Mail-Adresse, in allen anderen Fällen auch der Firmenname, werden erst nach Annahme des Kontakts gegenseitig zwischen den beiden Firmen offengelegt.",
          "Eine Firma mit aktivem Abo kann Konten für ihre Kollegen anlegen. Diese sehen die von der Firma freigeschalteten Kontakte und, wenn die Firma es erlaubt, die Partnerschaftsanzeigen und Anfragen. Der Inhaber des Hauptkontos sieht Name, E-Mail-Adresse und Status der Konten der Kollegen sowie die Aktionen, die sie im Namen der Firma ausführen. Bei Partnerschaften sieht die andere Firma nach Annahme des Kontakts den Namen und die E-Mail-Adresse des Kollegen, der die Zusammenarbeit betreut.",
          "Die Nachrichten eines Gesprächs sind für die Beteiligten sichtbar. Aufseiten der Firma können Gespräche mit Bewerbern vom Inhaber des Hauptkontos und von Kollegen mit Zugang gelesen werden, Gespräche mit anderen Firmen vom Inhaber und von Kollegen mit Zugang zu „Partnerschaften“. Der Betreiber sieht nur gemeldete Gespräche ein, um die Meldung zu bearbeiten.",
        ],
      },
      {
        heading: "Dienstleister und Datenübermittlung",
        text: [
          "Für den Betrieb der Plattform arbeiten wir mit Dienstleistern zusammen, die Daten in unserem Auftrag oder nach eigenen gesetzlichen Pflichten verarbeiten:",
          [
            "**Supabase** – Datenspeicherung und Anmeldung;",
            "**Vercel** – Hosting der Plattform;",
            "**Stripe** – Zahlungsabwicklung;",
            "**E-Mail-Dienstleister** – Versand der Nachrichten;",
            "**Benachrichtigungsdienste des Browsers oder Handys, etwa von Google, Apple, Mozilla und Microsoft** – Zustellung der Benachrichtigungen, nur wenn Sie diese eingeschaltet haben. Der Inhalt ist verschlüsselt;",
            "**Dienstleister für Rechnungsstellung und Buchhaltung** – Ausstellung und Erfassung der Rechnungen.",
          ],
          "Einige dieser Dienstleister können Daten auch außerhalb des Europäischen Wirtschaftsraums verarbeiten, zum Beispiel in den Vereinigten Staaten von Amerika. In diesen Fällen erfolgt die Übermittlung mit den von der DSGVO vorgesehenen Garantien, etwa einem Angemessenheitsbeschluss der Europäischen Kommission oder Standardvertragsklauseln.",
          "Daten können an Behörden weitergegeben werden, wenn das Gesetz dies verlangt. Der Betreiber verkauft und vermietet keine personenbezogenen Daten.",
        ],
      },
      {
        heading: "Dauer der Speicherung",
        text: [
          "Die Daten werden nur so lange gespeichert, wie es für die Zwecke ihrer Erhebung nötig ist:",
          [
            "**Konten der Kandidaten:** solange das Konto aktiv ist. Konten, die länger als 24 Monate nicht genutzt wurden, werden nach vorheriger Benachrichtigung per E-Mail gelöscht;",
            "**Konten der Firmen, Partnerschaftsanzeigen und Anfragen:** solange das Konto besteht. Zurückgezogene Anzeigen werden gespeichert, um die Grenzen des Abos zu zählen;",
            "**Stellen und das Interesse der Bewerber daran:** höchstens 12 Monate nach Schließung der Anzeige, jedoch nicht länger als die Dauer des Kontos;",
            "**Konten der Kollegen:** bis die Firma sie entfernt oder das Firmenkonto gelöscht wird. Einladungen laufen nach 7 Tagen ab und können von der Firma im Konto zurückgezogen werden. Der Verlauf der im Namen der Firma ausgeführten Aktionen wird mit dem Namen der Person höchstens 12 Monate gespeichert;",
            "**Nachrichten zwischen Nutzern:** höchstens 12 Monate nach dem Versand oder bis zur Löschung des Kontos eines Beteiligten;",
            "**Daten der Geräte mit aktiven Benachrichtigungen:** die technische Adresse und die Schlüssel zur Verschlüsselung, bis zum Ausschalten der Benachrichtigungen, zur Abmeldung oder zur Löschung des Kontos;",
            "**Nachrichten aus dem Kontaktformular, Anfragen zu Personal aus Drittstaaten und Änderungsanfragen:** höchstens 12 Monate;",
            "**Rechnungen und Buchhaltungsunterlagen:** zwischen 5 und 10 Jahren nach rumänischem Steuer- und Buchhaltungsrecht.",
          ],
          "Wird die Löschung des Kontos verlangt, werden die Daten innerhalb von 30 Tagen gelöscht, außer den Daten, die wir gesetzlich aufbewahren müssen.",
        ],
      },
      {
        heading: "Ihre Rechte",
        text: [
          "Als betroffene Person haben Sie folgende Rechte:",
          [
            "**Recht auf Auskunft** – zu erfahren, ob wir Ihre Daten verarbeiten, und eine Kopie davon zu erhalten;",
            "**Recht auf Berichtigung** – die Korrektur unrichtiger oder die Ergänzung unvollständiger Daten zu verlangen;",
            "**Recht auf Löschung, auch „Recht auf Vergessenwerden“ genannt** – die Löschung des Kontos und der Daten zu verlangen;",
            "**Recht auf Einschränkung der Verarbeitung** – in den gesetzlich vorgesehenen Fällen die Nutzung der Daten begrenzen zu lassen;",
            "**Recht auf Datenübertragbarkeit** – die Daten in einem strukturierten, maschinenlesbaren Format zu erhalten;",
            "**Widerspruchsrecht** – der Verarbeitung auf Grundlage des berechtigten Interesses zu widersprechen;",
            "**Recht auf Widerruf der Einwilligung** – jederzeit, ohne dass die Rechtmäßigkeit der früheren Verarbeitung berührt wird.",
          ],
          "Kandidaten können ihre beruflichen Daten direkt im Konto aktualisieren und ihr Profil verbergen. Änderungen der persönlichen Daten und der Firmendaten werden ebenfalls im Konto angefragt.",
          "Für die Löschung des Kontos und die Ausübung der übrigen Rechte schreiben Sie uns an {email}. Wir antworten kostenlos innerhalb von 30 Kalendertagen. Zum Schutz der Daten können wir zusätzliche Angaben verlangen, die Ihre Identität bestätigen.",
          "Sie haben das Recht, eine Beschwerde bei der rumänischen Datenschutzbehörde – ANSPDCP, www.dataprotection.ro, oder bei der zuständigen Behörde des EU-Staates einzureichen, in dem Sie wohnen oder arbeiten.",
        ],
      },
      {
        heading: "Cookies und Speicherung im Browser",
        text: [
          "Die Plattform verwendet den lokalen Speicher des Browsers nur für notwendige Funktionen, etwa um die Anmeldesitzung und die gewählte Sprache zu behalten. Wir verwenden keine Werbe-Cookies.",
          "Beim Öffnen der Website wird das ungefähre Land, abgeleitet aus der IP-Adresse, nur zur Auswahl der Seitensprache verwendet. Die ermittelte Sprache wird in einem notwendigen Cookie gespeichert, das beim Schließen des Browsers gelöscht wird. Sie können jederzeit eine andere Sprache wählen.",
          "Bei einer Zahlung werden Sie auf die Seite von Stripe weitergeleitet, die nach ihrer eigenen Datenschutzerklärung eigene Cookies verwenden kann.",
        ],
      },
      {
        heading: "Datensicherheit",
        text: [
          "Wir treffen technische und organisatorische Maßnahmen zum Schutz der Daten, etwa eine verschlüsselte Verbindung, einen nach Kontotyp beschränkten Zugang und die Speicherung der Dokumente in einem privaten Bereich.",
          "Wir empfehlen Ihnen, ein einzigartiges Passwort zu verwenden und es niemandem mitzuteilen. Wenn Sie vermuten, dass jemand anderes auf Ihr Konto zugegriffen hat, informieren Sie uns bitte sofort unter {email}.",
        ],
      },
      {
        heading: "Änderung dieser Erklärung",
        text: [
          "Wir können diese Erklärung aktualisieren, wenn sich die Leistungen oder die Gesetze ändern. Die geltende Fassung wird auf dieser Seite mit dem Datum der letzten Aktualisierung veröffentlicht.",
          "Ergänzend zu dieser Erklärung gilt das Dokument {termini}.",
        ],
      },
    ],
  },
  termini: {
    title: "Allgemeine Geschäftsbedingungen",
    intro:
      "Dieses Dokument legt die Regeln für die Nutzung der Plattform Fidelis WorkForce sowie die Rechte und Pflichten der Kandidaten, der Firmen und der Gesellschaft fest, die die Plattform betreibt. Bitte lesen Sie es aufmerksam, bevor Sie ein Konto erstellen oder eine Zahlung vornehmen.",
    sections: [
      {
        heading: "Allgemeine Angaben und Annahme der Bedingungen",
        text: [
          "Die Plattform www.fidelisworkforce.com wird von der Gesellschaft betrieben, deren Angaben am Anfang dieses Dokuments stehen.",
          "Mit der Erstellung eines Kontos oder der Nutzung der Plattform nehmen Sie diese Allgemeinen Geschäftsbedingungen an. Wenn Sie nicht einverstanden sind, nutzen Sie die Plattform bitte nicht.",
        ],
      },
      {
        heading: "Begriffsbestimmungen",
        text: [
          "In diesem Dokument haben die folgenden Begriffe diese Bedeutung:",
          [
            "**Plattform** – die Website www.fidelisworkforce.com und die darüber angebotenen Leistungen;",
            "**Betreiber** – die Gesellschaft, die die Plattform betreibt;",
            "**Kandidat** – die natürliche Person, auf der Plattform auch „Arbeitskraft“ genannt, die ein Profil erstellt, um Arbeit zu finden;",
            "**Firma** – die juristische Person oder der Unternehmer, der ein Konto erstellt, um Personal oder Geschäftspartner zu finden;",
            "**Nutzer** – jeder Kandidat, jede Firma und jeder Besucher der Plattform;",
            "**Freischaltung des Kontakts** – der Zugang zu Name, Telefonnummer und Nachweisdateien eines Kandidaten.",
          ],
        ],
      },
      {
        heading: "Art der Leistungen",
        text: [
          "Fidelis WorkForce ist ein Online-Portal für Präsentation, berufliches Networking und Werbung, über das Kandidaten und Firmen einander finden und kontaktieren können.",
          "Der Betreiber ist nicht der Arbeitgeber der Kandidaten und handelt nicht als Arbeitsvermittlungsagentur, Zeitarbeitsfirma oder Vermittler im Sinne des rumänischen Gesetzes Nr. 156/2000 oder des Arbeitsrechts der Mitgliedstaaten der Europäischen Union.",
          "Der Betreiber:",
          [
            "greift nicht in Verhandlungen zwischen Kandidaten und Firmen ein;",
            "erstellt und unterzeichnet keine Arbeitsverträge;",
            "garantiert weder eine Arbeitsstelle noch das Finden von Personal;",
            "verlangt von Kandidaten weder Gebühren noch Provisionen.",
          ],
          "Für Personal aus Drittstaaten gelten zusätzlich die besonderen Regeln in Abschnitt 7.",
        ],
      },
      {
        heading: "Konten der Kandidaten",
        text: [
          "Die Kontoerstellung und die Veröffentlichung des Profils sind kostenlos. Das Mindestalter für die Registrierung beträgt 16 Jahre.",
          "Der Kandidat verpflichtet sich:",
          [
            "echte, genaue und aktuelle Angaben zu Identität, Erfahrung, Qualifikationen, Verfügbarkeit, Staatsangehörigkeit und Recht auf Arbeit zu machen;",
            "nur Nachweise und Zertifikate hochzuladen, die ihm gehören;",
            "sein Profil zu aktualisieren, wenn sich seine Situation ändert.",
          ],
          "Das Hochladen von Ausweisen, Reisepässen, Führungszeugnissen oder anderen vertraulichen amtlichen Dokumenten ist verboten.",
          "Der Kandidat kann sein Profil jederzeit direkt im Konto verbergen und die Löschung des Kontos unter {email} verlangen.",
        ],
      },
      {
        heading: "Konten der Firmen",
        text: [
          "Bei der Kontoerstellung gibt die Firma echte Daten an: Name, Steuernummer oder USt-IdNr., Firmenadresse, Ansprechperson, Telefonnummer und Branche. Wer das Konto erstellt, erklärt, zur Vertretung der Firma berechtigt zu sein.",
          "Änderungen der Firmendaten werden im Konto angefragt und gelten nach der Annahme durch den Betreiber.",
          "Eine Firma mit aktivem Abo kann im Hauptkonto zusätzliche Konten für ihre Kollegen anlegen. Diese sind persönlich, nur für Personen bestimmt, die für die Firma arbeiten, und nutzen dasselbe Abo und dieselben monatlichen Grenzen. Kollegen handeln unter ihrem eigenen Namen im Namen der Firma und können Abo, Zahlungen, Firmendaten oder Team nicht ändern. Die Firma haftet für die Tätigkeit ihrer Kollegen und entfernt die Konten von Personen, die nicht mehr für sie arbeiten.",
          "Die Firma verpflichtet sich:",
          [
            "die Daten der Kandidaten ausschließlich für die eigene Personalsuche zu verwenden;",
            "diese Daten nicht weiterzuverkaufen, zu verbreiten oder an andere weiterzugeben;",
            "die Daten nicht für Werbung oder unerwünschte Nachrichten zu verwenden;",
            "das Arbeitsrecht und das Datenschutzrecht einzuhalten.",
          ],
          "Die Nachweise werden von den Kandidaten hochgeladen und vom Betreiber nicht geprüft. Es liegt in der Verantwortung der Firma, vor der Einstellung die Originaldokumente zu verlangen und zu prüfen.",
        ],
      },
      {
        heading: "Preise, Abos und Rechnungsstellung",
        text: [
          "Firmen können eine der folgenden Möglichkeiten wählen:",
          [
            "**Kostenloses Konto – 0 €, ohne Karte:** nach Freigabe der Firma durch den Betreiber ein Kontakt eines Kandidaten aus der EU in jedem Kalendermonat und eine aktive Stelle;",
            "**Einzelne Freischaltung – {contact} €, einmalige Zahlung:** Zugang zum Kontakt eines Kandidaten aus der EU;",
            "**Abo Basic – {basic} € pro Monat:** 10 Kontakte von Kandidaten aus der EU, Öffnen von 5 Partnerschaftsanzeigen und Veröffentlichung von 5 eigenen Anzeigen in jedem bezahlten Monat, 5 gleichzeitig aktive Stellen sowie ein zusätzliches Konto für einen Kollegen;",
            "**Abo Premium – {premium} € pro Monat:** Zugang zu den Kontakten aller verfügbaren Kandidaten aus der EU, Partnerschaften und Stellen ohne monatliche Grenze und 5 zusätzliche Konten für Kollegen.",
          ],
          "Beide Abos erlauben die Einsicht in die Liste des Personals aus Drittstaaten unter den Bedingungen in Abschnitt 7. In einem Monat nicht genutzte Kontingente werden nicht in den nächsten Monat übertragen.",
          "Werden mehr Konten benötigt, als das Abo enthält, werden Anzahl und Preis schriftlich mit dem Betreiber vereinbart. Endet das Abo oder sinkt die Zahl der enthaltenen Konten, wird der Zugang der Kollegen oberhalb der Grenze ausgesetzt.",
          "Die Preise sind in Euro angegeben und enthalten keine Mehrwertsteuer; diese richtet sich nach dem Gesetz. Für Firmen aus anderen EU-Mitgliedstaaten mit einer im System VIES gültigen USt-IdNr. gilt die Umkehrung der Steuerschuldnerschaft: Die Rechnung wird ohne Mehrwertsteuer ausgestellt, und der Kunde meldet die Steuer in seinem Staat an.",
          "Die Zahlungen werden über Stripe abgewickelt. Der Betreiber hat keinen Zugang zu den Kartendaten.",
          "Für die ersten 100 vom Betreiber freigegebenen Firmen ist der Preis der Abos Basic und Premium 12 Monate ab der Freigabe garantiert: In dieser Zeit steigt er für sie nicht. Die Garantie umfasst nicht die Mehrwertsteuer und gilt einmal pro Firma.",
          "Das Startangebot umfasst 2 kostenlose Monate des Abos Premium unter folgenden Bedingungen:",
          [
            "die Firma hat sich vor dem Ende des Angebots registriert, hatte noch nie ein Abo und wurde vom Betreiber freigegeben;",
            "das Angebot gilt einmal pro Firma und USt-IdNr. und erfordert keine Bankkarte;",
            "nach den 2 Monaten endet das Abo von selbst, ohne jede Zahlung. Hat die Firma im kostenlosen Zeitraum eine Karte hinzugefügt, läuft es automatisch zum Preis von {premium} € pro Monat weiter, wenn es nicht vorher gekündigt wird;",
            "der Betreiber kann das Angebot für neue Firmen jederzeit beenden; bereits aktivierte Monate bleiben gültig.",
          ],
        ],
      },
      {
        heading: "Personal aus Drittstaaten",
        text: [
          "Die Liste des Personals aus Drittstaaten ist nur für Firmen mit aktivem Abo sichtbar. Die Kontakte dieser Kandidaten sind nicht im Abo enthalten und können nicht einzeln freigeschaltet werden.",
          "Die interessierte Firma sendet über die Plattform eine Anfrage. Der Preis wird für jede Person einzeln und vor jeder Zahlung schriftlich vereinbart.",
          "Den Preis trägt ausschließlich die Firma; er wird in drei Etappen gezahlt:",
          [
            "bei Vertragsabschluss;",
            "bei Erteilung des Visums;",
            "bei der Einstellung.",
          ],
        ],
      },
      {
        heading: "Verlängerung, Kündigung und Erstattung",
        text: [
          "Die Abos verlängern sich automatisch jeden Monat bis zur Kündigung.",
          "Die Firma kann das Abo jederzeit im Konto über die Schaltfläche „Abo verwalten“ kündigen. Um eine neue Zahlung zu vermeiden, muss die Kündigung vor dem nächsten Verlängerungsdatum erfolgen.",
          "Nach dem Ende des Abos bleiben einzeln freigeschaltete und kostenlos oder mit dem Abo Basic geöffnete Kontakte sichtbar.",
          "Da der Zugang zu den Daten sofort gewährt wird, werden Zahlungen für einen freigeschalteten Kontakt oder für einen bereits begonnenen Abo-Zeitraum nicht erstattet, außer in den gesetzlich vorgesehenen Fällen.",
          "Ausnahmsweise kann die Firma unter {email} die Prüfung einer Erstattung verlangen, wenn die Daten eines freigeschalteten Kontakts offensichtlich falsch sind.",
        ],
      },
      {
        heading: "Partnerschaftsanzeigen zwischen Firmen",
        text: [
          "Die Anzeigen betreffen Arbeiten, Unteraufträge und Dienstleistungen. Jede Firma mit Konto kann während der gesamten Dauer des Kontos eine einzige kostenlose Anzeige veröffentlichen; eine zurückgezogene Anzeige zählt weiter. Firmen mit aktivem Abo oder im kostenlosen Premium-Zeitraum können im Rahmen ihres Abos mehrere Anzeigen veröffentlichen und die Anzeigen anderer Firmen öffnen.",
          "Der Name der Firma, die eine Anzeige veröffentlicht hat, ist nur zwischen Firmen mit aktivem Abo sichtbar. Eine Firma ohne Abo wird darüber informiert, dass sie eine Anfrage erhalten hat, kann aber erst nach Aktivierung eines Abos sehen, von wem sie stammt, und antworten. Telefonnummer und E-Mail-Adresse werden erst nach Annahme der Anfrage gegenseitig mitgeteilt.",
          "Die Anzeigen erscheinen nach der Prüfung der Firma anhand der USt-IdNr. Der Hinweis „Geprüfte Firma“ bestätigt nur diese Prüfung und ist keine Garantie für die Seriosität oder Zahlungsfähigkeit der Firma.",
          "Nicht erlaubt sind:",
          [
            "Anzeigen, in denen eine Firma einer anderen ihr eigenes Personal überlässt;",
            "falsche oder irreführende Angaben;",
            "Werbung ohne Bezug zu einer Zusammenarbeit;",
            "Kontaktdaten im Text der Anzeige.",
          ],
          "Mit dem Abo Basic zählen zurückgezogene Anzeigen weiter zur monatlichen Grenze; eine geöffnete Anzeige zählt nicht mehr, wenn die gesendete Anfrage 7 Tage lang unbeantwortet geblieben ist. Unabhängig vom Abo können pro Tag höchstens 20 Anzeigen veröffentlicht und höchstens 20 Anfragen gesendet werden.",
          "Von einer anderen Firma erhaltene Daten dürfen nur für die jeweilige Zusammenarbeit verwendet werden.",
          "Der Betreiber vermittelt nur den Kontakt zwischen den Firmen, ist nicht Partei ihrer Verträge und erhält keine Provision. Die Verantwortung für Rechtmäßigkeit, Richtigkeit und Erfüllung der Verträge liegt ausschließlich bei den beteiligten Firmen.",
        ],
      },
      {
        heading: "Von Firmen veröffentlichte Stellen",
        text: [
          "Jede Firma mit Konto kann Stellen veröffentlichen: nur eine aktive ohne Abo, höchstens 5 gleichzeitig aktive mit Basic und ohne Grenze mit Premium, auch im kostenlosen Zeitraum, jedoch höchstens 20 pro Tag. Die Anzeigen erscheinen nach der Prüfung der Firma. Endet das Abo, werden die Anzeigen über der Grenze ausgeblendet.",
          "Die Firma bestätigt, dass die Stelle existiert und dass die Angaben zu Tätigkeit, Lohn, Unterkunft und Transport wahr und vollständig sind. Nicht erlaubt sind:",
          [
            "Geldforderungen an Bewerber in jeder Form;",
            "gesetzlich verbotene diskriminierende Bedingungen;",
            "Arbeit ohne Vertrag oder unter Bedingungen, die dem Recht des Arbeitsortes widersprechen;",
            "Anzeigen ohne Bezug zu einer Stelle.",
          ],
          "Bewerber sehen den Firmennamen, können Interesse zeigen und der Firma kostenlos schreiben. Die Firma sieht Name, Telefonnummer und Nachricht des Bewerbers nach den Bedingungen ihres Kontos oder Abos; das Öffnen eines Kontakts zählt als kostenloser Kontakt des Monats oder, mit Basic, zu den 10 pro Monat enthaltenen. Für Bewerber aus Drittstaaten gelten die Regeln in Abschnitt 7.",
          "Der Betreiber ist nicht Arbeitgeber, ist nicht Partei des Arbeitsvertrags und garantiert keine Einstellung. Gemeldete oder gegen diese Bedingungen verstoßende Anzeigen können entfernt werden.",
        ],
      },
      {
        heading: "Nutzungsregeln und Sperrung von Konten",
        text: [
          "Jeder Nutzer bewahrt sein Passwort sicher auf und ist für die Aktivitäten über sein Konto verantwortlich.",
          "Den Nutzern ist verboten:",
          [
            "falsche Angaben zu machen oder sich als andere Person oder Firma auszugeben;",
            "Daten der Plattform automatisiert mit Programmen oder anderen technischen Mitteln auszulesen;",
            "unbefugten Zugang zu Konten oder Systemen der Plattform zu versuchen;",
            "Nachrichten für Werbung, Drohungen oder Betrug zu verwenden oder darin Geld, Bankdaten oder Ausweisdokumente zu verlangen;",
            "die Plattform für rechtswidrige oder diskriminierende Zwecke zu nutzen.",
          ],
          "Im Bereich „Nachrichten“ kann ein Gespräch mit einem Bewerber nur von einer Firma begonnen werden, die dessen Kontakt sieht, oder vom Bewerber, ausgehend von einer veröffentlichten Stelle, ein Gespräch zwischen zwei Firmen nur nach Annahme der Anfrage zur Zusammenarbeit. Eine Firma kann höchstens 30 neue Gespräche mit Bewerbern pro Tag beginnen. Jede Seite kann das Gespräch blockieren oder melden, und der Betreiber kann es schließen, wenn es gegen diese Bedingungen verstößt.",
          "Der Betreiber kann Inhalte entfernen, die gegen diese Bedingungen verstoßen, und das betreffende Konto sperren oder schließen. Der Nutzer kann die Maßnahme unter {email} anfechten.",
        ],
      },
      {
        heading: "Haftungsbeschränkung",
        text: [
          "Die Angaben in Profilen und Anzeigen stammen von den Nutzern. Der Betreiber garantiert weder ihre Richtigkeit noch das Verhalten der Kandidaten oder die Zahlungsfähigkeit der Firmen.",
          "Soweit gesetzlich zulässig, haftet der Betreiber nicht für direkte oder indirekte Schäden aus Arbeits- oder Geschäftsbeziehungen zwischen den Nutzern.",
          "Der Betreiber bemüht sich in angemessenem Umfang um den Betrieb der Plattform, garantiert jedoch keine ununterbrochene Verfügbarkeit.",
          "Keine Bestimmung dieses Dokuments schließt eine Haftung aus, die gesetzlich nicht ausgeschlossen oder beschränkt werden kann, einschließlich der Haftung für Vorsatz oder grobe Fahrlässigkeit.",
        ],
      },
      {
        heading: "Geistiges Eigentum",
        text: [
          "Inhalte, Design, der Name „Fidelis WorkForce“ und die Datenbank der Plattform sind gesetzlich geschützt. Kopieren, Verbreiten oder Wiederverwenden ohne schriftliche Zustimmung des Betreibers ist verboten.",
          "Der Nutzer behält die Rechte an den von ihm hochgeladenen Inhalten und erlaubt dem Betreiber, sie auf der Plattform anzuzeigen, soweit dies für die Leistungen erforderlich ist.",
        ],
      },
      {
        heading: "Schutz personenbezogener Daten",
        text: [
          "Personenbezogene Daten werden nach der Verordnung EU 2016/679, bekannt als DSGVO, verarbeitet. Die vollständigen Informationen finden Sie hier: {privacy}.",
        ],
      },
      {
        heading: "Änderung der Bedingungen",
        text: [
          "Der Betreiber kann diese Bedingungen aktualisieren, wenn sich die Leistungen oder die Gesetze ändern. Die geltende Fassung wird auf dieser Seite mit dem Datum der letzten Aktualisierung veröffentlicht.",
          "Preisänderungen gelten nicht für bereits bezahlte Zeiträume.",
        ],
      },
      {
        heading: "Anwendbares Recht und Streitbeilegung",
        text: [
          "Dieses Dokument unterliegt rumänischem Recht.",
          "Die Parteien versuchen zunächst, jede Meinungsverschiedenheit gütlich beizulegen. Kommt keine Einigung zustande, entscheiden die zuständigen Gerichte am Sitz des Betreibers in Rumänien.",
          "Natürliche Personen behalten die Rechte und Gerichtsstände, die ihnen die zwingenden Vorschriften ihres Wohnsitzstaates garantieren.",
        ],
      },
      {
        heading: "Kontakt",
        text: [
          "Bei Fragen, Hinweisen oder Anliegen zu diesen Bedingungen können Sie uns an {email} schreiben oder uns unter der am Anfang des Dokuments angegebenen Telefonnummer erreichen.",
        ],
      },
    ],
  },
};
