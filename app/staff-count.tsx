"use client";

import { useEffect, useState } from "react";
import { useTexts } from "./i18n";
import { supabase } from "./supabase";
import { cardClass } from "./ui";

// Public apare doar numărul persoanelor disponibile, fără detalii despre ele.
export function StaffCount() {
  const t = useTexts();
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    // Extracomunitarii nu intră în worker_counts, deci se adună separat.
    Promise.all([supabase.rpc("worker_counts"), supabase.rpc("non_eu_count")]).then(
      ([byCategory, nonEu]) => {
        if (byCategory.error || nonEu.error) return;
        const rows = byCategory.data as { total: number }[];
        setTotal(rows.reduce((sum, r) => sum + Number(r.total), 0) + Number(nonEu.data));
      }
    );
  }, []);

  return (
    <section className={`${cardClass} flex items-center justify-between gap-4`}>
      <h2 className="text-2xl font-bold">{t.registeredStaff}</h2>
      <p className="min-h-10 text-4xl font-bold text-violet-200">{total}</p>
    </section>
  );
}
