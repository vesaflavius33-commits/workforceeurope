"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "./i18n";
import { PLANS } from "./i18n/plans";
import { HOME_OFFER_COPY } from "./home-offer-copy";
import { PLAN_KEYS, PLAN_PRICES, type Plan } from "./prices";
import { supabase } from "./supabase";

// Promoția se pornește și se oprește din Panoul admin.
// `initial`: ce știa serverul când a pregătit pagina.
function useLaunchOffer(initial = false) {
  const [open, setOpen] = useState(initial);
  useEffect(() => {
    supabase.rpc("launch_offer_open").then(({ data }) => {
      // Fără răspuns, rămâne ce știa serverul.
      if (typeof data === "boolean") setOpen(data);
    });
  }, []);
  return open;
}

export const gold = "bg-gradient-to-br from-[#f6ebcd] via-[#d9c28c] to-[#b3975d]";
export const goldText = `${gold} bg-clip-text text-transparent`;

// Oferta de pe pagina de pornire, afișată doar când promoția este activă.
export function HomeLaunchOffer({ initial }: { initial: boolean }) {
  const language = useLanguage();
  const p = PLANS[language];
  const copy = HOME_OFFER_COPY[language];
  const offerOpen = useLaunchOffer(initial);
  const [localPreview, setLocalPreview] = useState(false);
  useEffect(() => {
    const local = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    setLocalPreview(local && new URLSearchParams(window.location.search).get("preview-offer") === "1");
  }, []);
  if (!offerOpen && !localPreview) return null;

  return (
    <aside className="home-offer">
      <span className="home-offer-icon" aria-hidden>✦</span>
      <div className="home-offer-copy">
        <span className="home-offer-badge">{p.offerBadge}</span>
        <h2>{copy.title}</h2>
        <p className="home-offer-detail">{copy.detail}</p>
        <p className="home-offer-terms">{copy.terms(p.perMonth(PLAN_PRICES.premium))}</p>
      </div>
      <Link href="/aziende?nou" className="home-offer-link">{copy.action} <span aria-hidden>→</span></Link>
    </aside>
  );
}
// Cartela ofertei, în auriul butoanelor pentru firme. `step`: la ce pas a ajuns firma (0, 1 sau 2).
export function OfferCard({ step, children }: { step: number; children?: React.ReactNode }) {
  const p = PLANS[useLanguage()];
  return (
    <section className={`offer-card rounded-3xl p-px shadow-xl shadow-black/50 ${gold}`}>
      <div className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-[#0b1020] px-5 py-6 text-center sm:px-7">
        {/* O lumină caldă, din colțul de sus. */}
        <div aria-hidden className="pointer-events-none glow absolute -top-40 left-1/2 h-80 w-[34rem] max-w-full -translate-x-1/2 text-[#d3bd88]/30" />
        <div className="relative">
          <p className={`mx-auto w-fit rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#1c1508] ${gold}`}>{p.offerBadge}</p>
          <h3 className="mt-4 text-balance font-bold leading-none text-white">
            <span className={`block pb-1 text-5xl sm:text-6xl ${goldText}`}>{p.offerBig}</span>
            <span className="mt-1 block text-2xl sm:text-3xl">{p.offerFree}</span>
          </h3>
          <p className="mx-auto mt-3 max-w-md text-balance text-sm leading-relaxed text-slate-200 sm:text-base">{p.offerLine}</p>

          <dl className="mx-auto mt-5 grid max-w-md grid-cols-2 divide-x divide-white/15 rounded-2xl border border-white/10 bg-white/5 py-3">
            {[[p.offerFirst, 0], [p.offerThen, PLAN_PRICES.premium]].map(([label, eur]) => (
              <div key={label} className="px-2">
                <dt className="text-xs text-slate-300">{label}</dt>
                <dd className={`mt-0.5 text-2xl font-bold leading-tight ${eur === 0 ? goldText : "text-white"}`}>
                  {eur} €{eur !== 0 && <> <span className="inline-block whitespace-nowrap text-sm font-medium text-slate-300">{p.offerPerMonth}</span></>}
                </dd>
              </div>
            ))}
          </dl>

          <ol className="mx-auto mt-5 grid max-w-lg grid-cols-3 gap-2 max-[400px]:-mx-3 text-xs text-slate-200 sm:text-sm">
            {p.offerSteps.map((text, i) => (
              <li key={text} aria-current={i === step ? "step" : undefined} className="relative flex min-w-0 flex-col items-center gap-1.5">
                {i > 0 && <span aria-hidden className="absolute right-[calc(50%+1.25rem)] top-4 h-px w-[calc(100%-2rem)] bg-[#d3bd88]/40" />}
                <span className={`grid size-8 place-items-center rounded-full text-sm font-bold ${i <= step ? `text-[#1c1508] ${gold}` : "border border-[#d3bd88]/60 text-[#ecdfbd]"}`}>
                  {i < step ? "✓" : i + 1}
                </span>
                <span className={`max-w-full text-balance leading-snug ${i === step ? "font-semibold text-white" : ""}`}>{text}</span>
              </li>
            ))}
          </ol>
          <div className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-300">{children ?? p.offerNote}</div>
        </div>
      </div>
    </section>
  );
}

// Anunțul promoției, pentru cine nu are încă firmă înscrisă.
export function LaunchOffer({ short = false }: { short?: boolean }) {
  const p = PLANS[useLanguage()];
  if (!useLaunchOffer()) return null;
  if (short) {
    return (
      <Link
        href="/aziende?nou"
        className={`mx-auto mb-3 block w-fit rounded-full p-px shadow-lg shadow-black/50 transition hover:brightness-110 app:mb-2 app-low:mb-0 ${gold}`}
      >
        <span className="flex items-center gap-2 rounded-full bg-[#0b1020]/95 px-4 py-1.5 text-sm font-semibold leading-snug app:py-1 app-low:py-0.5 app-low:text-xs">
          <span aria-hidden className={goldText}>✦</span>
          <span className={goldText}>{p.offerShort}</span>
          <span aria-hidden className={goldText}>›</span>
        </span>
      </Link>
    );
  }
  return (
    <div className="mb-5">
      <OfferCard step={0} />
    </div>
  );
}

// Abonamentele, unul lângă altul; butonul îl dă pagina care le arată. Cu `free`, și contul gratuit.
export function PlanCards({ plans = PLAN_KEYS, action, free }: { plans?: readonly Plan[]; action: (plan: Plan) => React.ReactNode; free?: React.ReactNode }) {
  const p = PLANS[useLanguage()];
  return (
    <div className="plan-card-list grid grid-cols-1 gap-3">
      {[...(free ? (["free"] as const) : []), ...plans].map((plan) => (
        <section
          key={plan}
          className={`plan-card flex min-w-0 flex-col rounded-2xl border p-5 ${
            plan === "premium" ? "border-sky-300/40 bg-sky-950/40 shadow-lg shadow-sky-950/30" : "border-white/15 bg-white/5"
          }`}
        >
          <h3 className="text-lg font-semibold text-white">{p.names[plan]}</h3>
          <p className="mt-2 text-2xl font-bold text-sky-200">{plan === "free" ? "0 €" : p.perMonth(PLAN_PRICES[plan])}</p>
          <ul className="mb-5 mt-3 grid gap-1.5 text-sm text-slate-200">
            {p.features[plan].map((feature) => (
              <li key={feature} className="flex gap-2"><span aria-hidden className="text-emerald-300">✓</span>{feature}</li>
            ))}
          </ul>
          <div className="mt-auto">{plan === "free" ? free : action(plan)}</div>
        </section>
      ))}
    </div>
  );
}
