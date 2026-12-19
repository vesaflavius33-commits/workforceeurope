"use client";

import { ViesCheck } from "../admin/vies-check";
import { industryName } from "../industries";
import { countryName } from "../vat";

// Doar pentru administrator, de aceea este doar în română. Datele vin numai dacă
// baza de date confirmă că este contul de administrator.
export type AdminData = {
  companies: {
    id: string; name: string; country: string; vat: string; address: string; postal_code: string;
    city: string; person: string; phone: string; email: string; fields: string[]; field: string; ads: string[];
  }[];
  reports: {
    id: string; title: string; details: string; city: string; industry: string;
    company: string; email: string; count: number;
  }[];
};

const card = "min-w-0 rounded-2xl border border-white/15 bg-white/5 p-4 text-sm";

export function PartnerAdmin({
  data,
  busy,
  onVerify,
  onReport,
}: {
  data: AdminData;
  busy: boolean;
  onVerify: (id: string) => void;
  onReport: (id: string, remove: boolean) => void;
}) {
  return (
    <div className="mt-5 grid gap-4">
      <h3 className="font-semibold">Firme de verificat ({data.companies.length})</h3>
      <p className="text-sm text-slate-300">
        Codul fiscal se caută singur în{" "}
        <a href="https://ec.europa.eu/taxation_customs/vies/" target="_blank" rel="noreferrer" className="text-sky-200 underline">
          registrul european VIES
        </a>.{" "}
        Compară numele și adresa, apoi hotărăști tu. Abia după ce o aprobi, anunțurile ei devin vizibile și poate activa cele 2 luni gratuite.
      </p>
      {data.companies.length === 0 && <p className="text-slate-300">Nicio firmă de verificat.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {data.companies.map((c, i) => (
          <div key={c.id} className={card}>
            <p className="break-words text-base font-semibold">{c.name}</p>
            <dl className="mt-2 grid gap-1">
              {[
                ["Partita IVA / CUI", c.vat],
                ["Țara", countryName(c.country, "ro")],
                ["Sediul", [c.address, c.postal_code, c.city].filter(Boolean).join(", ")],
                ["Persoana de contact", c.person],
                ["Telefon", c.phone],
                ["E-mail", c.email],
                ["Domenii", c.fields.map((id) => industryName(id, "ro")).join(", ") || c.field],
                ["Anunțuri", c.ads.join("; ")],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-x-4">
                  <dt className="text-slate-400">{label}</dt>
                  <dd className="min-w-0 break-words font-medium">{value || "—"}</dd>
                </div>
              ))}
            </dl>
            {/* Primele câteva singure, restul la cerere: registrul nu primește multe întrebări deodată. */}
            <ViesCheck id={c.id} name={c.name} country={c.country} vat={c.vat} auto={i < 5} />
            <button type="button" disabled={busy} onClick={() => onVerify(c.id)} className="btn btn-primary mt-4 w-full px-4 py-2.5">
              Am verificat-o, aprob firma
            </button>
          </div>
        ))}
      </div>

      <h3 className="mt-2 font-semibold">Anunțuri raportate ({data.reports.length})</h3>
      {data.reports.length === 0 && <p className="text-slate-300">Niciun anunț raportat.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {data.reports.map((r) => (
          <div key={r.id} className={card}>
            <p className="break-words text-base font-semibold">{r.title}</p>
            <p className="text-slate-300">{industryName(r.industry, "ro")} · {r.city}</p>
            {r.details && <p className="mt-1 whitespace-pre-line break-words">{r.details}</p>}
            <p className="mt-2 break-words text-slate-300">{r.company} · {r.email} · raportări: {r.count}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" disabled={busy} onClick={() => onReport(r.id, false)} className="btn btn-ghost px-3 py-2.5">E în regulă</button>
              <button type="button" disabled={busy} onClick={() => onReport(r.id, true)} className="btn btn-primary px-3 py-2.5">Scoate anunțul</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
