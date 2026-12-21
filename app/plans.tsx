"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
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

function subscribeOfferPreview() {
  return () => {};
}
function isLocalOfferPreview() {
  const local = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
  return local && new URLSearchParams(window.location.search).get("preview-offer") === "1";
}

// Oferta de pe pagina de pornire, afișată doar când promoția este activă.
export function HomeLaunchOffer({ initial }: { initial: boolean }) {
  const language = useLanguage();
  const p = PLANS[language];
  const copy = HOME_OFFER_COPY[language];
  const offerOpen = useLaunchOffer(initial);
  const localPreview = useSyncExternalStore(subscribeOfferPreview, isLocalOfferPreview, () => false);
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

// Cartela ofertei de lansare. `step`: la ce pas a ajuns firma (0, 1 sau 2).
export function OfferCard({ step, children }: { step: number; children?: React.ReactNode }) {
  const p = PLANS[useLanguage()];
  return (
    <section className="offer-card rounded-2xl">
      <div className="relative overflow-hidden rounded-2xl border border-[#d9a632]/75 bg-gradient-to-br from-[#fff4d6] to-[#ffe19c] px-5 py-7 text-center text-ink shadow-sm shadow-ink/10 sm:px-8">
        <div className="relative">
          <p className="mx-auto w-fit rounded-full bg-ink px-3.5 py-1 text-xs font-semibold text-sun">{p.offerBadge}</p>
          <h3 className="mt-4 text-balance font-bold leading-none">
            <span className="block pb-1 text-5xl tabular-nums sm:text-6xl">{p.offerBig}</span>
            <span className="mt-1 block text-xl sm:text-2xl">{p.offerFree}</span>
          </h3>
          <p className="mx-auto mt-3 max-w-md text-balance text-sm leading-relaxed text-ink-soft sm:text-base">{p.offerLine}</p>

          <dl className="mx-auto mt-5 grid max-w-md grid-cols-2 divide-x divide-sand rounded-xl border border-sand bg-white py-3.5 shadow-xs">
            {[[p.offerFirst, 0], [p.offerThen, PLAN_PRICES.premium]].map(([label, eur]) => (
              <div key={label} className="px-3">
                <dt className="text-xs font-medium text-ink-soft">{label}</dt>
                <dd className="mt-0.5 text-2xl font-bold leading-tight tabular-nums text-ink">
                  {eur} €{eur !== 0 && <> <span className="inline-block whitespace-nowrap text-sm font-medium text-ink-soft">{p.offerPerMonth}</span></>}
                </dd>
              </div>
            ))}
          </dl>

          <ol className="mx-auto mt-6 grid max-w-lg grid-cols-3 gap-2 max-[400px]:-mx-2 text-xs sm:text-sm">
            {p.offerSteps.map((text, i) => (
              <li key={text} aria-current={i === step ? "step" : undefined} className="relative flex min-w-0 flex-col items-center gap-1.5">
                {i > 0 && <span aria-hidden className="absolute right-[calc(50%+1.25rem)] top-4 h-px w-[calc(100%-2rem)] bg-ink/25" />}
                <span className={`grid size-8 place-items-center rounded-full text-sm font-bold tabular-nums ${i <= step ? "bg-ink text-white" : "border border-ink/35 bg-white text-ink"}`}>
                  {i < step ? "✓" : i + 1}
                </span>
                <span className={`max-w-full text-balance leading-snug ${i === step ? "font-semibold text-ink" : "text-ink-soft"}`}>{text}</span>
              </li>
            ))}
          </ol>
          <div className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ink-soft">{children ?? p.offerNote}</div>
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
        className="mx-auto mb-3 block w-fit rounded-full transition hover:brightness-95 app:mb-2 app-low:mb-0"
      >
        <span className="flex items-center gap-2 rounded-full border border-[#d9a632]/75 bg-[#ffefc2] px-4 py-1.5 text-sm font-semibold leading-snug text-ink shadow-xs app:py-1 app-low:py-0.5 app-low:text-xs">
          <span aria-hidden className="text-[#c58e00]">✦</span>
          <span>{p.offerShort}</span>
          <span aria-hidden>›</span>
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
    <div className="plan-card-list grid grid-cols-1 gap-4">
      {[...(free ? (["free"] as const) : []), ...plans].map((plan) => (
        <section
          key={plan}
          className={`plan-card flex min-w-0 flex-col rounded-2xl border p-6 transition ${
            plan === "premium"
              ? "border-ink bg-ink text-white shadow-lg shadow-ink/20"
              : "border-[#96c2b6] bg-gradient-to-br from-[#eef7f4] to-[#d9ece6] text-ink shadow-sm shadow-ink/10 hover:border-petrol"
          }`}
        >
          <h3 className="text-lg font-bold">{p.names[plan]}</h3>
          <p className={`mt-1.5 text-3xl font-bold tabular-nums ${plan === "premium" ? "text-sun" : "text-ink"}`}>{plan === "free" ? "0 €" : p.perMonth(PLAN_PRICES[plan])}</p>
          <ul className={`mb-6 mt-4 grid gap-2 text-sm ${plan === "premium" ? "text-white/90" : "text-ink-soft"}`}>
            {p.features[plan].map((feature) => (
              <li key={feature} className="flex gap-2.5 leading-snug">
                <span aria-hidden className={`font-bold ${plan === "premium" ? "text-sun" : "text-petrol"}`}>✓</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto">{plan === "free" ? free : action(plan)}</div>
        </section>
      ))}
    </div>
  );
}
