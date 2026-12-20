"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Post } from "./change-request";
import { useLanguage, useTexts } from "./i18n";
import { MESSAGES } from "./i18n/messages";
import { supabase } from "./supabase";
import { cardClass, inputClass } from "./ui";
import { refreshUnread } from "./unread";

// „Mesaje”, la firmă și la muncitor. Cine cui poate scrie hotărăște baza de date (supabase/mesaje.sql).
type Chat = {
  id: string; worker: string | null; request: string | null; name: string; about: string;
  text: string; mine: boolean; by: string; at: string; unread: number;
};
type ChatMessage = { id: number; mine: boolean; name: string; text: string; at: string };
type Opened = {
  name: string; about: string; messages: ChatMessage[]; more: boolean;
  state: "ok" | "blocked" | "closed" | "plan"; reported: boolean;
};
// Cu cine începe firma o discuție: un muncitor sau o cerere de colaborare acceptată.
export type ChatStart = { worker?: string; request?: string; name: string; about: string };
type Target = ChatStart & { id?: string };

function useTime() {
  const language = useLanguage();
  return (iso: string) => {
    const date = new Date(iso);
    const today = date.toDateString() === new Date().toDateString();
    return date.toLocaleString(language, {
      ...(today ? {} : { day: "numeric", month: "short" }), hour: "2-digit", minute: "2-digit",
    });
  };
}

