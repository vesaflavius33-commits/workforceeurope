"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CATEGORIES, categoryLabel } from "./categories";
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
    return <p className="text-rose-300">Lista nu s-a putut încărca. Reîncarcă pagina.</p>;
  }
  if (!companies) return <p className="text-slate-300">Se încarcă...</p>;

  const shown = companies
    .filter((c) => !category || c.hiring_categories.includes(category))
    .slice(0, limit);

  return (
    <>
      {!limit && (
        <select
          aria-label="Filtrează după oamenii căutați"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`${inputClass} mb-6`}
        >
          <option value="" className="text-black">Toate categoriile</option>
          {CATEGORIES.map((c) => (
            <option key={c.key} value={c.key} className="text-black">{c.label}</option>
          ))}
        </select>
      )}
      {shown.length === 0 ? (
        <p className={`${cardClass} text-slate-300`}>
          {category
            ? "Nicio firmă nu caută acum în această categorie."
            : "Încă nu apare nicio firmă. "}
          {!category && (
            <Link href="/aziende" className="text-violet-300 underline">
              Adaugă firma ta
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
                  <p className="text-slate-300">Caută:</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {c.hiring_categories.map((k) => (
                      <span key={k} className="rounded-full bg-violet-500/20 px-3 py-1 text-violet-200">
                        {categoryLabel(k)}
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
