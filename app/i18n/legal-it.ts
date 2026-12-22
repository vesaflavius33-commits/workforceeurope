import type { LegalTexts } from "./legal";

// Traducerea în italiană a fișierului legal-ro.ts, punct cu punct.
export const it: LegalTexts = {
  updated: "Ultimo aggiornamento",
  contents: "Indice",
  pending: "In fase di completamento",
  company: {
    name: "Denominazione della società",
    address: "Sede legale",
    register: "N. Registro delle imprese, Romania",
    taxCode: "Codice unico di registrazione",
    phone: "Telefono",
    email: "Email",
  },
  privacy: {
    title: "Informativa sulla privacy",
    intro:
      "La protezione dei Suoi dati personali è importante per noi. Il presente documento La informa su quali dati trattiamo quando utilizza la piattaforma Fidelis WorkForce, per quali finalità, per quanto tempo li conserviamo, chi vi ha accesso e come può esercitare i diritti previsti dal Regolamento UE 2016/679, di seguito denominato GDPR.",
    sections: [
      {
        heading: "Titolare del trattamento",
        text: [
          "Il titolare del trattamento dei dati personali è la società che gestisce la piattaforma www.fidelisworkforce.com, di seguito denominata «Piattaforma». I dati identificativi della società, di seguito denominata «Gestore», sono riportati all'inizio di questo documento.",
          "Per qualsiasi domanda o richiesta riguardante i Suoi dati può contattarci all'indirizzo {email}.",
        ],
      },
      {
        heading: "Dati trattati",
        text: [
          "Trattiamo soltanto i dati necessari al funzionamento dei servizi. Essi variano in base al modo in cui utilizza la Piattaforma.",
          "Per i candidati, denominati sulla Piattaforma anche lavoratori:",
          [
            "**Dati identificativi e di contatto:** nome e cognome, data di nascita, numero di telefono, indirizzo email, città;",
            "**Dati relativi al diritto di lavorare:** la cittadinanza, ossia se è cittadino di uno Stato UE o extracomunitario;",
            "**Dati professionali:** settori di attività, mestiere, anni di esperienza, disponibilità, periodo di preavviso ed esistenza di un contratto di lavoro in corso;",
            "**Documenti facoltativi:** gli attestati e i certificati di qualifica che sceglie di caricare;",
            "**Prova del consenso:** la data e l'ora in cui ha espresso il consenso.",
          ],
          "Per le aziende e i loro rappresentanti:",
          [
            "**Dati dell'azienda:** denominazione, codice fiscale o Partita IVA, indirizzo della sede, settore di attività;",
            "**Dati di contatto:** persona di contatto, numero di telefono, indirizzo email;",
            "**Dati relativi ai servizi:** contatti sbloccati, stato dell'abbonamento, dati di fatturazione, annunci, richieste di partnership e richieste di contatto dai profili;",
            "**Dati dei colleghi:** nome, indirizzo email e diritti di accesso delle persone per cui l'azienda crea account aggiuntivi.",
          ],
          "Per tutti gli utenti e i visitatori:",
          [
            "**Dati di accesso:** l'indirizzo email e la password dell'account, quest'ultima conservata soltanto in forma cifrata;",
            "**Dati tecnici:** indirizzo IP, tipo di browser e registri di accesso;",
            "**Corrispondenza:** nome, indirizzo email e contenuto dei messaggi inviati tramite il modulo di contatto, nonché le richieste inviate dall'account.",
          ],
          "I dati della carta bancaria vengono inseriti direttamente nel sistema del fornitore di servizi di pagamento Stripe. Il Gestore non li vede e non li conserva.",
          "La preghiamo di non caricare sulla Piattaforma documenti d'identità, passaporti, certificati del casellario giudiziale o altri documenti ufficiali riservati. Non sono necessari per utilizzare i servizi.",
        ],
      },
      {
        heading: "Finalità e basi giuridiche del trattamento",
        text: [
          "I dati sono trattati soltanto per le finalità seguenti e sulle basi giuridiche previste dall'art. 6, par. 1, del GDPR:",
          [
            "**Creazione del profilo del candidato e sua presentazione alle aziende** – il Suo consenso, espresso al momento dell'iscrizione, ai sensi della lett. a, e la fornitura del servizio richiesto, ai sensi della lett. b;",
            "**Gestione degli account aziendali, degli abbonamenti e delle partnership** – l'esecuzione del contratto, ai sensi della lett. b;",
            "**Invio delle notifiche sul telefono o sul computer** – il Suo consenso, espresso attivandole, ai sensi della lett. a. Può revocarlo in qualsiasi momento dall'account, nella sezione «Notifiche»;",
            "**Trasmissione dei messaggi tra utenti** – la fornitura del servizio richiesto, ai sensi della lett. b, e, per la verifica delle conversazioni segnalate, il legittimo interesse a prevenire gli abusi, ai sensi della lett. f;",
            "**Verifica della Partita IVA delle aziende, anche nel sistema europeo VIES** – l'esecuzione del contratto, ai sensi della lett. b, e il legittimo interesse a prevenire le iscrizioni false, ai sensi della lett. f;",
            "**Fatturazione e contabilità** – l'adempimento degli obblighi di legge, ai sensi della lett. c;",
            "**Sicurezza della Piattaforma, prevenzione delle frodi e dell'estrazione automatica dei dati** – il legittimo interesse del Gestore, ai sensi della lett. f;",
            "**Risposta ai messaggi e alle richieste ricevute** – il legittimo interesse a comunicare con gli utenti, ai sensi della lett. f.",
          ],
          "I dati indicati come obbligatori nei moduli sono necessari per creare l'account. Senza di essi i servizi non possono essere forniti. Il caricamento degli attestati è facoltativo.",
          "Il Gestore non prende decisioni basate unicamente sul trattamento automatizzato, compresa la profilazione, che producano effetti giuridici nei Suoi confronti.",
        ],
      },
      {
        heading: "Chi ha accesso ai dati dei candidati",
        text: [
          "I visitatori senza account possono vedere soltanto il numero totale delle persone iscritte. I profili dei candidati non sono consultabili senza effettuare l'accesso.",
          "Il candidato può attivare o disattivare in qualsiasi momento il profilo pubblico dal proprio account. Quando è attivo, gli utenti connessi possono vedere nome e cognome, città, professione, esperienza, disponibilità, età e riepilogo dei certificati. L'azienda vede il telefono del candidato solo dopo che il candidato ha accettato la richiesta e il contatto è stato sbloccato secondo le regole esistenti; il candidato vede il telefono dell'azienda solo dopo che l'azienda accetta la sua richiesta.",
          "L'accesso delle aziende ai dati avviene in due fasi:",
          [
            "**Prima dello sblocco del contatto,** le aziende con un account possono vedere i settori di attività, il mestiere, la città, l'età, l'esperienza, la disponibilità, gli attestati dichiarati e se è cittadino UE o extracomunitario. La data di nascita non viene mostrata;",
            "**Dopo l'accettazione della richiesta e lo sblocco del contatto,** tramite i contatti gratuiti delle aziende approvate dal Gestore, pagamento singolo o abbonamento attivo, l'azienda può vedere il numero di telefono; i file degli attestati non sono inclusi nel consenso per il telefono.",
          ],
          "L'azienda che può vedere il Suo contatto può scriverLe nella sezione «Messaggi». Lei vede la denominazione dell'azienda e il nome della persona che Le ha scritto. Può rispondere gratuitamente e può bloccare o segnalare la conversazione.",
          "Quando preme «Mi interessa» su un posto di lavoro o scrive all'azienda, questa viene a sapere il Suo mestiere, la città e l'esperienza. Il nome, il telefono e il messaggio li vede solo se ha accesso al Suo contatto tramite un contatto gratuito, un abbonamento o uno sblocco. Può ritirare in qualsiasi momento l'interesse mostrato, dalla sezione «Novità».",
          "I profili dei candidati extracomunitari sono visibili soltanto alle aziende con abbonamento attivo. Il loro nome, il telefono e i documenti vengono comunicati soltanto alle aziende che chiedono di assumerli e con cui il Gestore ha concordato un prezzo.",
          "Le aziende possono utilizzare i dati ricevuti esclusivamente per la propria selezione del personale. Dal momento in cui riceve i dati, ogni azienda risponde in proprio del rispetto della normativa sulla protezione dei dati.",
        ],
      },
      {
        heading: "Chi ha accesso ai dati delle aziende",
        text: [
          "I posti di lavoro pubblicati dall'azienda sono visibili ai candidati con un account, insieme alla denominazione dell'azienda.",
          "I visitatori senza account possono vedere soltanto il numero totale delle aziende iscritte. Un'azienda verificata può attivare o disattivare in qualsiasi momento un profilo visibile agli utenti connessi, che mostra denominazione, logo, città e settori. Telefono, persona di contatto, indirizzo e dati fiscali non sono inclusi.",
          "Nella sezione «Partnership», le altre aziende con un account possono vedere il settore, la città e la dicitura «Azienda verificata». Le aziende abbonate possono vedere anche il testo dell'annuncio e la denominazione dell'azienda, se anche questa ha un abbonamento attivo. La persona di contatto, il telefono e l'indirizzo email, e negli altri casi anche la denominazione, vengono comunicati soltanto dopo l'accettazione del contatto, reciprocamente tra le due aziende.",
          "L'azienda con abbonamento attivo può creare account per i propri colleghi. Questi vedono i contatti sbloccati dall'azienda e, se l'azienda lo permette, gli annunci e le richieste di partnership. Il titolare dell'account principale vede nome, indirizzo email e stato degli account dei colleghi, oltre alle azioni da loro svolte a nome dell'azienda. Nelle partnership, dopo l'accettazione del contatto, l'altra azienda vede il nome e l'indirizzo email del collega che segue la collaborazione.",
          "I messaggi di una conversazione sono visibili alle parti che vi partecipano. Per l'azienda, le conversazioni con i candidati possono essere lette dal titolare dell'account principale e dai colleghi con accesso, mentre quelle con altre aziende dal titolare e dai colleghi con accesso a «Partnership». Il Gestore consulta solo le conversazioni segnalate, per gestire la segnalazione.",
        ],
      },
      {
        heading: "Fornitori e trasferimenti di dati",
        text: [
          "Per il funzionamento della Piattaforma collaboriamo con fornitori che trattano dati per nostro conto o secondo i propri obblighi di legge:",
          [
            "**Supabase** – conservazione dei dati e autenticazione;",
            "**Vercel** – hosting della Piattaforma;",
            "**Stripe** – gestione dei pagamenti;",
            "**Fornitore del servizio email** – invio dei messaggi;",
            "**Servizi di notifica del browser o del telefono, come quelli offerti da Google, Apple, Mozilla e Microsoft** – consegna delle notifiche, solo se le ha attivate. Il contenuto è crittografato;",
            "**Fornitori di fatturazione e contabilità** – emissione e registrazione delle fatture.",
          ],
          "Alcuni di questi fornitori possono trattare dati anche fuori dallo Spazio economico europeo, per esempio negli Stati Uniti d'America. In questi casi il trasferimento avviene con le garanzie previste dal GDPR, come una decisione di adeguatezza della Commissione europea o le clausole contrattuali standard.",
          "I dati possono essere comunicati alle autorità pubbliche quando la legge lo impone. Il Gestore non vende e non affitta dati personali.",
        ],
      },
      {
        heading: "Periodo di conservazione dei dati",
        text: [
          "I dati sono conservati soltanto per il tempo necessario alle finalità per cui sono stati raccolti:",
          [
            "**Account dei candidati:** finché l'account è attivo. Gli account non utilizzati da più di 24 mesi vengono cancellati, previo avviso via email;",
            "**Account delle aziende, annunci e richieste di partnership:** per tutta la durata dell'account. Gli annunci ritirati si conservano per il conteggio dei limiti dell'abbonamento;",
            "**Posti di lavoro e interesse dei candidati:** al massimo 12 mesi dopo la chiusura dell'annuncio, ma non oltre la durata dell'account;",
            "**Account dei colleghi:** fino alla loro rimozione da parte dell'azienda o alla cancellazione dell'account aziendale. Gli inviti scadono dopo 7 giorni e l'azienda può ritirarli dall'account. Lo storico delle azioni svolte a nome dell'azienda, con il nome della persona, si conserva per un massimo di 12 mesi;",
            "**Messaggi tra utenti:** al massimo 12 mesi dall'invio o fino alla cancellazione dell'account di una delle parti;",
            "**Dati dei dispositivi con notifiche attive:** l'indirizzo tecnico e le chiavi di crittografia, fino alla disattivazione delle notifiche, all'uscita dall'account o alla sua cancellazione;",
            "**Messaggi del modulo di contatto, richieste di personale extracomunitario e richieste di modifica dei dati:** al massimo 12 mesi;",
            "**Fatture e documenti contabili:** da 5 a 10 anni, secondo la normativa fiscale e contabile rumena.",
          ],
          "Quando viene richiesta la cancellazione dell'account, i dati vengono cancellati entro 30 giorni, salvo quelli che la legge ci obbliga a conservare.",
        ],
      },
      {
        heading: "I Suoi diritti",
        text: [
          "In qualità di interessato, Lei dispone dei seguenti diritti:",
          [
            "**Diritto di accesso** – sapere se trattiamo i Suoi dati e riceverne una copia;",
            "**Diritto di rettifica** – chiedere la correzione dei dati inesatti o l'integrazione di quelli incompleti;",
            "**Diritto alla cancellazione, detto anche «diritto all'oblio»** – chiedere la cancellazione dell'account e dei dati;",
            "**Diritto di limitazione del trattamento** – chiedere di limitare l'uso dei dati, nei casi previsti dalla legge;",
            "**Diritto alla portabilità** – ricevere i dati in un formato strutturato e leggibile da dispositivo automatico;",
            "**Diritto di opposizione** – opporsi al trattamento basato sul legittimo interesse;",
            "**Diritto di revocare il consenso** – in qualsiasi momento, senza pregiudicare la liceità del trattamento precedente.",
          ],
          "I candidati possono aggiornare i dati professionali e nascondere il profilo direttamente dall'account. Anche la modifica dei dati personali e dei dati dell'azienda si richiede dall'account.",
          "Per cancellare l'account e per esercitare gli altri diritti, scriva a {email}. Rispondiamo gratuitamente, entro 30 giorni di calendario. Per proteggere i dati possiamo chiederLe ulteriori informazioni che confermino la Sua identità.",
          "Ha il diritto di presentare un reclamo all'autorità rumena per la protezione dei dati personali – ANSPDCP, www.dataprotection.ro, oppure all'autorità competente dello Stato UE in cui vive o lavora.",
        ],
      },
      {
        heading: "Cookie e memorizzazione nel browser",
        text: [
          "La Piattaforma utilizza la memoria locale del browser soltanto per funzioni necessarie, come il mantenimento della sessione di accesso e della lingua scelta. Non utilizziamo cookie pubblicitari.",
          "All'apertura del sito, il Paese approssimativo, dedotto dall'indirizzo IP, viene usato solo per scegliere la lingua della pagina. La lingua risultante viene conservata in un cookie necessario, che si cancella alla chiusura del browser. Può scegliere in qualsiasi momento un'altra lingua.",
          "Quando effettua un pagamento viene reindirizzato alla pagina di Stripe, che può utilizzare cookie propri secondo la propria informativa sulla privacy.",
        ],
      },
      {
        heading: "Sicurezza dei dati",
        text: [
          "Applichiamo misure tecniche e organizzative per proteggere i dati, come la connessione cifrata, l'accesso limitato in base al tipo di account e la conservazione dei documenti in uno spazio privato.",
          "Le consigliamo di utilizzare una password unica e di non comunicarla ad altre persone. Se sospetta che qualcun altro abbia avuto accesso al Suo account, ci avvisi subito all'indirizzo {email}.",
        ],
      },
      {
        heading: "Modifica dell'informativa",
        text: [
          "Possiamo aggiornare questa informativa quando cambiano i servizi o la normativa. La versione in vigore è pubblicata in questa pagina, insieme alla data dell'ultimo aggiornamento.",
          "La presente informativa è integrata dal documento {termini}.",
        ],
      },
    ],
  },
  termini: {
    title: "Termini e condizioni",
    intro:
      "Il presente documento stabilisce le regole di utilizzo della piattaforma Fidelis WorkForce, nonché i diritti e gli obblighi dei candidati, delle aziende e della società che gestisce la piattaforma. La preghiamo di leggerlo con attenzione prima di creare un account o di effettuare un pagamento.",
    sections: [
      {
        heading: "Informazioni generali e accettazione dei termini",
        text: [
          "La piattaforma www.fidelisworkforce.com è gestita dalla società i cui dati identificativi sono riportati all'inizio di questo documento.",
          "La creazione di un account o l'utilizzo della Piattaforma comporta l'accettazione dei presenti Termini e condizioni. Se non è d'accordo, La preghiamo di non utilizzare la Piattaforma.",
        ],
      },
      {
        heading: "Definizioni",
        text: [
          "Nel presente documento i termini seguenti hanno questo significato:",
          [
            "**Piattaforma** – il sito www.fidelisworkforce.com e i servizi offerti tramite esso;",
            "**Gestore** – la società che gestisce la Piattaforma;",
            "**Candidato** – la persona fisica, denominata sulla Piattaforma anche «lavoratore», che crea un profilo per trovare lavoro;",
            "**Azienda** – la persona giuridica o il professionista che crea un account per trovare personale o partner commerciali;",
            "**Utente** – qualsiasi candidato, azienda o visitatore della Piattaforma;",
            "**Sblocco del contatto** – l'accesso al nome, al telefono e ai file degli attestati di un candidato.",
          ],
        ],
      },
      {
        heading: "Natura dei servizi",
        text: [
          "Fidelis WorkForce è un portale online di presentazione, networking professionale e pubblicità, tramite il quale candidati e aziende possono trovarsi e contattarsi.",
          "Il Gestore non è il datore di lavoro dei candidati e non agisce come agenzia di collocamento, agenzia di lavoro temporaneo o intermediario ai sensi della Legge rumena n. 156/2000 o della normativa sul lavoro degli Stati membri dell'Unione europea.",
          "Il Gestore:",
          [
            "non interviene nelle trattative tra candidati e aziende;",
            "non redige e non firma contratti di lavoro;",
            "non garantisce di trovare un posto di lavoro o del personale;",
            "non chiede ai candidati alcuna tassa né commissione.",
          ],
          "Per il personale extracomunitario si applicano inoltre le regole speciali della sezione 7.",
        ],
      },
      {
        heading: "Account dei candidati",
        text: [
          "La creazione dell'account e la pubblicazione del profilo sono gratuite. L'età minima per l'iscrizione è di 16 anni.",
          "Il candidato si impegna a:",
          [
            "fornire informazioni reali, esatte e aggiornate su identità, esperienza, qualifiche, disponibilità, cittadinanza e diritto di lavorare;",
            "caricare soltanto attestati e certificati che gli appartengono;",
            "aggiornare il profilo quando la sua situazione cambia.",
          ],
          "È vietato caricare documenti d'identità, passaporti, certificati del casellario giudiziale o altri documenti ufficiali riservati.",
          "Il candidato può nascondere il profilo in qualsiasi momento, direttamente dall'account, e può chiedere la cancellazione dell'account scrivendo a {email}.",
        ],
      },
      {
        heading: "Account delle aziende",
        text: [
          "Alla creazione dell'account l'azienda fornisce dati reali: denominazione, codice fiscale o Partita IVA, indirizzo della sede, persona di contatto, telefono e settore di attività. Chi crea l'account dichiara di avere il diritto di rappresentare l'azienda.",
          "La modifica dei dati dell'azienda si richiede dall'account e ha effetto dopo l'accettazione da parte del Gestore.",
          "L'azienda con abbonamento attivo può creare, dall'account principale, account aggiuntivi per i propri colleghi. Questi sono personali, sono riservati a chi lavora per l'azienda e usano lo stesso abbonamento e gli stessi limiti mensili. I colleghi agiscono con il proprio nome, a nome dell'azienda, e non possono modificare l'abbonamento, i pagamenti, i dati dell'azienda o il team. L'azienda risponde dell'attività dei colleghi e rimuove gli account di chi non lavora più per lei.",
          "L'azienda si impegna a:",
          [
            "utilizzare i dati dei candidati esclusivamente per la propria selezione del personale;",
            "non rivendere, distribuire o trasmettere tali dati ad altri;",
            "non utilizzare i dati per pubblicità o messaggi non richiesti;",
            "rispettare la normativa sul lavoro e quella sulla protezione dei dati.",
          ],
          "Gli attestati sono caricati dai candidati e non sono verificati dal Gestore. Spetta all'azienda chiedere e verificare i documenti originali prima dell'assunzione.",
        ],
      },
      {
        heading: "Prezzi, abbonamenti e fatturazione",
        text: [
          "Le aziende possono scegliere una delle seguenti opzioni:",
          [
            "**Account gratuito – 0 €, senza carta:** dopo l'approvazione dell'azienda da parte del Gestore, un contatto di un candidato UE per ogni mese di calendario e un posto di lavoro attivo;",
            "**Sblocco singolo – {contact} €, pagamento unico:** accesso al contatto di un candidato UE;",
            "**Abbonamento Basic – {basic} € al mese:** 10 contatti di candidati UE, apertura di 5 annunci di partnership e pubblicazione di 5 annunci propri per ogni mese pagato, 5 posti di lavoro attivi contemporaneamente, oltre a un account aggiuntivo per un collega;",
            "**Abbonamento Premium – {premium} € al mese:** accesso ai contatti di tutti i candidati UE disponibili, partnership e posti di lavoro senza limite mensile e 5 account aggiuntivi per i colleghi.",
          ],
          "Entrambi gli abbonamenti permettono di consultare l'elenco del personale extracomunitario, alle condizioni della sezione 7. I limiti non utilizzati in un mese non si riportano al mese successivo.",
          "Per un numero di account superiore a quello incluso nell'abbonamento, quantità e prezzo si concordano per iscritto con il Gestore. Se l'abbonamento cessa o il numero di account inclusi diminuisce, l'accesso dei colleghi oltre il limite viene sospeso.",
          "I prezzi sono espressi in euro e non includono l'IVA, che si applica secondo la legge. Per le aziende di altri Stati membri dell'UE, con una Partita IVA valida nel sistema VIES, si applica il meccanismo dell'inversione contabile: la fattura è emessa senza IVA e l'imposta è dichiarata dal cliente nel proprio Stato.",
          "I pagamenti sono gestiti tramite Stripe. Il Gestore non ha accesso ai dati della carta.",
          "Per le prime 100 aziende approvate dal Gestore il prezzo degli abbonamenti Basic e Premium è garantito per 12 mesi dall'approvazione: in questo periodo per loro il prezzo non aumenta. La garanzia non comprende l'IVA ed è concessa una sola volta per ogni azienda.",
          "L'offerta di lancio consiste in 2 mesi gratuiti di abbonamento Premium, alle seguenti condizioni:",
          [
            "l'azienda si è iscritta prima della fine dell'offerta, non ha mai avuto un abbonamento ed è stata approvata dal Gestore;",
            "l'offerta è concessa una sola volta per ogni azienda e Partita IVA e non richiede una carta bancaria;",
            "dopo i 2 mesi l'abbonamento termina da solo, senza alcun pagamento. Se l'azienda ha aggiunto una carta durante il periodo gratuito, continua automaticamente al prezzo di {premium} € al mese, se non viene annullato prima;",
            "il Gestore può chiudere l'offerta per le nuove aziende in qualsiasi momento; i mesi già attivati restano validi.",
          ],
        ],
      },
      {
        heading: "Personale extracomunitario",
        text: [
          "L'elenco del personale extracomunitario è visibile soltanto alle aziende con abbonamento attivo. I contatti di questi candidati non sono inclusi nell'abbonamento e non possono essere sbloccati singolarmente.",
          "L'azienda interessata invia una richiesta tramite la Piattaforma. Il prezzo si concorda separatamente per ogni persona, per iscritto, prima di qualsiasi pagamento.",
          "Il prezzo è a carico esclusivo dell'azienda e si paga in tre fasi:",
          [
            "alla conclusione del contratto;",
            "all'ottenimento del visto;",
            "all'assunzione.",
          ],
        ],
      },
      {
        heading: "Rinnovo, annullamento e rimborsi",
        text: [
          "Gli abbonamenti si rinnovano automaticamente ogni mese, fino all'annullamento.",
          "L'azienda può annullare l'abbonamento in qualsiasi momento, dall'account, con il pulsante «Gestisci l'abbonamento». Per evitare un nuovo addebito, l'annullamento deve avvenire prima della data del rinnovo successivo.",
          "Dopo la fine dell'abbonamento restano visibili i contatti sbloccati singolarmente e quelli aperti gratuitamente o con l'abbonamento Basic.",
          "Poiché l'accesso ai dati è immediato, le somme pagate per un contatto sbloccato o per un periodo di abbonamento già iniziato non vengono rimborsate, salvo i casi previsti dalla legge.",
          "In via eccezionale, se i dati di un contatto sbloccato sono palesemente falsi, l'azienda può chiedere la valutazione di un rimborso scrivendo a {email}.",
        ],
      },
      {
        heading: "Annunci di partnership tra aziende",
        text: [
          "Gli annunci riguardano lavori, subappalti e servizi. Ogni azienda con un account può pubblicare un solo annuncio gratuito per tutta la durata dell'account; l'annuncio ritirato resta conteggiato. Le aziende con abbonamento attivo o nel periodo gratuito Premium possono pubblicare più annunci e aprire quelli delle altre aziende, nei limiti dell'abbonamento.",
          "La denominazione dell'azienda che ha pubblicato l'annuncio è visibile solo tra aziende con abbonamento attivo. Un'azienda senza abbonamento viene informata di aver ricevuto una richiesta, ma può vedere chi l'ha inviata e rispondere solo dopo aver attivato un abbonamento. Telefono e indirizzo email vengono comunicati reciprocamente solo dopo l'accettazione della richiesta.",
          "Gli annunci compaiono dopo la verifica dell'azienda in base alla Partita IVA. La dicitura «Azienda verificata» conferma soltanto questa verifica e non costituisce una garanzia sulla serietà o sulla solvibilità dell'azienda.",
          "Non sono ammessi:",
          [
            "gli annunci con cui un'azienda mette il proprio personale a disposizione di un'altra;",
            "le informazioni false o ingannevoli;",
            "la pubblicità non collegata a una collaborazione;",
            "i dati di contatto scritti nel testo dell'annuncio.",
          ],
          "Con l'abbonamento Basic, gli annunci ritirati restano conteggiati nel limite mensile, mentre un annuncio aperto non viene più conteggiato se la richiesta inviata resta senza risposta per 7 giorni. Indipendentemente dall'abbonamento, si possono pubblicare al massimo 20 annunci e inviare al massimo 20 richieste al giorno.",
          "I dati ricevuti da un'altra azienda possono essere utilizzati soltanto per quella collaborazione.",
          "Il Gestore facilita soltanto il contatto tra le aziende, non è parte dei loro contratti e non percepisce commissioni. La responsabilità per la legalità, la veridicità e l'esecuzione dei contratti spetta esclusivamente alle aziende coinvolte.",
        ],
      },
      {
        heading: "Posti di lavoro pubblicati dalle aziende",
        text: [
          "Ogni azienda con un account può pubblicare posti di lavoro: uno solo attivo senza abbonamento, al massimo 5 attivi contemporaneamente con Basic e senza limite con Premium, anche nel periodo gratuito, ma non più di 20 al giorno. Gli annunci compaiono dopo la verifica dell'azienda. Quando l'abbonamento cessa, vengono nascosti quelli oltre il limite.",
          "L'azienda conferma che il posto di lavoro esiste e che le informazioni su attività, stipendio, alloggio e trasporto sono reali e complete. Non sono consentiti:",
          [
            "la richiesta di denaro ai candidati, in qualsiasi forma;",
            "le condizioni discriminatorie vietate dalla legge;",
            "il lavoro senza contratto o in condizioni contrarie alla legge dello Stato in cui si lavora;",
            "gli annunci non legati a un posto di lavoro.",
          ],
          "I candidati vedono la denominazione dell'azienda, possono mostrare interesse e scriverle gratuitamente. L'azienda vede il nome, il telefono e il messaggio del candidato alle condizioni del proprio account o abbonamento; l'apertura di un contatto vale come contatto gratuito del mese o, con Basic, rientra nei 10 inclusi al mese. Per i candidati extracomunitari si applicano le regole della sezione 7.",
          "Il Gestore non è il datore di lavoro, non è parte del contratto di lavoro e non garantisce l'assunzione. Gli annunci segnalati o contrari a questi termini possono essere ritirati.",
        ],
      },
      {
        heading: "Regole di utilizzo e sospensione degli account",
        text: [
          "Ogni utente custodisce la propria password e risponde dell'attività svolta tramite il proprio account.",
          "Agli utenti è vietato:",
          [
            "fornire dati falsi o presentarsi come un'altra persona o un'altra azienda;",
            "estrarre automaticamente dati dalla Piattaforma, tramite programmi o altri mezzi tecnici;",
            "tentare l'accesso non autorizzato agli account o ai sistemi della Piattaforma;",
            "usare i messaggi per pubblicità, minacce, truffe o per chiedere denaro, dati bancari o documenti d'identità;",
            "utilizzare la Piattaforma per scopi illegali o discriminatori.",
          ],
          "Nella sezione «Messaggi», la conversazione con un candidato può essere iniziata solo da un'azienda che ne vede il contatto o dal candidato, a partire da un posto di lavoro pubblicato, e quella tra due aziende solo dopo l'accettazione della richiesta di collaborazione. Un'azienda può iniziare al massimo 30 nuove conversazioni con candidati al giorno. Ciascuna parte può bloccare o segnalare la conversazione, e il Gestore può chiuderla se viola questi termini.",
          "Il Gestore può rimuovere i contenuti che violano questi termini e può sospendere o chiudere l'account interessato. L'utente può contestare la misura scrivendo a {email}.",
        ],
      },
      {
        heading: "Limitazione di responsabilità",
        text: [
          "Le informazioni nei profili e negli annunci sono fornite dagli utenti. Il Gestore non garantisce la loro esattezza, la condotta dei candidati o la solvibilità delle aziende.",
          "Nei limiti consentiti dalla legge, il Gestore non risponde dei danni diretti o indiretti derivanti dai rapporti di lavoro o commerciali instaurati tra gli utenti.",
          "Il Gestore si impegna in misura ragionevole per il funzionamento della Piattaforma, ma non garantisce che sia disponibile senza interruzioni.",
          "Nessuna disposizione di questo documento esclude la responsabilità che per legge non può essere esclusa o limitata, compresa quella per dolo o colpa grave.",
        ],
      },
      {
        heading: "Proprietà intellettuale",
        text: [
          "I contenuti, il design, il nome «Fidelis WorkForce» e la banca dati della Piattaforma sono protetti dalla normativa applicabile. È vietato copiarli, distribuirli o riutilizzarli senza il consenso scritto del Gestore.",
          "L'utente conserva i diritti sui contenuti che carica e consente al Gestore di mostrarli sulla Piattaforma, nella misura necessaria alla fornitura dei servizi.",
        ],
      },
      {
        heading: "Protezione dei dati personali",
        text: [
          "I dati personali sono trattati secondo il Regolamento UE 2016/679, noto come GDPR. Le informazioni complete si trovano nel documento {privacy}.",
        ],
      },
      {
        heading: "Modifica dei termini",
        text: [
          "Il Gestore può aggiornare questi termini quando cambiano i servizi o la normativa. La versione in vigore è pubblicata in questa pagina, insieme alla data dell'ultimo aggiornamento.",
          "Le variazioni di prezzo non si applicano ai periodi già pagati.",
        ],
      },
      {
        heading: "Legge applicabile e risoluzione delle controversie",
        text: [
          "Il presente documento è regolato dalla legge rumena.",
          "Le parti cercheranno innanzitutto di risolvere in via amichevole qualsiasi controversia. In mancanza di accordo, la controversia sarà decisa dai tribunali competenti della sede del Gestore in Romania.",
          "Le persone fisiche continuano a beneficiare dei diritti e dei tribunali garantiti dalle norme imperative dello Stato in cui vivono.",
        ],
      },
      {
        heading: "Contatto",
        text: [
          "Per domande, segnalazioni o richieste riguardanti questi termini può scriverci all'indirizzo {email} o contattarci al numero di telefono indicato all'inizio del documento.",
        ],
      },
    ],
  },
};
