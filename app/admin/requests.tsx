"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";
import { cardClass, inputClass } from "../ui";

// Mesajele de contact și cererile pentru personal din afara UE, cu stare și notițe.
// Regulile sunt în supabase/panou-cereri.sql.
const STATUSES = [["new", "Noi"], ["progress", "În lucru"], ["done", "Rezolvate"]] as const;
type Status = (typeof STATUSES)[number][0];
export type RequestCounts = Record<Status, number>;
type SiteRequest = {
  id: string; kind: "contact" | "non_eu"; status: Status; name: string; email: string; phone: string;
  who: string; language: string; message: string; note: string; created_at: string;
  company_id: string | null;
  worker: { id: string; name: string; phone: string; field: string; city: string } | null;
};

const LANGUAGES: Record<string, string> = { ro: "română", it: "italiană", en: "engleză", de: "germană" };
const FAILED = "Nu a mers. Verifică internetul și încearcă din nou.";
const link = "text-sky-200 underline";

const time = (iso: string) =>
  new Date(iso).toLocaleString("ro-RO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function Phone({ value }: { value: string }) {
  return <a href={`tel:${value.replace(/[^\d+]/g, "")}`} className={link}>{value}</a>;
}

export function Requests({ onChanged, onOpen }: {
  onChanged: () => void;
  onOpen: (kind: "company" | "worker", id: string) => void;
}) {
  const [status, setStatus] = useState<Status>("new");
  const [data, setData] = useState<{ status: Status; counts: RequestCounts; rows: SiteRequest[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const last = useRef(0);

  const load = useCallback(async (offset: number) => {
    const turn = ++last.current;
    const { data: next } = await supabase.rpc("admin_requests", { p_status: status, p_offset: offset });
    if (turn !== last.current) return; // între timp s-a ales altă stare
    setFailed(!next);
    if (next) setData((old) => ({ status, counts: next.counts, rows: offset && old ? [...old.rows, ...next.rows] : next.rows }));
  }, [status]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cererile se cer la deschidere
    load(0);
  }, [load]);

  const rows = data?.status === status ? data.rows : null;
  return (
    <section className={`${cardClass} mt-6`}>
      <h2 className="section-title no-toggle">Cereri</h2>
      <div className="mt-4 grid grid-cols-3 gap-2 sm:max-w-lg">
        {STATUSES.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)} className={`btn min-w-0 px-1 py-2 text-sm max-[359px]:text-xs ${status === value ? "btn-primary" : "btn-ghost"}`}>
            {label}{data ? ` (${data.counts[value]})` : ""}
          </button>
        ))}
      </div>
      {!rows && !failed && <p role="status" className="mt-5 text-slate-300">Se încarcă…</p>}
      {rows?.length === 0 && <p role="status" className="mt-5 text-slate-300">Nicio cerere aici.</p>}
      <div className="mt-5 grid gap-4">
        {rows?.map((r) => (
          <RequestCard
            key={r.id}
            request={r}
            onOpen={onOpen}
            onDone={async () => {
              await load(0);
              onChanged();
            }}
          />
        ))}
      </div>
      {failed && <p role="alert" className="mt-4 text-sm text-rose-300">{FAILED}</p>}
      {(failed || (rows && rows.length < data!.counts[status])) && (
        <button type="button" onClick={() => load(failed ? 0 : rows!.length)} className="btn btn-ghost mt-4 w-full px-4 py-2.5">
          {failed ? "Încearcă din nou" : "Arată mai multe"}
        </button>
      )}
      <p className="mt-5 text-xs text-slate-400">Cererile se păstrează 12 luni, apoi se șterg singure.</p>
    </section>
  );
}

