import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Politica de confidențialitate | WorkForceEurope",
};

export default function Privacy() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-200">
      <div className="mx-auto max-w-2xl space-y-4">
        <Link href="/" className="text-violet-300 underline">← Înapoi</Link>
        <h1 className="text-3xl font-bold text-white">Politica de confidențialitate</h1>
        <p>Operator de date: WorkForceEurope, contact: <a href="mailto:vesaflavius33@gmail.com" className="text-violet-300 underline">vesaflavius33@gmail.com</a>.</p>
        <h2 className="text-xl font-semibold text-white">Ce date colectăm</h2>
        <p>De la muncitori: nume, telefon, oraș, categorie, meserie și ani de experiență, introduse de tine în formular, plus data și ora la care ți-ai dat consimțământul. Opțional, atestatele și certificatele pe care le încarci.</p>
        <p>De la firme: adresa de e-mail și parola contului, plus lista contactelor deblocate și starea abonamentului. La crearea contului cerem și profilul firmei: nume, oraș, domeniu și oamenii căutați. Datele cardului sunt introduse direct la Stripe; noi nu le vedem și nu le stocăm.</p>
        <h2 className="text-xl font-semibold text-white">De ce le folosim</h2>
        <p>Datele muncitorilor: pentru a te pune în legătură cu firme care caută angajați. Pe pagina principală apare public doar numărul muncitorilor din fiecare categorie. Firmele cu cont văd doar categoria, meseria, orașul și experiența ta. Văd și ce atestate declari. Numele, telefonul și fișierele atestatelor devin vizibile doar firmelor care plătesc pentru deblocarea contactului tău sau care au un abonament activ.</p>
        <p>Datele firmelor: pentru autentificare, plată și acces la contactele deblocate. Orașul, domeniul și oamenii căutați apar în lista publică de pe site; numele firmei și e-mailul nu se afișează.</p>
        <h2 className="text-xl font-semibold text-white">Temei legal</h2>
        <p>Pentru muncitori: consimțământul tău, dat prin bifarea căsuței din formular. Îl poți retrage oricând.</p>
        <p>Pentru firme: executarea contractului, adică furnizarea serviciului cerut.</p>
        <h2 className="text-xl font-semibold text-white">Cât păstrăm datele</h2>
        <p>Datele muncitorilor: cât timp ești interesat de un loc de muncă sau până când ceri ștergerea.</p>
        <p>Datele firmelor: cât timp contul este activ sau până când ceri ștergerea.</p>
        <h2 className="text-xl font-semibold text-white">Drepturile tale</h2>
        <p>Poți cere accesul, corectarea sau ștergerea datelor, scriind la adresa de contact de mai sus. Ai dreptul să depui o plângere la ANSPDCP (dataprotection.ro).</p>
        <h2 className="text-xl font-semibold text-white">Cine ne ajută</h2>
        <p>Folosim Supabase pentru stocarea datelor, Vercel pentru găzduire și Stripe pentru plățile firmelor.</p>
        <p>Vezi și <Link href="/termini" className="text-violet-300 underline">Termeni și condiții</Link>.</p>
      </div>
    </main>
  );
}
