import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Termeni și condiții | WorkForceEurope",
};

export default function Termini() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-200">
      <div className="mx-auto max-w-2xl space-y-4">
        <Link href="/" className="text-violet-300 underline">← Înapoi</Link>
        <h1 className="text-3xl font-bold text-white">Termeni și condiții</h1>
        <p>WorkForceEurope pune în legătură muncitori și firme. Nu suntem angajator și nu garantăm angajarea.</p>
        <h2 className="text-xl font-semibold text-white">Pentru muncitori</h2>
        <p>Înregistrarea este gratuită. Te angajezi să introduci date reale și actuale.</p>
        <h2 className="text-xl font-semibold text-white">Pentru firme</h2>
        <p>Deblocarea contactului unui candidat costă 50 RON, plată unică, prin Stripe. Contactul poate fi folosit doar pentru oferte de muncă, nu pentru publicitate sau revânzare.</p>
        <h2 className="text-xl font-semibold text-white">Rambursări</h2>
        <p>Plata pentru un contact deblocat nu se rambursează, cu excepția cazului în care datele sunt evident false. Scrie-ne la <a href="mailto:vesaflavius33@gmail.com" className="text-violet-300 underline">vesaflavius33@gmail.com</a>.</p>
        <h2 className="text-xl font-semibold text-white">Datele personale</h2>
        <p>Modul în care folosim datele este descris în <Link href="/privacy" className="text-violet-300 underline">Politica de confidențialitate</Link>.</p>
      </div>
    </main>
  );
}