function RequestCard({ request: r, onOpen, onDone }: {
  request: SiteRequest;
  onOpen: (kind: "company" | "worker", id: string) => void;
  onDone: () => Promise<void>;
}) {
  const [note, setNote] = useState(r.note);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null);

  async function run(name: string, args: object) {
    setBusy(true);
    setMessage(null);
    const { data } = await supabase.rpc(name, { p_id: r.id, ...args });
    if (data === "ok" || data === "gone") {
      setMessage({ good: true, text: "Salvat." });
      await onDone();
    } else {
      setMessage({ good: false, text: data === "already" ? "Firma are deja o cerere deschisă pentru aceeași persoană." : FAILED });
    }
    setBusy(false);
  }
  // Notița scrisă se salvează odată cu starea, ca să nu se piardă.
  const save = (p_status: Status) => run("admin_request_save", { p_status, p_note: note });

  return (
    <article className="min-w-0 rounded-2xl border border-white/15 bg-white/5 p-4 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-semibold text-sky-200">
          {r.kind === "non_eu" ? "Cerere: personal din afara UE" : r.who === "firma" ? "Mesaj de la o firmă" : "Mesaj de la cineva care caută de lucru"}
        </p>
        <p className="text-xs text-slate-400">{time(r.created_at)}</p>
      </div>
      <p className="mt-2 break-words text-base font-semibold">{r.name || r.email}</p>
      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {r.email && <a href={`mailto:${r.email}?subject=${encodeURIComponent("Fidelis WorkForce")}`} className={`${link} min-w-0 break-all`}>{r.email}</a>}
        {r.phone && <Phone value={r.phone} />}
        {LANGUAGES[r.language] && <span className="text-slate-300">Limba: {LANGUAGES[r.language]}</span>}
      </p>
      {r.company_id && (
        <button type="button" onClick={() => onOpen("company", r.company_id!)} className={`${link} mt-1`}>Vezi fișa firmei</button>
      )}

      {r.message && <p className="mt-3 whitespace-pre-line break-words rounded-xl border border-white/10 bg-black/20 p-3">{r.message}</p>}
      {r.worker && (
        <div className="mt-3 rounded-xl border border-white/10 bg-black/20 p-3">
          <p className="text-slate-400">Persoana cerută</p>
          <p className="break-words font-semibold">{r.worker.name}</p>
          <p className="break-words text-slate-200">{r.worker.field} · {r.worker.city}</p>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
            <Phone value={r.worker.phone} />
            <button type="button" onClick={() => onOpen("worker", r.worker!.id)} className={link}>Vezi fișa persoanei</button>
          </p>
        </div>
      )}

      <label className="mt-3 grid gap-1.5 text-slate-200">
        Notițele tale (le vezi doar tu)
        <textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
      </label>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {note.trim() !== r.note && (
          <button type="button" disabled={busy} onClick={() => save(r.status)} className="btn btn-ghost px-3 py-2.5">Salvează notița</button>
        )}
        {r.status !== "progress" && (
          <button type="button" disabled={busy} onClick={() => save("progress")} className={`btn px-3 py-2.5 ${r.status === "new" ? "btn-primary" : "btn-ghost"}`}>
            {r.status === "new" ? "Mă ocup de ea" : "Redeschide"}
          </button>
        )}
        {r.status !== "done" && (
          <button type="button" disabled={busy} onClick={() => save("done")} className={`btn px-3 py-2.5 ${r.status === "progress" ? "btn-primary" : "btn-ghost"}`}>Rezolvată</button>
        )}
      </div>
      {message && <p role={message.good ? "status" : "alert"} className={`mt-3 ${message.good ? "text-emerald-300" : "text-rose-300"}`}>{message.text}</p>}

      {deleting ? (
        <div className="mt-3 rounded-xl border border-rose-300/40 bg-rose-500/10 p-3">
          <p>Ștergi definitiv cererea și notița? Nu se mai poate recupera.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setDeleting(false)} className="btn btn-ghost px-3 py-2.5">Renunță</button>
            <button type="button" disabled={busy} onClick={() => run("admin_request_delete", {})} className="btn btn-primary px-3 py-2.5">Da, șterge</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setDeleting(true)} className="mt-3 text-slate-300 underline">Șterge cererea</button>
      )}
    </article>
  );
}
