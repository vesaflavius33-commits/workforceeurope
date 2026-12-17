"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CATEGORIES } from "./categories";
import { useTexts } from "./i18n";
import { supabase } from "./supabase";
import { cardClass } from "./ui";

export function WorkerCategories() {
  const t = useTexts();
  const [counts, setCounts] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    supabase.rpc("worker_counts").then(({ data, error }) => {
      if (error) return; // categoriile rămân vizibile, fără numere
      const rows = data as { category: string; total: number }[];
      setCounts(Object.fromEntries(rows.map((r) => [r.category, r.total])));
    });
  }, []);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {CATEGORIES.map((key) => (
        <Link
          key={key}
          href={`/aziende?categorie=${key}`}
          className={`${cardClass} transition hover:border-violet-400/50`}
        >
          <p className="font-semibold">{t.categories[key].label}</p>
          <p className="mt-1 text-sm text-slate-300">{t.categories[key].examples}</p>
          <p className="mt-3 min-h-5 text-sm font-semibold text-violet-200">
            {counts && t.workerCount(counts[key] ?? 0)}
          </p>
        </Link>
      ))}
    </div>
  );
}
