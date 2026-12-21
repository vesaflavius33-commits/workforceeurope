"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage, useTexts } from "../i18n";
import { TEAM, type TeamTexts } from "../i18n/team";
import { supabase } from "../supabase";
import { cardClass } from "../ui";

// Ce întoarce my_member_activity() din supabase/activitate-pe-membru.sql.
type Row = { id: number; name: string; action: keyof TeamTexts["activity"]["actions"]; subject: string | null; at: string };
// „owner”: contul principal; „others”: cei care nu mai sunt în echipă; altfel, colegul cu acest id.
type Who = string;

// Se scrie în baza de date, nu de aici; o vede doar contul principal.
function useActivity(who: Who) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async (offset: number) => {
    const { data } = await supabase.rpc("my_member_activity", {
      p_member: who === "owner" || who === "others" ? null : who,
      p_others: who === "others",
      p_offset: offset,
    });
    setFailed(!data);
    if (!data) return;
    setTotal(data.total);
    setRows((old) => (offset && old ? [...old, ...data.rows] : data.rows));
  }, [who]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- istoricul se cere la deschidere
    load(0);
  }, [load]);

  return { rows, total, failed, load };
}

function ActivityList({ rows, total, failed, load, named = false }: ReturnType<typeof useActivity> & { named?: boolean }) {
  const t = useTexts();
  const language = useLanguage();
  const a = TEAM[language].activity;
  return (
    <>
      {!rows && !failed && <p role="status" className="mt-3 text-sm text-slate-300">{t.loading}</p>}
      {rows?.length === 0 && <p className="mt-3 text-sm text-slate-300">{a.empty}</p>}
      <ul className="divide-y divide-white/10 text-sm">
        {rows?.map((r) => (
          <li key={r.id} className="py-3">
            {named && <p className="break-words font-semibold">{r.name}</p>}
            <p className="break-words text-slate-300">
              {a.actions[r.action]}
              {r.subject && <>: <span className="text-slate-100">{r.subject}</span></>}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              {new Date(r.at).toLocaleString(language, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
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
    </>
  );
}

function OpenActivity({ who }: { who: Who }) {
  return <ActivityList {...useActivity(who)} />;
}

// Butonul „Activitate” de la un membru; lista lui se cere abia când se deschide.
export function MemberActivity({ who, name }: { who: Who; name: string }) {
  const a = TEAM[useLanguage()].activity;
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-3 border-t border-white/10 pt-3">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${a.title}: ${name}`}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 py-1 text-left font-semibold text-sky-200"
      >
        {a.title}
        <span aria-hidden className={`transition ${open ? "rotate-90" : ""}`}>›</span>
      </button>
      {open && <OpenActivity who={who} />}
    </div>
  );
}

// Ce au făcut cei scoși din echipă; nu apare dacă nu este nimic.
export function OthersActivity() {
  const a = TEAM[useLanguage()].activity;
  const state = useActivity("others");
  if (!state.rows?.length) return null;
  return (
    <div className={`${cardClass} mb-6`}>
      <h2 className="section-title no-toggle">{a.others}</h2>
      <p className="mt-3 text-sm text-slate-300">{a.othersIntro}</p>
      <ActivityList {...state} named />
    </div>
  );
}
