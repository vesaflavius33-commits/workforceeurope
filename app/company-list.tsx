"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CATEGORIES } from "./categories";
import { categoryLabel, useTexts } from "./i18n";
import { supabase } from "./supabase";
import { cardClass, inputClass } from "./ui";

// Numele firmei nu este public, ca muncitorii să nu o contacteze direct.
type Company = {
  city: string;
  field: string;
  hiring_categories: string[];
  hiring_details: string;
};

export function CompanyList({ limit }: { limit?: number }) {
  const t = useTexts();
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [category, setCategory] = useState("");

  useEffect(() => {
    supabase.rpc("list_companies").then(({ data, error }) => {
      if (error) setFailed(true);
      else setCompanies(data as Company[]);
    });
  }, []);

  if (failed) {
    return <p className="text-rose-300">{t.listFailed}</p>;
  }
  if (!companies) return <p className="text-slate-300">{t.loading}</p>;

  const shown = companies
    .filter((c) => !category || c.hiring_categories.includes(category))
    .slice(0, limit);

  return (
    <>
      {!limit && (
        <select
          aria-label={t.filterByHiring}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`${inputClass} mb-6`}
        >
          <option value="" className="text-black">{t.allCategories}</option>
          {CATEGORIES.map((key) => (
            <option key={key} value={key} className="text-black">{t.categories[key].label}</option>
          ))}
        </select>
      )}
      {shown.length === 0 ? (
        <p className={`${cardClass} text-slate-300`}>
          {category ? t.noCompanyInCategory : t.noCompanies}{" "}
          {!category && (
            <Link href="/aziende" className="text-violet-300 underline">
              {t.addCompany}
            </Link>
          )}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {shown.map((c, i) => (
            <div key={i} className={cardClass}>
              <p className="break-words text-lg font-semibold">{c.field}</p>
              <p className="break-words text-sm text-slate-300">{c.city}</p>
              {(c.hiring_categories.length > 0 || c.hiring_details) && (
                <div className="mt-3 text-sm">
                  <p className="text-slate-300">{t.lookingFor}</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {c.hiring_categories.map((k) => (
                      <span key={k} className="rounded-full bg-violet-500/20 px-3 py-1 text-violet-200">
                        {categoryLabel(t, k)}
                      </span>
                    ))}
                  </div>
                  {c.hiring_details && <p className="mt-2 break-words">{c.hiring_details}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
