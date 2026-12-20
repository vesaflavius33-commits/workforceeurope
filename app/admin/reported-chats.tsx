"use client";

// Discuțiile raportate din „Mesaje”. Baza de date le dă doar administratorului și doar cât
// raportarea este deschisă (admin_chats din supabase/mesaje.sql).
type Person = { id: string; name: string };
export type ReportedChat = {
  id: string; company: Person; worker: Person | null; partner: Person | null; locked: boolean;
  reports: { name: string; side: "a" | "b"; reason: string; at: string }[];
  messages: { id: number; side: "a" | "b"; name: string; text: string; at: string }[];
};

const time = (iso: string) =>
  new Date(iso).toLocaleString("ro-RO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function ReportedChats({ chats, busy, onClose, onOpen }: {
  chats: ReportedChat[];
  busy: boolean;
  onClose: (id: string, lock: boolean) => void;
  onOpen: (kind: "company" | "worker", id: string) => void;
}) {
  return (
    <div className="mt-6 grid gap-4">
      <h3 className="font-semibold">Discuții raportate ({chats.length})</h3>
      {chats.length === 0 && <p className="text-slate-300">Nicio discuție raportată.</p>}
      {chats.map((c) => {
        const other = (c.worker ?? c.partner)!;
        const side = { a: c.company.name, b: other.name };
        const link = "min-w-0 break-words text-left font-semibold text-sky-200 underline";
        return (
          <article key={c.id} className="min-w-0 rounded-2xl border border-white/15 bg-white/5 p-4 text-sm">
            <p className="flex flex-wrap gap-x-3 gap-y-1">
              <button type="button" onClick={() => onOpen("company", c.company.id)} className={link}>{c.company.name}</button>
              <span aria-hidden>↔</span>
              <button type="button" onClick={() => onOpen(c.worker ? "worker" : "company", other.id)} className={link}>{other.name}</button>
            </p>
            {c.reports.map((r) => (
              <p key={r.side} className="mt-2 break-words rounded-xl border border-rose-300/30 bg-rose-500/10 px-3 py-2">
                <strong>{r.name}</strong>, {time(r.at)}: {r.reason || "fără explicație"}
              </p>
            ))}
            <div className="mt-3 grid max-h-80 gap-2 overflow-y-auto rounded-xl border border-white/10 bg-black/20 p-3" tabIndex={0} role="log" aria-label="Mesajele discuției">
              {c.messages.map((m) => (
                <div key={m.id} className={m.side === "a" ? "border-l-2 border-sky-300/60 pl-3" : "border-l-2 border-amber-200/60 pl-3"}>
                  <p className="text-xs text-slate-400">
                    {m.name}{m.name !== side[m.side] && `, ${side[m.side]}`} · {time(m.at)}
                  </p>
                  <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{m.text}</p>
                </div>
              ))}
            </div>
            {c.locked && <p className="mt-3 text-slate-300">Discuția este deja închisă.</p>}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button type="button" disabled={busy} onClick={() => onClose(c.id, false)} className="btn btn-ghost px-3 py-2.5">E în regulă</button>
              <button type="button" disabled={busy} onClick={() => onClose(c.id, true)} className="btn btn-primary px-3 py-2.5">Închide discuția</button>
            </div>
            <p className="mt-2 text-xs text-slate-400">După „Închide discuția” nu mai poate scrie nimeni în ea. Un cont se blochează din fișa lui.</p>
          </article>
        );
      })}
    </div>
  );
}
