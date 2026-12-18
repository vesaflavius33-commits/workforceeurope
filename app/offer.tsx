"use client";

import { useTexts } from "./i18n";
import { CONTACT_PRICE_RON, SUBSCRIPTION_PRICE_RON } from "./prices";

// Prezentarea de pe prima pagină: ce oferim celor care caută de lucru și firmelor.
export function Offer() {
  const t = useTexts();
  const columns = [
    {
      title: t.offerWorkersTitle,
      points: t.offerWorkersPoints,
      badge: t.offerWorkersBadge,
      accent: "from-violet-600 to-indigo-500",
      tint: "border-violet-400/30",
      badgeText: "text-violet-200",
      check: "text-violet-300",
      // omul
      icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
    },
    {
      title: t.offerCompaniesTitle,
      points: t.offerCompaniesPoints(CONTACT_PRICE_RON, SUBSCRIPTION_PRICE_RON),
      badge: t.offerCompaniesBadge,
      accent: "from-sky-600 to-teal-600",
      tint: "border-sky-400/30",
      badgeText: "text-sky-200",
      check: "text-sky-300",
      // clădirea firmei
      icon: "M4 21V5l8-3v19M12 21h8V9l-8-3M8 8h0M8 12h0M8 16h0M16 12h0M16 16h0",
    },
  ];

  // Două casete închise, ca lista de categorii: pe telefon pagina rămâne scurtă.
  return (
    <section className="mb-10">
      {/* Fără titlu: doar fraza despre site, mare și la vedere, cu o linie colorată deasupra. */}
      <div className="mb-6 text-center">
        <span aria-hidden className="mx-auto mb-4 block h-1 w-16 rounded-full bg-gradient-to-r from-violet-400 to-sky-400" />
        <p className="mx-auto max-w-2xl text-xl font-semibold leading-snug text-white sm:text-2xl">
          {t.offerIntro}
        </p>
      </div>
      <div className="grid items-start gap-3 md:grid-cols-2">
        {columns.map((c) => (
          <details
            key={c.title}
            className={`group rounded-2xl border bg-slate-950/50 shadow-xl backdrop-blur ${c.tint}`}
          >
            <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl p-4 transition hover:bg-white/5 [&::-webkit-details-marker]:hidden">
              <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg ${c.accent}`}>
                <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={c.icon} />
                </svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold leading-snug">{c.title}</span>
                <span className={`block text-sm font-semibold ${c.badgeText}`}>{c.badge}</span>
              </span>
              <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0 transition group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <ul className="grid gap-2.5 border-t border-white/10 px-4 py-4 text-sm">
              {c.points.map((point) => (
                <li key={point} className="flex gap-3 text-slate-100">
                  <svg aria-hidden viewBox="0 0 24 24" className={`mt-0.5 size-4 shrink-0 ${c.check}`}>
                    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {point}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
