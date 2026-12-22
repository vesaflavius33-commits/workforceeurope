# Fidelis WorkForce

Aplicația este construită cu Next.js 16, React 19, TypeScript și Tailwind CSS 4. Folosește Supabase pentru autentificare, date, RPC-uri și storage; Stripe pentru abonamente; Nodemailer pentru e-mailuri; și Web Push pentru notificări.

## Structura principală

- `app/` — pagini, componente, API-uri și configurare Next.js.
- `app/[lang]/` — variantele publice în română, engleză, italiană și germană.
- `app/api/` — endpointuri server pentru plăți, e-mailuri, mesaje, abonamente și notificări.
- `app/aziende/` — contul și interfața pentru firme.
- `app/muncitor/` — contul, profilul și fluxurile pentru muncitori.
- `app/admin/` — panoul de administrare.
- `app/i18n/` — traduceri și selecția limbii.
- `supabase/` — scripturi SQL pentru scheme, reguli și funcții RPC.
- `public/` — manifest PWA, service worker și imagini.

## Cerințe

- Node.js 20 sau mai nou.
- Un proiect Supabase.
- Un proiect Stripe pentru testarea abonamentelor.
- Un cont SMTP pentru formularul de contact și notificările prin e-mail.

## Configurare locală

1. Copiază `.env.example` în `.env.local`.
2. Completează valorile Supabase, Stripe și SMTP.
3. Instalează dependențele și pornește aplicația:

```bash
npm install
npm run check:env
npm run dev
```

Aplicația rulează la `http://localhost:3000`.

`NEXT_PUBLIC_*` sunt disponibile în browser și nu trebuie să conțină secrete. Cheile `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_*` și `SMTP_PASSWORD` trebuie păstrate exclusiv pe server.

## Comenzi

```bash
npm run lint
npm run test
npm run build
npm run check:env
```

## Supabase

Aplicarea fișierelor din `supabase/` se face în ordinea impusă de proiectul curent. Nu rula scripturile într-un proiect de producție înainte de audit și backup.
Pentru câmpul de site și iconurile firmelor, aplică `supabase/site-companii-logo.sql` după schema de bază și înainte de publicarea codului aferent.
Pentru profilurile publice ale angajaților și firmelor, aplică `supabase/profiluri-publice.sql` după migrațiile de conturi/profiluri, certificate, data nașterii, conturi blocate, parteneriate, locuri de muncă și `supabase/site-companii-logo.sql`, înainte de publicarea codului aferent. Profilurile sunt vizibile doar utilizatorilor autentificați și rămân ascunse până când titularul le activează.

Funcționalitățile autentificate depind de utilizatorii Supabase, de metadatele contului și de funcțiile SQL/RLS incluse în acest director.

## Stripe

Configură webhook-ul Stripe către:

```text
/api/webhook
```

Folosește `STRIPE_WEBHOOK_SECRET` pentru semnătura evenimentelor.

## PWA

După publicarea pe HTTPS, utilizatorii Android și iPhone/iPad pot instala site-ul ca aplicație. PWA folosește același backend și aceleași sesiuni ca versiunea web; nu generează pachete native pentru Apple App Store sau Google Play.
