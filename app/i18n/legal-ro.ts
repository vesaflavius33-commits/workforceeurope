import type { LegalTexts } from "./legal";

// Versiunea în română a termenilor și a politicii de confidențialitate: ea este cea valabilă.
// Un text este un punct numerotat; o listă între paranteze drepte ține de punctul dinainte.
// Trimiterile la secțiuni („secțiunea 7”) sunt scrise de mână: se verifică dacă se schimbă ordinea.
export const ro: LegalTexts = {
  updated: "Ultima actualizare",
  contents: "Cuprins",
  pending: "În curs de completare",
  company: {
    name: "Denumirea firmei",
    address: "Sediul social",
    register: "Nr. Registrul Comerțului",
    taxCode: "Cod unic de înregistrare",
    phone: "Telefon",
    email: "E-mail",
  },
  privacy: {
    title: "Politica de confidențialitate",
    intro:
      "Protecția datelor dumneavoastră personale este importantă pentru noi. Prezentul document vă informează ce date prelucrăm atunci când folosiți platforma Fidelis WorkForce, în ce scop, cât timp le păstrăm, cine are acces la ele și cum vă puteți exercita drepturile prevăzute de Regulamentul UE 2016/679, denumit în continuare GDPR.",
    sections: [
      {
        heading: "Operatorul de date",
        text: [
          "Operatorul datelor cu caracter personal este societatea care administrează platforma www.fidelisworkforce.com, denumită în continuare „Platforma”. Datele de identificare ale societății, denumită în continuare „Operatorul”, sunt prezentate la începutul acestui document.",
          "Pentru orice întrebare sau solicitare privind datele dumneavoastră, ne puteți contacta la {email}.",
        ],
      },
      {
        heading: "Datele pe care le prelucrăm",
        text: [
          "Prelucrăm numai datele necesare funcționării serviciilor. Acestea diferă în funcție de modul în care folosiți Platforma.",
          "Pentru candidați, denumiți pe Platformă și muncitori:",
          [
            "**Date de identificare și contact:** nume și prenume, data nașterii, număr de telefon, adresă de e-mail, oraș;",
            "**Date privind dreptul de muncă:** cetățenia, respectiv dacă sunteți cetățean al unui stat din UE sau din afara UE;",
            "**Date profesionale:** domenii de activitate, meserie, ani de experiență, disponibilitate, perioadă de preaviz și existența unui contract de muncă în curs;",
            "**Documente opționale:** atestatele și certificatele de calificare pe care alegeți să le încărcați;",
            "**Dovada consimțământului:** data și ora la care v-ați exprimat acordul.",
          ],
          "Pentru firme și reprezentanții acestora:",
          [
            "**Date despre firmă:** denumire, cod fiscal sau cod de TVA, adresa sediului, domeniu de activitate;",
            "**Date de contact:** persoana de contact, număr de telefon, adresă de e-mail;",
            "**Date privind serviciile:** contactele deblocate, starea abonamentului, datele de facturare, anunțurile, cererile de parteneriat și cererile de contact de pe profiluri;",
            "**Date despre colegi:** numele, adresa de e-mail și drepturile de acces ale persoanelor pentru care firma creează conturi suplimentare.",
          ],
          "Pentru toți utilizatorii și vizitatorii:",
          [
            "**Date de autentificare:** adresa de e-mail și parola contului, aceasta din urmă fiind păstrată numai în formă criptată;",
            "**Date tehnice:** adresa IP, tipul browserului și jurnalele de autentificare;",
            "**Corespondență:** numele, adresa de e-mail și conținutul mesajelor trimise prin formularul de contact, precum și cererile transmise din cont.",
          ],
          "Datele cardului bancar sunt introduse direct în sistemul procesatorului de plăți Stripe. Operatorul nu le vede și nu le stochează.",
          "Vă rugăm să nu încărcați pe Platformă acte de identitate, pașapoarte, caziere judiciare sau alte documente oficiale confidențiale. Acestea nu sunt necesare pentru folosirea serviciilor.",
        ],
      },
      {
        heading: "Scopurile și temeiurile legale ale prelucrării",
        text: [
          "Datele sunt prelucrate numai în scopurile de mai jos și pe baza temeiurilor prevăzute la art. 6 alin. 1 din GDPR:",
          [
            "**Crearea profilului de candidat și prezentarea lui către firme** – consimțământul dumneavoastră, exprimat la înscriere, potrivit lit. a, și furnizarea serviciului solicitat, potrivit lit. b;",
            "**Administrarea conturilor de firmă, a abonamentelor și a parteneriatelor** – executarea contractului, potrivit lit. b;",
            "**Trimiterea notificărilor pe telefon sau calculator** – consimțământul dumneavoastră, exprimat prin activarea lor, potrivit lit. a. Îl puteți retrage oricând din cont, la secțiunea „Notificări”;",
            "**Transmiterea mesajelor între utilizatori** – furnizarea serviciului solicitat, potrivit lit. b, și, pentru verificarea discuțiilor raportate, interesul legitim de a preveni abuzurile, potrivit lit. f;",
            "**Verificarea codului fiscal al firmelor, inclusiv în sistemul european VIES** – executarea contractului, potrivit lit. b, și interesul legitim de a preveni înscrierile false, potrivit lit. f;",
            "**Facturarea și evidența contabilă** – îndeplinirea obligațiilor legale, potrivit lit. c;",
            "**Securitatea Platformei, prevenirea fraudelor și a extragerii automate de date** – interesul legitim al Operatorului, potrivit lit. f;",
            "**Răspunsul la mesajele și solicitările primite** – interesul legitim de a comunica cu utilizatorii, potrivit lit. f.",
          ],
          "Datele marcate ca obligatorii în formulare sunt necesare pentru crearea contului. Fără ele, serviciile nu pot fi furnizate. Încărcarea atestatelor este facultativă.",
          "Operatorul nu ia decizii bazate exclusiv pe prelucrarea automată, inclusiv crearea de profiluri, care să producă efecte juridice asupra dumneavoastră.",
        ],
      },
      {
        heading: "Cine are acces la datele candidaților",
        text: [
          "Pentru vizitatorii fără cont este afișat numai numărul total al persoanelor înscrise. Profilurile candidaților nu pot fi consultate fără autentificare.",
          "Candidatul poate activa sau dezactiva oricând profilul public din cont. Cât timp este activ, utilizatorii autentificați pot vedea numele complet, orașul, meseria, experiența, disponibilitatea, vârsta și rezumatul atestatelor. Telefonul și fișierele atestatelor nu apar în profilul public și rămân protejate prin regulile de deblocare a contactului. Pentru o cerere trimisă de pe profil, firma vede telefonul candidatului numai după acceptarea cererii și deblocarea conform regulilor existente; candidatul vede telefonul firmei numai după ce firma acceptă cererea lui.",
          "Accesul firmelor la date se face în două etape:",
          [
            "**Înainte de deblocarea contactului,** firmele cu cont pot vedea domeniile de activitate, meseria, orașul, vârsta, experiența, disponibilitatea, atestatele declarate și dacă sunteți cetățean din UE sau din afara UE. Data nașterii nu este afișată;",
            "**După acceptarea cererii și deblocarea contactului,** prin contactele gratuite ale firmelor aprobate de Operator, prin plată individuală sau printr-un abonament activ, firma poate vedea numărul de telefon; fișierele atestatelor nu sunt incluse în acordul pentru telefon.",
          ],
          "Firma care vă poate vedea contactul vă poate scrie în secțiunea „Mesaje”. Vedeți denumirea firmei și numele persoanei care v-a scris. Puteți răspunde gratuit și puteți bloca sau raporta discuția.",
          "Când apăsați „Mă interesează” la un loc de muncă sau îi scrieți firmei, aceasta află meseria, orașul și experiența dumneavoastră. Numele, telefonul și mesajul le vede numai dacă are acces la contactul dumneavoastră printr-un contact gratuit, prin abonament sau prin deblocare. Puteți renunța oricând la interesul arătat, din secțiunea „Noutăți”.",
          "Profilurile candidaților din afara UE sunt vizibile numai firmelor cu abonament activ. Numele, telefonul și documentele acestora sunt comunicate numai firmelor care solicită angajarea lor și cu care Operatorul a convenit un preț.",
          "Firmele pot folosi datele primite exclusiv în scopul recrutării proprii. Din momentul primirii datelor, fiecare firmă răspunde în nume propriu pentru respectarea legislației privind protecția datelor.",
        ],
      },
      {
        heading: "Cine are acces la datele firmelor",
        text: [
          "Locurile de muncă publicate de firmă sunt vizibile candidaților cu cont, împreună cu denumirea firmei.",
          "Pentru vizitatorii fără cont este afișat numai numărul total al firmelor înscrise. O firmă verificată poate activa sau dezactiva oricând un profil vizibil utilizatorilor autentificați, care afișează denumirea, logo-ul, orașul și domeniile de activitate. Telefonul, persoana de contact, adresa și datele fiscale nu sunt incluse.",
          "În secțiunea „Parteneriate”, celelalte firme cu cont pot vedea domeniul, orașul și mențiunea „Firmă verificată”. Firmele cu abonament pot vedea și textul anunțului, precum și denumirea firmei, dacă și aceasta are abonament activ. Persoana de contact, telefonul și adresa de e-mail, iar în celelalte cazuri și denumirea, sunt dezvăluite numai după ce legătura a fost acceptată, reciproc între cele două firme.",
          "Firma cu abonament activ poate crea conturi pentru colegii săi. Aceștia văd contactele deblocate de firmă și, dacă firma le permite, anunțurile și cererile de parteneriat. Titularul contului principal vede numele, adresa de e-mail și starea conturilor colegilor, precum și acțiunile făcute de aceștia în numele firmei. La parteneriate, după acceptarea legăturii, cealaltă firmă vede numele și adresa de e-mail ale colegului care se ocupă de colaborare.",
          "Mesajele unei discuții sunt vizibile părților acesteia. Din partea firmei, discuțiile cu candidații pot fi citite de titularul contului principal și de colegii cu acces, iar discuțiile cu alte firme, de titular și de colegii cu acces la „Parteneriate”. Operatorul consultă numai discuțiile raportate, pentru soluționarea raportării.",
        ],
      },
      {
        heading: "Furnizori și transferuri de date",
        text: [
          "Pentru funcționarea Platformei colaborăm cu furnizori care prelucrează date în numele nostru sau potrivit propriilor obligații legale:",
          [
            "**Supabase** – stocarea datelor și autentificarea;",
            "**Vercel** – găzduirea Platformei;",
            "**Stripe** – procesarea plăților;",
            "**Furnizorul de servicii de e-mail** – transmiterea mesajelor;",
            "**Serviciile de notificări ale browserului sau telefonului, precum cele oferite de Google, Apple, Mozilla și Microsoft** – livrarea notificărilor, doar dacă le-ați activat. Conținutul este criptat;",
            "**Furnizorii de facturare și contabilitate** – emiterea și evidența facturilor.",
          ],
          "Unii dintre acești furnizori pot prelucra date și în afara Spațiului Economic European, de exemplu în Statele Unite ale Americii. În aceste cazuri, transferul se realizează cu garanțiile prevăzute de GDPR, precum o decizie de adecvare a Comisiei Europene sau clauzele contractuale standard.",
          "Datele pot fi comunicate autorităților publice atunci când legea impune acest lucru. Operatorul nu vinde și nu închiriază date cu caracter personal.",
        ],
      },
      {
        heading: "Perioada de păstrare a datelor",
        text: [
          "Datele sunt păstrate numai cât este necesar pentru scopurile în care au fost colectate:",
          [
            "**Conturile candidaților:** cât timp contul este activ. Conturile nefolosite mai mult de 24 de luni se șterg, după o notificare prealabilă prin e-mail;",
            "**Conturile firmelor, anunțurile și cererile de parteneriat:** pe durata existenței contului. Anunțurile retrase se păstrează pentru evidența limitelor din abonament;",
            "**Locurile de muncă și interesul candidaților pentru ele:** cel mult 12 luni după închiderea anunțului, dar nu mai mult decât durata contului;",
            "**Conturile colegilor:** până când firma le elimină sau până la ștergerea contului firmei. Invitațiile expiră după 7 zile, iar firma le poate retrage din cont. Istoricul acțiunilor făcute în numele firmei, împreună cu numele persoanei, se păstrează cel mult 12 luni;",
            "**Mesajele dintre utilizatori:** cel mult 12 luni de la trimitere sau până la ștergerea contului uneia dintre părți;",
            "**Datele dispozitivelor cu notificări active:** adresa tehnică și cheile de criptare, până la oprirea notificărilor, ieșirea din cont sau ștergerea contului;",
            "**Mesajele din formularul de contact, cererile privind personalul din afara UE și cererile de modificare a datelor:** cel mult 12 luni;",
            "**Facturile și documentele contabile:** între 5 și 10 ani, potrivit legislației fiscale și contabile din România.",
          ],
          "La solicitarea de ștergere a contului, datele sunt șterse în cel mult 30 de zile, cu excepția celor pe care legea ne obligă să le păstrăm.",
        ],
      },
      {
        heading: "Drepturile dumneavoastră",
        text: [
          "În calitate de persoană vizată, beneficiați de următoarele drepturi:",
          [
            "**Dreptul de acces** – să aflați dacă vă prelucrăm datele și să primiți o copie a acestora;",
            "**Dreptul la rectificare** – să cereți corectarea datelor inexacte sau completarea celor incomplete;",
            "**Dreptul la ștergere, numit și „dreptul de a fi uitat”** – să cereți ștergerea contului și a datelor;",
            "**Dreptul la restricționarea prelucrării** – să cereți limitarea folosirii datelor, în cazurile prevăzute de lege;",
            "**Dreptul la portabilitate** – să primiți datele într-un format structurat, care poate fi citit automat;",
            "**Dreptul la opoziție** – să vă opuneți prelucrării întemeiate pe interesul legitim;",
            "**Dreptul de retragere a consimțământului** – în orice moment, fără a afecta legalitatea prelucrării anterioare.",
          ],
          "Candidații își pot actualiza datele profesionale și își pot ascunde profilul direct din cont. Modificarea datelor personale și a datelor firmei se solicită tot din cont.",
          "Pentru ștergerea contului și pentru exercitarea celorlalte drepturi, scrieți-ne la {email}. Răspundem gratuit, în cel mult 30 de zile calendaristice. Pentru protecția datelor, vă putem cere informații suplimentare care să vă confirme identitatea.",
          "Aveți dreptul să depuneți o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal – ANSPDCP, www.dataprotection.ro, sau la autoritatea competentă din statul UE în care locuiți ori lucrați.",
        ],
      },
      {
        heading: "Cookie-uri și stocarea în browser",
        text: [
          "Platforma folosește stocarea locală a browserului numai pentru funcții necesare, precum păstrarea sesiunii de conectare și a limbii alese. Nu folosim cookie-uri de publicitate.",
          "La deschiderea site-ului, țara aproximativă, dedusă din adresa IP, este folosită numai pentru a alege limba paginii. Limba rezultată se păstrează într-un cookie necesar, care se șterge la închiderea browserului. Puteți alege oricând altă limbă.",
          "La efectuarea unei plăți sunteți redirecționat către pagina Stripe, care poate folosi propriile cookie-uri, potrivit politicii sale de confidențialitate.",
        ],
      },
      {
        heading: "Securitatea datelor",
        text: [
          "Aplicăm măsuri tehnice și organizatorice pentru protejarea datelor, precum conexiunea criptată, accesul restricționat în funcție de tipul contului și păstrarea documentelor într-un spațiu privat.",
          "Vă recomandăm să folosiți o parolă unică și să nu o comunicați altor persoane. Dacă bănuiți că altcineva v-a accesat contul, anunțați-ne imediat la {email}.",
        ],
      },
      {
        heading: "Modificarea politicii",
        text: [
          "Putem actualiza această politică atunci când se schimbă serviciile sau legislația. Versiunea în vigoare este publicată pe această pagină, împreună cu data ultimei actualizări.",
          "Prezenta politică se completează cu documentul {termini}.",
        ],
      },
    ],
  },
  termini: {
    title: "Termeni și condiții",
    intro:
      "Prezentul document stabilește regulile de folosire a platformei Fidelis WorkForce, precum și drepturile și obligațiile candidaților, ale firmelor și ale societății care administrează platforma. Vă rugăm să îl citiți cu atenție înainte de a crea un cont sau de a efectua o plată.",
    sections: [
      {
        heading: "Informații generale și acceptarea termenilor",
        text: [
          "Platforma www.fidelisworkforce.com este administrată de societatea ale cărei date de identificare sunt prezentate la începutul acestui document.",
          "Crearea unui cont sau folosirea Platformei înseamnă acceptarea prezenților Termeni și condiții. Dacă nu sunteți de acord cu aceștia, vă rugăm să nu folosiți Platforma.",
        ],
      },
      {
        heading: "Definiții",
        text: [
          "În cuprinsul acestui document, termenii de mai jos au următorul înțeles:",
          [
            "**Platforma** – site-ul www.fidelisworkforce.com și serviciile oferite prin intermediul acestuia;",
            "**Operatorul** – societatea care administrează Platforma;",
            "**Candidatul** – persoana fizică, denumită pe Platformă și „muncitor”, care își creează un profil pentru a-și găsi un loc de muncă;",
            "**Firma** – persoana juridică sau profesionistul care își creează un cont pentru a găsi personal ori parteneri de afaceri;",
            "**Utilizatorul** – orice candidat, firmă sau vizitator al Platformei;",
            "**Deblocarea contactului** – obținerea accesului la numele, telefonul și fișierele atestatelor unui candidat.",
          ],
        ],
      },
      {
        heading: "Natura serviciilor",
        text: [
          "Fidelis WorkForce este un portal online de prezentare, networking profesional și publicitate, prin intermediul căruia candidații și firmele se pot găsi și contacta.",
          "Operatorul nu este angajatorul candidaților și nu acționează ca agenție de plasare a forței de muncă, agent de muncă temporară sau intermediar în sensul Legii nr. 156/2000 ori al legislației muncii din statele membre ale Uniunii Europene.",
          "Operatorul:",
          [
            "nu intervine în negocierile dintre candidați și firme;",
            "nu redactează și nu semnează contracte de muncă;",
            "nu garantează obținerea unui loc de muncă sau găsirea de personal;",
            "nu percepe candidaților nicio taxă și niciun comision.",
          ],
          "Pentru personalul din afara Uniunii Europene se aplică, în plus, regulile speciale din secțiunea 7.",
        ],
      },
      {
        heading: "Conturile candidaților",
        text: [
          "Crearea contului și publicarea profilului sunt gratuite. Vârsta minimă pentru înscriere este de 16 ani.",
          "Candidatul se obligă:",
          [
            "să furnizeze informații reale, exacte și actuale privind identitatea, experiența, calificările, disponibilitatea, cetățenia și dreptul de muncă;",
            "să încarce numai atestate și certificate care îi aparțin;",
            "să își actualizeze profilul atunci când situația sa se schimbă.",
          ],
          "Este interzisă încărcarea de acte de identitate, pașapoarte, caziere judiciare sau alte documente oficiale confidențiale.",
          "Candidatul își poate ascunde profilul în orice moment, direct din cont, și poate solicita ștergerea contului la {email}.",
        ],
      },
      {
        heading: "Conturile firmelor",
        text: [
          "La crearea contului, firma furnizează date reale: denumire, cod fiscal sau cod de TVA, adresa sediului, persoana de contact, telefon și domeniu de activitate. Persoana care creează contul declară că are dreptul să reprezinte firma.",
          "Modificarea datelor firmei se solicită din cont și produce efecte după acceptarea ei de către Operator.",
          "Firma cu abonament activ poate crea, din contul principal, conturi suplimentare pentru colegii săi. Acestea sunt personale, se acordă numai persoanelor care lucrează pentru firmă și folosesc același abonament și aceleași limite lunare. Colegii acționează cu numele lor, în numele firmei, și nu pot modifica abonamentul, plățile, datele firmei sau echipa. Firma răspunde pentru activitatea colegilor și elimină conturile persoanelor care nu mai lucrează pentru ea.",
          "Firma se obligă:",
          [
            "să folosească datele candidaților exclusiv pentru recrutarea proprie;",
            "să nu revândă, să nu distribuie și să nu transmită aceste date altor persoane;",
            "să nu folosească datele pentru publicitate sau mesaje nesolicitate;",
            "să respecte legislația muncii și legislația privind protecția datelor.",
          ],
          "Atestatele sunt încărcate de candidați și nu sunt verificate de Operator. Firma are responsabilitatea de a solicita și verifica documentele originale înainte de angajare.",
        ],
      },
      {
        heading: "Prețuri, abonamente și facturare",
        text: [
          "Firmele pot alege una dintre următoarele variante:",
          [
            "**Cont gratuit – 0 €, fără card:** după aprobarea firmei de către Operator, un contact de candidat din UE în fiecare lună calendaristică și un loc de muncă activ;",
            "**Deblocare individuală – {contact} €, plată unică:** acces la contactul unui candidat din UE;",
            "**Abonament Basic – {basic} € pe lună:** 10 contacte de candidați din UE, deschiderea a 5 anunțuri de parteneriat și publicarea a 5 anunțuri proprii în fiecare lună plătită, 5 locuri de muncă active în același timp, precum și un cont suplimentar pentru un coleg;",
            "**Abonament Premium – {premium} € pe lună:** acces la contactele tuturor candidaților disponibili din UE, parteneriate și locuri de muncă fără limită lunară și 5 conturi suplimentare pentru colegi.",
          ],
          "Ambele abonamente permit consultarea listei personalului din afara UE, în condițiile din secțiunea 7. Limitele nefolosite într-o lună nu se reportează în luna următoare.",
          "Pentru mai multe conturi decât cele incluse în abonament, numărul și prețul se stabilesc în scris cu Operatorul. Dacă abonamentul încetează sau numărul de conturi incluse scade, accesul colegilor care depășesc limita se suspendă.",
          "Prețurile sunt exprimate în euro și nu includ TVA, care se aplică potrivit legii. Pentru firmele din alte state membre ale UE, cu un cod de TVA valid în sistemul VIES, se aplică mecanismul taxării inverse: factura se emite fără TVA, iar taxa este declarată de beneficiar în statul său.",
          "Plățile sunt procesate prin Stripe. Operatorul nu are acces la datele cardului.",
          "Primele 100 de firme aprobate de Operator au prețul abonamentelor Basic și Premium garantat timp de 12 luni de la aprobare: în acest interval prețul nu crește pentru ele. Garanția nu include TVA și se acordă o singură dată pentru fiecare firmă.",
          "Oferta de lansare constă în 2 luni gratuite de abonament Premium, în următoarele condiții:",
          [
            "firma s-a înscris înainte de încheierea ofertei, nu a mai avut abonament și a fost aprobată de Operator;",
            "oferta se acordă o singură dată pentru fiecare firmă și cod fiscal și nu necesită un card bancar;",
            "după cele 2 luni, abonamentul se oprește singur, fără nicio plată. Dacă firma a adăugat un card în perioada gratuită, continuă automat la prețul de {premium} € pe lună, dacă nu este anulat înainte;",
            "Operatorul poate încheia oferta pentru firmele noi în orice moment, iar lunile deja activate rămân valabile.",
          ],
        ],
      },
      {
        heading: "Personal din afara Uniunii Europene",
        text: [
          "Lista personalului din afara UE este vizibilă numai firmelor cu abonament activ. Contactele acestor candidați nu sunt incluse în abonament și nu pot fi deblocate individual.",
          "Firma interesată transmite o cerere prin Platformă. Prețul se stabilește separat pentru fiecare persoană, în scris, înainte de orice plată.",
          "Prețul este suportat exclusiv de firmă și se achită în trei etape:",
          [
            "la încheierea contractului;",
            "la obținerea vizei;",
            "la angajare.",
          ],
        ],
      },
      {
        heading: "Reînnoire, anulare și rambursare",
        text: [
          "Abonamentele se reînnoiesc automat în fiecare lună, până la anulare.",
          "Firma poate anula abonamentul în orice moment, din cont, cu butonul „Gestionează abonamentul”. Pentru a evita o nouă plată, anularea trebuie făcută înainte de data următoarei reînnoiri.",
          "După încetarea abonamentului rămân vizibile contactele deblocate individual și cele deschise gratuit sau cu abonamentul Basic.",
          "Deoarece accesul la date este acordat imediat, sumele achitate pentru un contact deblocat sau pentru o perioadă de abonament deja începută nu se rambursează, cu excepția cazurilor prevăzute de lege.",
          "Prin excepție, dacă datele unui contact deblocat sunt evident false, firma poate solicita analizarea rambursării la {email}.",
        ],
      },
      {
        heading: "Anunțuri de parteneriat între firme",
        text: [
          "Anunțurile privesc lucrări, subcontractare și servicii. Orice firmă cu cont poate publica un singur anunț gratuit pe toată durata contului; anunțul retras rămâne socotit. Firmele cu abonament activ sau aflate în perioada gratuită Premium pot publica mai multe anunțuri și pot deschide anunțurile altor firme, în limitele abonamentului.",
          "Denumirea firmei care a publicat anunțul este vizibilă numai între firme cu abonament activ. O firmă fără abonament este informată că a primit o cerere, dar poate vedea cine a trimis-o și poate răspunde numai după activarea unui abonament. Telefonul și adresa de e-mail se comunică reciproc numai după acceptarea cererii.",
          "Anunțurile apar după verificarea firmei pe baza codului fiscal. Mențiunea „Firmă verificată” confirmă numai această verificare și nu reprezintă o garanție privind seriozitatea sau solvabilitatea firmei.",
          "Nu sunt permise:",
          [
            "anunțurile prin care o firmă pune personalul propriu la dispoziția alteia;",
            "informațiile false sau înșelătoare;",
            "publicitatea fără legătură cu o colaborare;",
            "datele de contact scrise în textul anunțului.",
          ],
          "Cu abonamentul Basic, anunțurile retrase rămân incluse în limita lunară, iar un anunț deschis nu se mai socotește dacă cererea trimisă a rămas fără răspuns timp de 7 zile. Indiferent de abonament, se pot publica cel mult 20 de anunțuri și transmite cel mult 20 de cereri pe zi.",
          "Datele primite de la altă firmă pot fi folosite numai pentru colaborarea respectivă.",
          "Operatorul facilitează numai legătura dintre firme, nu este parte în contractele acestora și nu percepe comision. Răspunderea pentru legalitatea, veridicitatea și executarea contractelor revine exclusiv firmelor implicate.",
        ],
      },
      {
        heading: "Locuri de muncă publicate de firme",
        text: [
          "Orice firmă cu cont poate publica locuri de muncă: unul singur activ fără abonament, cel mult 5 active în același timp cu Basic și fără limită cu Premium, inclusiv în perioada gratuită, dar cel mult 20 pe zi. Anunțurile apar după verificarea firmei. Când abonamentul încetează, se ascund cele care depășesc limita.",
          "Firma confirmă că locul de muncă există și că informațiile despre activitate, salariu, cazare și transport sunt reale și complete. Nu sunt permise:",
          [
            "solicitarea de bani de la candidați, sub orice formă;",
            "condițiile discriminatorii, interzise de lege;",
            "munca fără contract sau în condiții contrare legii din statul în care se lucrează;",
            "anunțurile fără legătură cu un loc de muncă.",
          ],
          "Candidații văd denumirea firmei, pot arăta că sunt interesați și îi pot scrie gratuit. Firma vede numele, telefonul și mesajul candidatului în condițiile contului sau abonamentului său; deschiderea unui contact se socotește drept contactul gratuit al lunii sau, cu Basic, în cele 10 incluse pe lună. Pentru candidații din afara Uniunii Europene se aplică regulile din secțiunea 7.",
          "Operatorul nu este angajator, nu este parte în contractul de muncă și nu garantează angajarea. Anunțurile raportate sau contrare acestor termeni pot fi retrase.",
        ],
      },
      {
        heading: "Reguli de folosire și suspendarea conturilor",
        text: [
          "Fiecare utilizator își păstrează parola în siguranță și răspunde pentru activitatea desfășurată prin contul său.",
          "Este interzis utilizatorilor:",
          [
            "să furnizeze date false sau să se prezinte drept altă persoană ori altă firmă;",
            "să extragă automat date de pe Platformă, prin programe sau alte mijloace tehnice;",
            "să încerce accesarea neautorizată a conturilor sau a sistemelor Platformei;",
            "să folosească mesajele pentru publicitate, amenințări, înșelătorii sau pentru a cere bani, date bancare ori acte de identitate;",
            "să folosească Platforma în scopuri ilegale sau discriminatorii.",
          ],
          "În secțiunea „Mesaje”, discuția cu un candidat poate fi începută numai de o firmă care îi vede contactul sau de candidat, pornind de la un loc de muncă publicat, iar discuția dintre două firme, numai după acceptarea cererii de colaborare. O firmă poate începe cel mult 30 de discuții noi cu candidați pe zi. Oricare parte poate bloca sau raporta discuția, iar Operatorul o poate închide dacă încalcă acești termeni.",
          "Operatorul poate elimina conținutul care încalcă acești termeni și poate suspenda sau închide contul în cauză. Utilizatorul poate contesta măsura la {email}.",
        ],
      },
      {
        heading: "Limitarea răspunderii",
        text: [
          "Informațiile din profiluri și anunțuri sunt furnizate de utilizatori. Operatorul nu garantează exactitatea lor, conduita candidaților sau solvabilitatea firmelor.",
          "În limitele permise de lege, Operatorul nu răspunde pentru prejudiciile directe sau indirecte rezultate din relațiile de muncă ori comerciale stabilite între utilizatori.",
          "Operatorul depune eforturi rezonabile pentru funcționarea Platformei, dar nu garantează că aceasta va fi disponibilă fără întreruperi.",
          "Nicio prevedere din acest document nu exclude răspunderea care, potrivit legii, nu poate fi exclusă sau limitată, inclusiv cea pentru intenție sau culpă gravă.",
        ],
      },
      {
        heading: "Proprietate intelectuală",
        text: [
          "Conținutul, designul, denumirea „Fidelis WorkForce” și baza de date a Platformei sunt protejate de legislația aplicabilă. Copierea, distribuirea sau reutilizarea lor fără acordul scris al Operatorului este interzisă.",
          "Utilizatorul păstrează drepturile asupra conținutului pe care îl încarcă și permite Operatorului să îl afișeze pe Platformă, în măsura necesară furnizării serviciilor.",
        ],
      },
      {
        heading: "Protecția datelor cu caracter personal",
        text: [
          "Datele cu caracter personal sunt prelucrate potrivit Regulamentului UE 2016/679, cunoscut ca GDPR. Informațiile complete se găsesc în {privacy}.",
        ],
      },
      {
        heading: "Modificarea termenilor",
        text: [
          "Operatorul poate actualiza acești termeni atunci când se schimbă serviciile sau legislația. Versiunea în vigoare este publicată pe această pagină, împreună cu data ultimei actualizări.",
          "Modificările de preț nu se aplică perioadelor deja plătite.",
        ],
      },
      {
        heading: "Legea aplicabilă și soluționarea litigiilor",
        text: [
          "Prezentul document este guvernat de legea română.",
          "Părțile vor încerca mai întâi soluționarea pe cale amiabilă a oricărei neînțelegeri. În lipsa unui acord, litigiul va fi soluționat de instanțele judecătorești competente de la sediul Operatorului din România.",
          "Persoanele fizice beneficiază în continuare de drepturile și de instanțele garantate prin normele imperative ale statului în care locuiesc.",
        ],
      },
      {
        heading: "Contact",
        text: [
          "Pentru întrebări, sesizări sau solicitări privind acești termeni, ne puteți scrie la {email} sau ne puteți contacta la numărul de telefon indicat la începutul documentului.",
        ],
      },
    ],
  },
};
