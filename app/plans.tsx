"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "./i18n";
import { PLANS } from "./i18n/plans";
import { PLAN_KEYS, PLAN_PRICES, type Plan } from "./prices";
import { supabase } from "./supabase";

// Promoția se pornește și se oprește din Panoul admin.
function useLaunchOffer() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    supabase.rpc("launch_offer_open").then(({ data }) => setOpen(data === true));
  }, []);
  return open;
}

// Anunțul promoției, pentru cine nu are încă firmă înscrisă.
export function LaunchOffer({ short = false }: { short?: boolean }) {
  const p = PLANS[useLanguage()];
  if (!useLaunchOffer()) return null;
  if (short) {
    return (
      <Link href="/aziende?nou" className="mx-auto mb-3 block w-fit rounded-full border border-emerald-300/40 bg-emerald-500/15 px-4 py-1.5 text-center text-sm font-semibold text-emerald-100 app:mb-2 app:py-1 app-low:mb-0 app-low:py-0.5 app-low:text-xs">
        {p.offerShort}
      </Link>
    );
  }
  return (
    <div className="mb-5 rounded-2xl border border-emerald-300/40 bg-emerald-500/10 p-4 text-center">
      <p className="text-lg font-bold text-emerald-100">{p.offerTitle}</p>
      <p className="mx-auto mt-1 max-w-2xl text-sm text-slate-200">{p.offerText(PLAN_PRICES.premium)}</p>
    </div>
  );
}

// Cele două abonamente, unul lângă altul; butonul îl dă pagina care le arată.
export function PlanCards({ current, action }: { current?: Plan | null; action: (plan: Plan) => React.ReactNode }) {
  const p = PLANS[useLanguage()];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {PLAN_KEYS.map((plan) => (
        <section
          key={plan}
          className={`flex min-w-0 flex-col rounded-2xl border p-5 ${
            plan === "premium" ? "border-sky-300/40 bg-sky-950/40 shadow-lg shadow-sky-950/30" : "border-white/15 bg-white/5"
          }`}
        >
          <h3 className="text-lg font-semibold text-white">{p.names[plan]}</h3>
          <p className="mt-2 text-2xl font-bold text-sky-200">{p.perMonth(PLAN_PRICES[plan])}</p>
          <ul className="mb-5 mt-3 grid gap-1.5 text-sm text-slate-200">
            {p.features[plan].map((feature) => (
              <li key={feature} className="flex gap-2"><span aria-hidden className="text-emerald-300">✓</span>{feature}</li>
            ))}
          </ul>
          <div className="mt-auto">
            {current === plan ? (
              <p className="rounded-full border border-emerald-300/40 bg-emerald-500/15 px-4 py-2.5 text-center text-sm font-semibold text-emerald-100">✓ {p.current}</p>
            ) : (
              action(plan)
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
