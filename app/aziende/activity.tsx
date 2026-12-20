"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage, useTexts } from "../i18n";
import { TEAM, type TeamTexts } from "../i18n/team";
import { supabase } from "../supabase";
import { cardClass } from "../ui";

// Ce întoarce my_activity() din supabase/echipa-activitate.sql.
type Row = { id: number; name: string; action: keyof TeamTexts["activity"]["actions"]; subject: string | null; at: string };

// „Activitate”: contul principal vede cine din firmă ce a făcut. Se scrie în baza de date, nu de aici.
export function Activity() {
  const t = useTexts();
  const language = useLanguage();
  const a = TEAM[language].activity;
  const [rows, setRows] = useState<Row[] | null>(null);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async (offset: number) => {
    const { data } = await supabase.rpc("my_activity", { p_offset: offset });
    setFailed(!data);
    if (!data) return;
    setTotal(data.total);
    setRows((old) => (offset && old ? [...old, ...data.rows] : data.rows));
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- istoricul se cere la deschidere
    load(0);
  }, [load]);

  return (
    <div className={`${cardClass} mb-6`}>
      <h2 className="section-title no-toggle">{a.title}</h2>
      <p className="mt-3 text-sm text-slate-300">{a.intro}</p>
      {!rows && !failed && <p role="status" className="mt-4 text-sm text-slate-300">{t.loading}</p>}
      {rows?.length === 0 && <p className="mt-4 text-sm text-slate-300">{a.empty}</p>}
      <ul className="mt-3 divide-y divide-white/10 text-sm">
        {rows?.map((r) => (
          <li key={r.id} className="py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="min-w-0 break-words font-semibold">{r.name}</span>
              <span className="text-xs text-slate-400">
                {new Date(r.at).toLocaleString(language, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            <p className="mt-0.5 break-words text-slate-300">
              {a.actions[r.action]}
              {r.subject && <>: <span className="text-slate-100">{r.subject}</span></>}
            </p>
          </li>
        ))}
      </ul>
      {failed && <p role="alert" className="mt-3 text-sm text-rose-300">{TEAM[language].errors.failed}</p>}
      {(failed || (rows && rows.length < total)) && (
        <button type="button" onClick={() => load(rows?.length ?? 0)} className="btn btn-ghost mt-3 w-full px-4 py-2.5">
          {failed ? a.retry : a.more}
        </button>
      )}
    </div>
  );
}