export function Messages({ post, role, start = null, onLeave, preview = false }: {
  post: Post;
  role: "company" | "worker";
  start?: ChatStart | null;
  onLeave?: () => void;
  preview?: boolean; // omul de exemplu al adminului: fără discuții
}) {
  const t = useTexts();
  const m = MESSAGES[useLanguage()];
  const time = useTime();
  const [chats, setChats] = useState<Chat[] | null>(preview ? [] : null);
  const [failed, setFailed] = useState(false);
  const [target, setTarget] = useState<Target | null>(start);

  const load = useCallback(async () => {
    const { data } = await supabase.rpc("my_chats");
    setFailed(!data);
    if (data) setChats(data as Chat[]);
  }, []);
  // Lista se împrospătează singură cât este pe ecran.
  useEffect(() => {
    if (preview || target?.id) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lista se cere la deschidere
    load();
    const timer = setInterval(() => document.visibilityState === "visible" && load(), 20_000);
    return () => clearInterval(timer);
  }, [load, preview, target?.id]);
  // La plecare se uită cu cine voia să înceapă: din meniu se deschide lista.
  useEffect(() => () => onLeave?.(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // Dacă firma a mai scris acelui om, se continuă discuția veche.
  const existing = target && chats?.find((c) =>
    target.id ? c.id === target.id : (target.worker && c.worker === target.worker) || (target.request && c.request === target.request));
  const id = target?.id ?? existing?.id;

  return (
    <section
      id="mesaje"
      className={`${cardClass} mb-6 scroll-mt-4 ${
        target && chats
          ? "chat-screen flex flex-col lg:h-[calc(100dvh-17rem)] lg:min-h-80 max-lg:fixed max-lg:inset-x-0 max-lg:top-[var(--chat-top,0px)] max-lg:z-[45] max-lg:mb-0 max-lg:h-[var(--chat-height,100dvh)] max-lg:rounded-none max-lg:border-0 max-lg:bg-[#060b18] max-lg:p-3 max-lg:backdrop-blur-none"
          : "max-lg:p-4"
      }`}
    >
      {target && chats ? (
        <Conversation
          key={id ?? "new"}
          id={id}
          target={target}
          post={post}
          role={role}
          onCreated={(created) => setTarget({ ...target, id: created })}
          onBack={() => {
            setTarget(null);
            void load();
          }}
        />
      ) : (
        <>
          <h2 className="section-title no-toggle">{m.menu}</h2>
          {!chats && !failed && <p role="status" className="mt-4 text-slate-300">{t.loading}</p>}
          {failed && (
            <div role="alert" className="mt-4 text-sm text-rose-300">
              <p>{m.errors.failed}</p>
              <button type="button" onClick={load} className="btn btn-ghost mt-3 px-4 py-2">{m.retry}</button>
            </div>
          )}
          {chats?.length === 0 && <p className="mt-4 text-slate-300">{role === "worker" ? m.emptyWorker : m.emptyCompany}</p>}
          <ul className="mt-4 grid max-h-[calc(100dvh-24rem)] min-h-48 content-start gap-2 overflow-y-auto overscroll-contain [scrollbar-color:#64748b_transparent] [scrollbar-width:thin]">
            {chats?.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setTarget({ id: c.id, name: c.name, about: c.about })}
                  className={`w-full rounded-xl border px-3.5 py-2 text-left transition hover:bg-white/10 ${c.unread ? "border-sky-300/50 bg-sky-400/10" : "border-white/10 bg-white/5"}`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate font-semibold">{c.name}</span>
                    <span className="shrink-0 text-xs text-slate-400">{time(c.at)}</span>
                  </span>
                  {c.about && <span className="block truncate text-xs text-violet-200">{c.about}</span>}
                  <span className="mt-1 flex items-center justify-between gap-3">
                    <span className={`min-w-0 truncate text-sm ${c.unread ? "text-white" : "text-slate-300"}`}>{c.mine ? c.by : ""}{c.mine && ": "}{c.text}</span>
                    {c.unread > 0 && (
                      <span aria-label={m.unread(c.unread)} className="shrink-0 rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">{c.unread}</span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Conversation({ id, target, post, role, onCreated, onBack }: {
  id?: string; // lipsește până la primul mesaj
  target: Target;
  post: Post;
  role: "company" | "worker";
  onCreated: (id: string) => void;
  onBack: () => void;
}) {
  const t = useTexts();
  const m = MESSAGES[useLanguage()];
  const time = useTime();
  const [chat, setChat] = useState<Opened | null>(null);
  const [more, setMore] = useState<boolean | null>(null); // mai sunt mesaje mai vechi
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState<"menu" | "block" | "report" | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<keyof typeof m.errors | "">("");
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(async (before: number | null = null) => {
    if (!id) return;
    const { data, error } = await supabase.rpc("chat_open", { p_chat: id, p_before: before });
    if (error || !data) return setError(error ? "failed" : "gone");
    const next = data as Opened;
    setError((e) => (e === "failed" ? "" : e));
    setChat((old) => {
      const all = new Map([...(old?.messages ?? []), ...next.messages].map((x) => [x.id, x]));
      return { ...next, messages: [...all.values()].sort((a, b) => a.id - b.id) };
    });
    setMore((old) => (before !== null || old === null ? next.more : old));
  }, [id]);

  // Mesajele noi apar singure cât discuția este pe ecran; cu pagina ascunsă, omul primește iar e-mail.
  useEffect(() => {
    if (!id) return;
    const leave = () => void supabase.rpc("chat_leave", { p_chat: id }).then(() => {});
    const look = () => (document.visibilityState === "visible" ? void load() : leave());
    look();
    const timer = setInterval(() => document.visibilityState === "visible" && load(), 5_000);
    document.addEventListener("visibilitychange", look);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
      leave();
    };
  }, [id, load]);

  // La un mesaj nou: jos, la el, și numărul din meniu scade.
  const newest = chat?.messages.at(-1)?.id;
  useEffect(() => {
    if (!newest) return;
    box.current?.scrollTo({ top: box.current.scrollHeight });
    void refreshUnread();
  }, [newest]);

  // Pe telefon, tastatura acoperă pagina fără să o micșoreze: discuția ia doar partea rămasă la vedere.
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const root = document.documentElement.style;
    const fit = () => {
      if (view.scale > 1.01) return; // omul a mărit pagina cu degetele
      root.setProperty("--chat-height", `${view.height}px`);
      root.setProperty("--chat-top", `${view.offsetTop}px`);
      if (document.activeElement === field.current) box.current?.scrollTo({ top: box.current.scrollHeight });
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
      root.removeProperty("--chat-height");
      root.removeProperty("--chat-top");
    };
  }, []);

  // Căsuța are un rând și crește cu textul, până la limita din stilul ei.
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [text]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setError("");
    const res = await post("/api/messages", { action: "send", chat: id, worker: target.worker, request: target.request, text });
    const data = await res?.json().catch(() => null);
    if (data?.result === "ok") {
      setText("");
      if (id) await load();
      else onCreated(data.chat);
    } else if (data?.result in m.errors) setError(data.result);
    else if (data?.result in m.state) await load(); // între timp s-a închis
    else setError("failed");
    setBusy(false);
  }

  async function block(on: boolean) {
    setBusy(true);
    const { data } = await supabase.rpc("chat_block", { p_chat: id, p_on: on });
    if (data === "ok") await load();
    else setError("failed");
    setAsking(null);
    setBusy(false);
  }

  async function report(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await post("/api/messages", { action: "report", chat: id, text: reason });
    const data = await res?.json().catch(() => null);
    if (data?.result === "ok" || data?.result === "already") {
      await load();
      setAsking("menu"); // acolo scrie că a raportat
    } else setError("failed");
    setBusy(false);
  }

  const state = chat?.state ?? "ok";
  const quiet = "text-slate-300 underline underline-offset-2 hover:text-white";
  return (
    <>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={onBack} aria-label={m.back} title={m.back} className="btn btn-ghost grid size-10 shrink-0 place-items-center p-0"><span aria-hidden>←</span></button>
        <div className="min-w-0 flex-1 leading-tight">
          <h2 className="truncate text-base font-bold">{chat?.name ?? target.name}</h2>
          {(chat?.about ?? target.about) && <p className="truncate text-xs text-violet-200">{chat?.about ?? target.about}</p>}
        </div>
        {chat && (
          <button
            type="button"
            onClick={() => setAsking(asking ? null : "menu")}
            aria-label={m.options}
            aria-expanded={!!asking}
            title={m.options}
            className="grid size-10 shrink-0 place-items-center rounded-full text-xl leading-none text-slate-200 transition hover:bg-white/10"
          >
            <span aria-hidden>⋮</span>
          </button>
        )}
      </div>

      {chat && asking && (
        <div className="mt-2 shrink-0 rounded-xl border border-white/10 bg-white/5 p-2.5 text-sm">
          {asking === "block" ? (
            <div>
              <p>{m.blockAsk}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setAsking(null)} className="btn btn-primary px-2 py-2.5">{m.cancel}</button>
                <button type="button" disabled={busy} onClick={() => block(true)} className="btn btn-ghost px-2 py-2.5">{m.blockYes}</button>
              </div>
            </div>
          ) : asking === "report" ? (
            <form onSubmit={report}>
              <label className="grid gap-2">
                {m.reportAsk}
                <textarea name="reason" rows={2} maxLength={500} required value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} />
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setAsking(null)} className="btn btn-ghost px-2 py-2.5">{m.cancel}</button>
                <button type="submit" disabled={busy} className="btn btn-primary px-2 py-2.5">{m.reportSend}</button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              {state === "ok" && <button type="button" onClick={() => setAsking("block")} className={quiet}>{m.block}</button>}
              {chat.reported ? (
                <p role="status" className="text-slate-300">{m.reported}</p>
              ) : (
                <button type="button" onClick={() => setAsking("report")} className={quiet}>{m.report}</button>
              )}
            </div>
          )}
        </div>
      )}

      <div ref={box} className="mt-2.5 flex flex-col gap-1.5 overflow-y-auto overscroll-contain [scrollbar-color:#64748b_transparent] [scrollbar-width:thin] rounded-xl border border-white/10 bg-black/30 p-2.5 min-h-0 flex-1" role="log" aria-label={m.menu} tabIndex={0}>
        {id && !chat && !error && <p role="status" className="text-sm text-slate-300">{t.loading}</p>}
        {!id && <p className="text-sm text-slate-300">{m.newChat}</p>}
        {more && chat && (
          <button type="button" onClick={() => load(chat.messages[0].id)} className={`self-center text-sm ${quiet}`}>{m.older}</button>
        )}
        {chat?.messages.map((x, i, all) => (
          <div key={x.id} className={`max-w-[82%] shrink-0 rounded-2xl px-3 py-1.5 ${x.mine ? "self-end bg-[#2b4c7e]" : "self-start bg-white/10"}`}>
            {/* Mai mulți colegi pot scrie pentru aceeași firmă: numele apare de câte ori se schimbă cine scrie. */}
            {(all[i - 1]?.name !== x.name || all[i - 1].mine !== x.mine) && (
              <p className="break-words text-[0.7rem] font-semibold leading-4 text-sky-200">{x.name}</p>
            )}
            <p className="flow-root whitespace-pre-wrap text-[0.85rem] leading-[1.15rem] [overflow-wrap:anywhere]">
              {x.text}
              <span className="float-right ml-2.5 mt-0.5 whitespace-nowrap text-[0.65rem] text-slate-300">{time(x.at)}</span>
            </p>
          </div>
        ))}
      </div>

      {error && <p role="alert" className="mt-2 shrink-0 text-sm text-rose-300">{m.errors[error]}</p>}
      {state !== "ok" ? (
        <div className="mt-2.5 shrink-0 rounded-xl border border-amber-200/40 bg-amber-200/10 px-4 py-3 text-sm text-amber-50">
          <p>{m.state[state]}</p>
          {state === "blocked" && (
            <button type="button" disabled={busy} onClick={() => block(false)} className="btn btn-ghost mt-3 px-4 py-2">{m.unblock}</button>
          )}
        </div>
      ) : (
        <form onSubmit={send} className="mt-2.5 shrink-0">
          <div className="flex items-end gap-2">
            <textarea
              ref={field}
              name="text"
              aria-label={m.placeholder}
              placeholder={m.placeholder}
              rows={1}
              maxLength={2000}
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="max-h-28 min-w-0 flex-1 resize-none rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-base leading-5 text-white placeholder-slate-400 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/40"
            />
            <button type="submit" disabled={busy || !text.trim()} aria-busy={busy} className="btn btn-primary shrink-0 px-4 py-2.5 text-sm">{m.send}</button>
          </div>
          {role === "worker" && <p className="mt-1.5 text-center text-[0.7rem] leading-4 text-slate-300">{m.safety}</p>}
        </form>
      )}
    </>
  );
}
