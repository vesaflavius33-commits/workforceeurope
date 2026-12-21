"use client";

import { useLanguage, useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { PLANS } from "../i18n/plans";
import { OfferCard, PlanCards } from "../plans";
import { FREE_CONTACTS, freeUntil, PLAN_KEYS, PLAN_PRICES, type Plan } from "../prices";
import { cardClass } from "../ui";

// Ce întoarce my_subscription() din supabase/preturi-lansare.sql.
export type Subscription = {
  status: string | null;
  plan: Plan | null;
  price: number | null; // cel de la înscriere
  trial_end: string | null;
  cancel_at: string | null;
  period_end: string | null;
  contacts_used: number; // luna aceasta, gratuit sau cu Basic
  contacts_max: number; // 0 cu Premium sau cât firma nu este aprobată
  founder_until: string | null; // prețul garantat al primelor firme
  offer: "ready" | "approval" | null; // cele 2 luni gratuite
};

export const isActive = (s: Subscription | null) => s?.status === "active" || s?.status === "trialing";
// Un abonament neîncheiat (și neplătit) se rezolvă din portal, nu cu unul nou.
export const isOpen = (s: Subscription | null) => !!s?.status && !["canceled", "incomplete_expired"].includes(s.status);
export const activePlan = (s: Subscription | null) => (s && isActive(s) ? s.plan : null);

export function SubscriptionSection({ subscription: s, error, openStripe }: {
  subscription: Subscription | null;
  error: Message | "";
  openStripe: (path: string, body: Record<string, unknown>) => Promise<void>;
}) {
  const t = useTexts();
  const language = useLanguage();
  const p = PLANS[language];
  const date = (d: string | Date) => new Date(d).toLocaleDateString(language, { day: "numeric", month: "long", year: "numeric" });

  const plan = activePlan(s);
  const open = isOpen(s);
  const trial = s?.status === "trialing";
  const price = s?.price ?? (plan ? PLAN_PRICES[plan] : 0);
  // Se trece doar de la Basic la Premium, nu și înapoi.
  const canSwitch = plan === "basic" && s?.status === "active" && !s.cancel_at;
  const box = "mt-5 rounded-xl border p-4 text-sm";

  return (
    <div id="abonament" className={`${cardClass} mb-6 scroll-mt-4`}>
      <h2 className="section-title no-toggle">{p.title}</h2>
      {error && <p role="alert" className="mt-4 text-rose-300">{t.messages[error]}</p>}
      {!s && !error && <p role="status" className="mt-5 text-slate-300">{t.loading}</p>}

      {s && open && (
        <div className={`${box} ${plan ? "border-emerald-300/30 bg-emerald-500/10" : "border-amber-200/40 bg-amber-200/10"}`}>
          <p className="text-base font-semibold">{plan ? `${p.current}: ${p.names[plan]}` : `⚠ ${t.subscriptionUnpaidShort}`}</p>
          {plan && !trial && !s.cancel_at && <p className="mt-1">{p.perMonth(price)}</p>}
          {plan === "basic" && (
            <p className="mt-1">{p.contactsUsed(s.contacts_used, s.contacts_max)}{s.period_end && !s.cancel_at ? ` ${p.renewsOn(date(s.period_end))}` : ""}</p>
          )}
          {plan && s.cancel_at && <p className="mt-1">{p.endsOn(date(s.cancel_at))}</p>}
          {plan && trial && !s.cancel_at && s.trial_end && <p className="mt-1">{p.freeUntil(date(s.trial_end), price)}</p>}
          <button type="button" onClick={() => openStripe("/api/portal", {})} className="btn btn-ghost mt-3 px-4 py-2.5">{t.manageSubscription}</button>
        </div>
      )}

      {s && !open && (
        <div className={`${box} border-white/15 bg-white/5`}>
          <p className="text-base font-semibold">{p.current}: {p.names.free}</p>
          <p className="mt-1">{s.contacts_max ? p.contactsUsed(s.contacts_used, s.contacts_max) : p.freeWaiting(FREE_CONTACTS)}</p>
        </div>
      )}
      {s?.founder_until && (
        <p className={`${box} border-[#d3bd88]/40 bg-[#d3bd88]/10 text-[#f6ebcd]`}>{p.founderUntil(date(s.founder_until))}</p>
      )}

      {s?.offer && (
        <div className="mt-5">
          <OfferCard step={s.offer === "ready" ? 2 : 1}>
            <p>{s.offer === "ready" ? p.offerReady(date(freeUntil()), PLAN_PRICES.premium) : p.offerWaiting}</p>
            {s.offer === "ready" && (
              <button type="button" onClick={() => openStripe("/api/checkout", { plan: "premium", trial: true })} className="btn btn-company my-5 w-full px-6 py-3.5 text-base sm:w-auto">
                {p.offerButton}
              </button>
            )}
            <p className="mt-2 text-xs text-slate-400">{p.offerLost}</p>
          </OfferCard>
        </div>
      )}

      {/* Cine are Basic vede doar Premium; un abonament neplătit se rezolvă întâi din portal. */}
      {s && (plan === "basic" || !open) && (
        <div className="mt-5">
          <PlanCards
            plans={PLAN_KEYS.filter((key) => key !== plan)}
            action={(wanted) =>
              canSwitch ? (
                <button type="button" onClick={() => openStripe("/api/portal", { plan: wanted })} className="btn btn-primary w-full px-4 py-2.5">
                  {p.switchTo(p.names[wanted])}
                </button>
              ) : open ? (
                <p className="text-sm text-slate-300">{trial ? p.trialSwitch : p.cancelSwitch}</p>
              ) : (
                <button type="button" onClick={() => openStripe("/api/checkout", { plan: wanted })} className={`btn w-full px-4 py-2.5 ${wanted === "premium" && s.offer !== "ready" ? "btn-primary" : "btn-ghost"}`}>
                  {p.choose}
                </button>
              )
            }
          />
        </div>
      )}
      <div className="mt-4 grid gap-1 text-sm text-slate-300">
        <p>{p.renewNote}{canSwitch ? ` ${p.switchNote}` : ""}</p>
        <p>{p.nonEuNote}</p>
      </div>
    </div>
  );
}
