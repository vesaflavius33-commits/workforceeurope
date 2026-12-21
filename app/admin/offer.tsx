"use client";

import { useState } from "react";
import { FOUNDERS, PLAN_PRICES, type Plan } from "../prices";
import { cardClass } from "../ui";

// Ce întoarce admin_plans(): abonamente plătite din fiecare fel, câte sunt în lunile gratuite
// și dacă promoția este pornită.
export type Plans = Record<Plan, number> & { trial: number; income: number; founders: number; offer: boolean };

export function Offer({ open, trial, founders, busy, onSet }: { open: boolean; trial: number; founders: number; busy: boolean; onSet: (open: boolean) => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title no-toggle">Oferta de lansare</h2>
        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${open ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200" : "border-white/20 bg-white/5 text-slate-300"}`}>
          {open ? "Pornită" : "Oprită"}
        </span>
      </div>
      <p className="mt-3 text-sm text-slate-300">
        2 luni Premium gratuite pentru firme noi, după ce le aprobi. Fără card. Dacă firma adaugă un card, continuă cu {PLAN_PRICES.premium} € pe lună; dacă nu, se oprește singur. Acum în lunile gratuite: {trial}.
      </p>
      <p className="mt-2 text-sm text-slate-300">Primele {FOUNDERS} de firme aprobate au prețul garantat 12 luni. Locuri ocupate: {founders} din {FOUNDERS}.</p>
      {asking ? (
        <div className="mt-4 rounded-xl border border-amber-200/40 bg-amber-200/10 p-4 text-sm text-amber-50">
          <p>{open ? "Oprești oferta? Firmele înscrise până acum o păstrează; cele noi nu o mai primesc." : "Pornești oferta? O primesc firmele care nu au avut abonament."}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" disabled={busy} onClick={async () => { await onSet(!open); setAsking(false); }} className="btn btn-primary px-3 py-2.5">{open ? "Oprește" : "Pornește"}</button>
            <button type="button" disabled={busy} onClick={() => setAsking(false)} className="btn btn-ghost px-3 py-2.5">Renunță</button>
          </div>
        </div>
      ) : (
        <button type="button" disabled={busy} onClick={() => setAsking(true)} className="btn btn-ghost mt-4 px-5 py-2.5">{open ? "Oprește oferta" : "Pornește oferta"}</button>
      )}
    </section>
  );
}
