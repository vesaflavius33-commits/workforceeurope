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
      tint: "border-violet-400/30 bg-violet-500/10",
      check: "text-violet-300",
    },
    {
      title: t.offerCompaniesTitle,
      points: t.offerCompaniesPoints(CONTACT_PRICE_RON, SUBSCRIPTION_PRICE_RON),
      badge: t.offerCompaniesBadge,
      accent: "from-sky-600 to-teal-600",
      tint: "border-sky-400/30 bg-sky-500/10",
      check: "text-sky-300",
    },
  ];

  return (
    <section className="mb-10">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold">{t.offerTitle}</h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-300">{t.offerIntro}</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {columns.map((c) => (
          <div
            key={c.title}
            className={`rounded-2xl border p-6 shadow-xl backdrop-blur ${c.tint}`}
          >
            <span
              className={`inline-block rounded-full bg-gradient-to-r px-3 py-1 text-xs font-semibold text-white ${c.accent}`}
            >
              {c.badge}
            </span>
            <h3 className="mt-3 text-2xl font-bold">{c.title}</h3>
            <ul className="mt-4 grid gap-3">
              {c.points.map((point) => (
                <li key={point} className="flex gap-3 text-slate-100">
                  <svg aria-hidden viewBox="0 0 24 24" className={`mt-0.5 size-5 shrink-0 ${c.check}`}>
                    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
