"use client";

import { useEffect, useState } from "react";
import { useTexts } from "./i18n";
import { supabase } from "./supabase";
import { cardClass } from "./ui";

// Public apare doar numărul firmelor, fără detalii despre ele.
export function CompanyCount() {
  const t = useTexts();
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    supabase.rpc("company_count").then(({ data, error }) => {
      if (!error) setTotal(Number(data));
    });
  }, []);

  return (
    <section className={`${cardClass} flex items-center justify-between gap-4`}>
      <h2 className="text-2xl font-bold">{t.companies}</h2>
      <p className="min-h-10 text-4xl font-bold text-violet-200">{total}</p>
    </section>
  );
}
