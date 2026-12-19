"use client";

import { useState } from "react";
import { cardClass, inputClass } from "../ui";
import { LABELS, shown } from "./log";
import { ViesCheck } from "./vies-check";

// Modificările cerute de firme și de muncitori din contul lor: ce este acum și ce vor în loc.
// Regulile sunt în supabase/modificari-firma.sql și modificari-muncitor.sql.
export type Change = {
  id: string; company_id?: string; worker_id?: string; name: string; email: string; at: string; country?: string; vat?: string;
  changes: Record<string, unknown>; now: Record<string, unknown>;
};

export function Changes({ title, rows, busy, onAnswer, onOpen }: {
  title: string;
  rows: Change[];
  busy: boolean;
  onAnswer: (id: string, accept: boolean, reason: string) => void;
  onOpen: (accountId: string) => void;
}) {
  if (rows.length === 0) return null;
  return (
    <section className={`${cardClass} mt-6`}>
      <h2 className="section-title no-toggle">{title} ({rows.length})</h2>
      <p className="mt-3 text-sm text-slate-300">Când accepți, datele se schimbă pe loc. Răspunsul tău pleacă și pe e-mail.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {rows.map((r) => <ChangeCard key={r.id} change={r} busy={busy} onAnswer={onAnswer} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

function ChangeCard({ change: r, busy, onAnswer, onOpen }: {
  change: Change;
  busy: boolean;
  onAnswer: (id: string, accept: boolean, reason: string) => void;
  onOpen: (accountId: string) => void;
}) {
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState("");
  return (
    <article className="min-w-0 rounded-2xl border border-white/15 bg-white/5 p-4 text-sm">
      <p className="break-words text-base font-semibold">{r.name}</p>
      <p className="mt-1 flex flex-wrap gap-x-4 text-slate-300">
        <span className="min-w-0 break-all">{r.email}</span>
        <span>{new Date(r.at).toLocaleString("ro-RO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
      </p>
      <button type="button" onClick={() => onOpen((r.company_id ?? r.worker_id)!)} className="mt-1 text-sky-200 underline">{r.worker_id ? "Vezi fișa muncitorului" : "Vezi fișa firmei"}</button>
      <dl className="mt-3 grid gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
        {Object.keys(LABELS)
          // „field” urmează singur primul domeniu.
          .filter((key) => key in r.changes && key !== "field")
          .map((key) => (
            <div key={key}>
              <dt className="text-slate-400">{LABELS[key]}</dt>
              <dd className="break-words">
                <span className="block text-slate-300"><span className="text-slate-400">Acum:</span> {shown(key, r.now[key])}</span>
                <span className="block font-semibold text-emerald-200"><span className="font-normal text-slate-400">Nou:</span> {shown(key, r.changes[key])}</span>
              </dd>
            </div>
          ))}
      </dl>
      {["full_name", "birth_date"].some((key) => key in r.changes) && (
        <p className="mt-3 text-amber-100">⚠ Se schimbă numele sau data nașterii. Asigură-te că este aceeași persoană.</p>
      )}
      {r.company_id && ["name", "country", "vat"].some((key) => key in r.changes) && (
        <>
          <p className="mt-3 text-amber-100">⚠ Se schimbă identitatea firmei. Verific-o înainte să accepți: aprobarea de acum rămâne valabilă.</p>
          <ViesCheck id={r.company_id} change={r.id} name={String(r.changes.name ?? r.name)} country={r.country ?? ""} vat={r.vat ?? ""} auto={false} />
        </>
      )}

      {refusing ? (
        <div className="mt-3 rounded-xl border border-rose-300/40 bg-rose-500/10 p-3">
          <label className="grid gap-1.5">
            Motivul ({r.worker_id ? "îl vede și muncitorul" : "îl vede și firma"}; poate rămâne gol)
            <textarea autoFocus rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setRefusing(false)} className="btn btn-ghost px-3 py-2.5">Renunță</button>
            <button type="button" disabled={busy} onClick={() => onAnswer(r.id, false, reason)} className="btn btn-primary px-3 py-2.5">Da, refuz</button>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" disabled={busy} onClick={() => setRefusing(true)} className="btn btn-ghost px-3 py-2.5">Refuz</button>
          <button type="button" disabled={busy} onClick={() => onAnswer(r.id, true, "")} className="btn btn-primary px-3 py-2.5">Accept</button>
        </div>
      )}
    </article>
  );
}
