"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CATEGORIES } from "./categories";
import { useTexts } from "./i18n";
import { supabase } from "./supabase";

// Un singur buton cu numărul total; la deschidere apar categoriile.
export function WorkerCategories() {
  const t = useTexts();
  const [counts, setCounts] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    supabase.rpc("worker_counts").then(({ data, error }) => {
      if (error) return; // categoriile rămân vizibile, fără numere
      const rows = data as { category: string; total: number }[];
      setCounts(Object.fromEntries(rows.map((r) => [r.category, Number(r.total)])));
    });
  }, []);

  const total = counts && Object.values(counts).reduce((sum, n) => sum + n, 0);

  return (
    <details className="group rounded-2xl border border-white/10 bg-slate-950/50 shadow-xl backdrop-blur">
      <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl p-5 transition hover:bg-white/5 [&::-webkit-details-marker]:hidden">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-500 shadow-lg">
          <svg aria-hidden viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 17h18M5 17v-2a7 7 0 0 1 14 0v2M10 8.5V6h4v2.5M10 8.5V13M14 8.5V13M4 20h16" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xl font-bold sm:text-2xl">{t.workersByCategory}</span>
          <span className="block min-h-5 text-sm font-semibold text-violet-200">
            {total !== null && (total ? t.workerCount(total) : t.beFirst)}
          </span>
        </span>
        <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0 transition group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <ul className="divide-y divide-white/10 border-t border-white/10">
        {CATEGORIES.map((key) => (
          <li key={key}>
            <Link
              href={`/aziende?categorie=${key}`}
              className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/5"
            >
              <span className="min-w-0">
                <span className="block font-semibold">{t.categories[key].label}</span>
                <span className="block text-sm text-slate-300">{t.categories[key].examples}</span>
              </span>
              <span className="max-w-[40%] shrink-0 text-right text-sm font-semibold text-violet-200">
                {counts && (counts[key] ? t.workerCount(counts[key]) : t.beFirst)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="border-t border-white/10 px-5 py-3 text-sm text-slate-300">{t.fullListInAccount}</p>
    </details>
  );
}
