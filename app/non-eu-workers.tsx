"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NON_EU } from "./categories";
import { useTexts } from "./i18n";
import { supabase } from "./supabase";

export function NonEuWorkers() {
  const t = useTexts();
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    supabase.rpc("non_eu_count").then(({ data, error }) => {
      if (!error) setTotal(Number(data));
    });
  }, []);

  return (
    <Link
      href={`/aziende?categorie=${NON_EU}`}
      className="block rounded-2xl border border-sky-400/40 bg-sky-500/15 p-5 shadow-xl backdrop-blur transition hover:border-sky-300"
    >
      <h2 className="text-2xl font-bold">{t.nonEuWorkers}</h2>
      <p className="mt-1 text-sm text-slate-200">{t.nonEuIntro}</p>
      <p className="mt-3 min-h-5 text-sm font-semibold text-sky-200">
        {total !== null && (total ? t.workerCount(total) : t.beFirst)}
      </p>
    </Link>
  );
}
