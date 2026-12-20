"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./i18n";
import { CHANGES } from "./i18n/changes";
import { supabase } from "./supabase";
import { secondaryButton } from "./ui";

// Datele blocate din cont: firma sau muncitorul cere de aici o modificare, iar administratorul o
// acceptă din panou (supabase/modificari-firma.sql și modificari-muncitor.sql).
type Data = Record<string, unknown>;
type Change = { id?: string; status: "pending" | "accepted" | "refused"; changes: Data; reason: string };
export type Post = (path: string, body: Data) => Promise<Response | null>;

// Trimite către server în numele contului conectat.
export function useAccountPost(): Post {
  const language = useLanguage();
  return async (path, body) => {
    const { data } = await supabase.auth.getSession(); // reînnoiește singură o sesiune expirată
    return fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, language, accessToken: data.session?.access_token }),
    }).catch(() => null);
  };
}

// „Cererea a fost acceptată” se arată o singură dată: după ce a fost văzut, dispare și nu mai revine.
const SEEN_KEY = "fidelis-change-seen";
function wasSeen(id?: string) {
  try {
    return !!id && localStorage.getItem(SEEN_KEY) === id;
  } catch {
    return false;
  }
}

function Accepted({ id, text, onSeen }: { id?: string; text: string; onSeen: () => void }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const done = useRef(onSeen);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Profilul se încarcă și cât este ascuns, deci contează abia când mesajul ajunge pe ecran.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || timer) return;
      try {
        if (id) localStorage.setItem(SEEN_KEY, id);
      } catch {}
      timer = setTimeout(() => done.current(), 8_000);
    });
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [id]);
  return (
    <p ref={ref} role="status" className="mt-4 rounded-xl border border-emerald-300/30 bg-emerald-500/10 p-3 text-emerald-100">✓ {text}</p>
  );
}

export function ChangeRequest<F>({ kind, post, start, toData, rows, example, children }: {
  kind: "company" | "worker";
  post: Post;
  start: F; // datele de acum, din care pornește formularul
  toData: (form: F) => Data;
  rows: (changes: Data) => [label: string, value: string][]; // ce s-a cerut, pe înțeles
  example?: (data: Data) => Data; // la omul de exemplu al adminului nu se trimite nimic; dă doar ce s-a schimbat
  children: (form: F, onChange: (form: F) => void) => React.ReactNode;
}) {
  const language = useLanguage();
  const c = CHANGES[language];
  const [change, setChange] = useState<Change | null>(null);
  const [form, setForm] = useState<F | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<keyof typeof c.errors | "">("");

  async function load() {
    const { data } = await supabase.rpc(`${kind}_change_mine`);
    const next = data as Change | null;
    setChange(next?.status === "accepted" && wasSeen(next.id) ? null : next);
  }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cererea se citește la deschidere
    if (!example) load();
    // Se citește o singură dată.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError("");
    const data = toData(form);
    if (example) {
      const changes = example(data);
      if (Object.keys(changes).length === 0) return setError("same");
      setChange({ status: "pending", changes, reason: "" });
      setForm(null);
      return;
    }
    setBusy(true);
    const res = await post("/api/partners", { action: kind === "company" ? "change_request" : "worker_change_request", data });
    const result: string | undefined = res?.ok ? (await res.json().catch(() => null))?.result : undefined;
    if (result === "ok" || result === "already") {
      await load();
      setForm(null);
    }
    if (result !== "ok") setError(result && result in c.errors ? (result as keyof typeof c.errors) : "failed");
    setBusy(false);
  }

  async function withdraw() {
    setError("");
    if (example) return setChange(null);
    setBusy(true);
    const { data } = await supabase.rpc(`${kind}_change_cancel`);
    if (data) await load();
    else setError("failed");
    setBusy(false);
  }

  const alert = error && <p role="alert" className="mt-3 text-rose-300">{c.errors[error]}</p>;
  if (form) {
    return (
      <form onSubmit={send} className={`mt-4 grid gap-4 ${kind === "company" ? "border-t border-white/10 pt-4" : ""}`}>
        <p className="text-slate-300">{c.intro}</p>
        {children(form, setForm)}
        {alert}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { setForm(null); setError(""); }} className="btn btn-ghost px-3 py-3">{c.cancel}</button>
          <button type="submit" disabled={busy} className="btn btn-primary px-3 py-3">{busy ? c.sending : c.send}</button>
        </div>
      </form>
    );
  }
  if (change?.status === "pending") {
    return (
      <div className="mt-4 rounded-xl border border-amber-200/40 bg-amber-200/10 p-4">
        <p className="font-semibold text-amber-50">{c.pending}</p>
        <dl className="mt-2 grid gap-1">
          {rows(change.changes).map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-x-4">
              <dt className="text-slate-300">{label}</dt>
              <dd className="min-w-0 break-words font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-slate-200">
          {example ? "Exemplu pentru admin: cererea nu se trimite și nu apare în panou." : c.pendingText}
        </p>
        {alert}
        <button type="button" disabled={busy} onClick={withdraw} className="btn btn-ghost mt-3 w-full px-4 py-2.5">{c.withdraw}</button>
      </div>
    );
  }
  return (
    <>
      {change?.status === "accepted" && <Accepted id={change.id} text={c.accepted} onSeen={() => setChange(null)} />}
      {change?.status === "refused" && (
        <p role="status" className="mt-4 break-words rounded-xl border border-rose-300/40 bg-rose-500/10 p-3 text-rose-50">
          {c.refused}{change.reason && ` ${c.reason}: ${change.reason}`}
        </p>
      )}
      <p className="mt-4 text-slate-300">{kind === "company" ? c.note : c.worker.note}</p>
      {alert}
      <button type="button" onClick={() => { setError(""); setForm(start); }} className={`${secondaryButton} mt-3 w-full`}>
        {c.ask}
      </button>
    </>
  );
}
