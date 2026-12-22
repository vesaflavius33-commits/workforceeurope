"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Post } from "./change-request";
import { useLanguage, useTexts } from "./i18n";
import { MESSAGES } from "./i18n/messages";
import { PUBLIC_PROFILE } from "./i18n/public-profile";
import { supabase } from "./supabase";
import { cardClass, inputClass } from "./ui";
import { refreshUnread } from "./unread";

// „Mesaje”, la firmă și la muncitor. Cine cui poate scrie hotărăște baza de date (supabase/mesaje.sql).
type Chat = {
  id: string; worker: string | null; request: string | null; name: string; about: string;
  text: string; mine: boolean; by: string; at: string; unread: number;
  locked?: boolean; // un muncitor a scris primul, iar firma încă nu îi vede contactul
};
type ChatMessage = { id: number; mine: boolean; name: string; text: string; at: string };
type ProfileContactRequest = {
  id: string;
  direction: "incoming" | "outgoing";
  status: "pending" | "accepted" | "declined";
  profile_kind: "worker" | "company";
  profile_id: string;
  name: string;
  field: string;
  city: string;
  phone: string | null;
  created_at: string;
};
type Opened = {
  name: string; about: string; messages: ChatMessage[]; more: boolean;
  state: "ok" | "blocked" | "closed" | "plan" | "contact"; reported: boolean;
};
// Cu cine începe o discuție: firma, cu un muncitor sau pe o cerere acceptată; muncitorul, dintr-un anunț
// (chat: discuția pe care o are deja cu acea firmă).
export type ChatStart = { worker?: string; request?: string; job?: string; chat?: string; name: string; about: string };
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

export function Messages({ post, role, start = null, onLeave, preview = false, contactAction }: {
  post: Post;
  role: "company" | "worker";
  start?: ChatStart | null;
  onLeave?: () => void;
  preview?: boolean; // omul de exemplu al adminului: fără discuții
  contactAction?: (id: string, field: string) => React.ReactNode; // cum deschide firma contactul cuiva
}) {
  const t = useTexts();
  const language = useLanguage();
  const m = MESSAGES[language];
  const profileCopy = PUBLIC_PROFILE[language];
  const time = useTime();
  const [chats, setChats] = useState<Chat[] | null>(preview ? [] : null);
  const [failed, setFailed] = useState(false);
  const [target, setTarget] = useState<Target | null>(start);
  const [profileRequests, setProfileRequests] = useState<ProfileContactRequest[] | null>(preview ? [] : null);
  const [requestsFailed, setRequestsFailed] = useState(false);
  const [answeringRequest, setAnsweringRequest] = useState("");
  const [answerFailed, setAnswerFailed] = useState(false);

  const load = useCallback(async () => {
    if (preview) return;
    const [chatsResult, requestsResult] = await Promise.all([
      supabase.rpc("my_chats"),
      supabase.rpc("my_profile_contact_requests"),
    ]);
    setFailed(!!chatsResult.error || !chatsResult.data);
    if (chatsResult.data) setChats(chatsResult.data as Chat[]);
    setRequestsFailed(!!requestsResult.error);
    if (!requestsResult.error) setProfileRequests((requestsResult.data ?? []) as ProfileContactRequest[]);
  }, [preview]);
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

  async function answerRequest(id: string, accept: boolean) {
    if (answeringRequest) return;
    setAnsweringRequest(id);
    setAnswerFailed(false);
    const { data, error } = await supabase.rpc("profile_contact_answer", {
      p_request: id,
      p_accept: accept,
    });
    if (error || data !== "ok") {
      setAnswerFailed(true);
    } else {
      await load();
    }
    setAnsweringRequest("");
  }

  // Dacă au mai vorbit, se continuă discuția veche.
  const existing = target && chats?.find((c) =>
    target.id ? c.id === target.id : c.id === target.chat || (target.worker && c.worker === target.worker) || (target.request && c.request === target.request));
  const id = target?.id ?? existing?.id;

  return (
    <section
      id="mesaje"
      className={`${cardClass} ${!target ? "message-list-section" : ""} mb-6 scroll-mt-4 ${
        target && chats
          ? "open-chat flex flex-col max-lg:p-3"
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
          contactAction={contactAction}
          onCreated={(created) => setTarget({ ...target, id: created })}
          onBack={() => {
            setTarget(null);
            void load();
          }}
        />
      ) : (
        <>
          <h2 className="sr-only">{m.menu}</h2>
          {!preview && (
            <section className="mb-5 rounded-2xl border border-[#b4cbc7] bg-[#eef5f3] p-4">
              <h3 className="text-base font-bold">{profileCopy.requestsTitle}</h3>
              {requestsFailed ? (
                <div role="alert" className="mt-3 grid gap-2 text-sm text-rose-800">
                  <p>{profileCopy.requestsLoadFailed}</p>
                  <button type="button" onClick={() => void load()} className="btn btn-ghost justify-self-start px-4 py-2">
                    {profileCopy.retry}
                  </button>
                </div>
              ) : profileRequests === null ? (
                <p role="status" className="mt-3 text-sm text-ink-soft">{t.loading}</p>
              ) : profileRequests.length === 0 ? (
                <p className="mt-3 text-sm text-ink-soft">{profileCopy.requestsEmpty}</p>
              ) : (
                <ul className="mt-3 grid gap-2">
                  {profileRequests.map((request) => (
                    <li key={request.id} className="rounded-xl border border-ink/15 bg-white p-3">
                      <p className="break-words font-semibold">{request.name}</p>
                      {(request.field || request.city) && (
                        <p className="mt-0.5 text-sm text-ink-soft">{[request.field, request.city].filter(Boolean).join(" · ")}</p>
                      )}
                      <p className="mt-2 text-sm text-ink-soft">
                        {request.direction === "incoming" && request.status === "pending"
                          ? profileCopy.incomingRequest
                          : request.status === "pending"
                            ? profileCopy.requestSent
                            : request.status === "accepted"
                              ? profileCopy.requestAccepted
                              : profileCopy.requestDeclined}
                      </p>
                      {request.direction === "incoming" && request.status === "pending" && (
                        <>
                        <p className="mt-2 text-sm text-ink-soft">
                          {role === "worker" ? profileCopy.acceptWorkerPhone : profileCopy.acceptCompanyPhone}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={!!answeringRequest}
                            onClick={() => void answerRequest(request.id, true)}
                            className="btn btn-primary px-4 py-2"
                          >
                            {answeringRequest === request.id ? profileCopy.responding : profileCopy.acceptRequest}
                          </button>
                          <button
                            type="button"
                            disabled={!!answeringRequest}
                            onClick={() => void answerRequest(request.id, false)}
                            className="btn btn-ghost px-4 py-2"
                          >
                            {answeringRequest === request.id ? profileCopy.responding : profileCopy.declineRequest}
                          </button>
                        </div>
                        </>
                      )}
                      {request.direction === "outgoing" && request.status === "accepted" && request.phone && (
                        <a
                          href={`tel:${request.phone.replace(/[^\d+]/g, "")}`}
                          className="mt-3 block rounded-xl border border-emerald-700/30 bg-emerald-600/10 px-4 py-2.5 text-center font-semibold text-emerald-800"
                        >
                          {profileCopy.contactPhone}: {request.phone}
                        </a>
                      )}
                      {request.direction === "outgoing" && request.status === "accepted" && role === "company"
                        && request.profile_kind === "worker" && !request.phone && contactAction && (
                          <div className="mt-3">{contactAction(request.profile_id, request.field)}</div>
                        )}
                    </li>
                  ))}
                </ul>
              )}
              {answerFailed && <p role="alert" className="mt-3 text-sm text-rose-800">{profileCopy.responseFailed}</p>}
            </section>
          )}
          {!chats && !failed && <p role="status" className="mt-4 text-ink-soft">{t.loading}</p>}
          {failed && (
            <div role="alert" className="mt-4 text-sm text-rose-800">
              <p>{m.errors.failed}</p>
              <button type="button" onClick={load} className="btn btn-ghost mt-3 px-4 py-2">{m.retry}</button>
            </div>
          )}
          {chats?.length === 0 && <p className="mt-4 text-ink-soft">{role === "worker" ? m.emptyWorker : m.emptyCompany}</p>}
          <ul className="message-list mt-4 grid grid-cols-1 max-h-[calc(100dvh-24.5rem)] lg:max-h-[calc(100dvh-21.5rem)] min-h-48 content-start gap-2 overflow-y-auto overscroll-contain [scrollbar-color:#64748b_transparent] [scrollbar-width:thin]">
            {chats?.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setTarget({ id: c.id, worker: c.worker ?? undefined, name: c.name, about: c.about })}
                  className={`message-preview-card w-full rounded-2xl border px-4 py-4 text-left transition hover:brightness-[0.97] ${c.unread ? "border-petrol bg-gradient-to-br from-[#ddf1e9] to-[#c4e5d8]" : "border-[#b4cbc7] bg-[#eef5f3]"}`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate font-semibold">{c.name}</span>
                    <span className="shrink-0 text-xs text-ink-soft">{time(c.at)}</span>
                  </span>
                  {c.about && <span className="block truncate text-xs text-petrol">{c.about}</span>}
                  <span className="mt-1 flex items-center justify-between gap-3">
                    <span className={`min-w-0 truncate text-sm ${c.unread ? "text-ink" : "text-ink-soft"}`}>{c.mine ? c.by : ""}{c.mine && ": "}{c.locked ? `🔒 ${m.lockedText}` : c.text}</span>
                    {c.unread > 0 && (
                      <span aria-label={m.unread(c.unread)} className="shrink-0 rounded-full bg-rose-700 px-2 py-0.5 text-xs font-bold text-white">{c.unread}</span>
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

function Conversation({ id, target, post, role, contactAction, onCreated, onBack }: {
  id?: string; // lipsește până la primul mesaj
  target: Target;
  post: Post;
  role: "company" | "worker";
  contactAction?: (id: string, field: string) => React.ReactNode;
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

  // Discuția este cât ecranul; când apare tastatura, se strânge ca locul de scris să rămână la vedere.
  useEffect(() => {
    const view = window.visualViewport;
    const root = document.documentElement;
    const fit = () => {
      if (view) root.style.setProperty("--screen-height", `${Math.round(view.height * view.scale)}px`);
      box.current?.scrollTo({ top: box.current.scrollHeight });
    };
    window.scrollTo(0, 0);
    fit();
    view?.addEventListener("resize", fit);
    return () => {
      view?.removeEventListener("resize", fit);
      root.style.removeProperty("--screen-height");
    };
  }, []);

  // La un mesaj nou: jos, la el, și numărul din meniu scade.
  const newest = chat?.messages.at(-1)?.id;
  useEffect(() => {
    if (!newest) return;
    box.current?.scrollTo({ top: box.current.scrollHeight });
    void refreshUnread();
  }, [newest]);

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
    const res = await post("/api/messages", { action: "send", chat: id, worker: target.worker, request: target.request, job: target.job, text });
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
  const quiet = "text-ink-soft underline underline-offset-2 hover:text-ink";
  return (
    <>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={onBack} aria-label={m.back} title={m.back} className="btn btn-ghost grid size-10 shrink-0 place-items-center p-0"><span aria-hidden>←</span></button>
        <div className="min-w-0 flex-1 leading-tight">
          <h2 className="truncate text-base font-bold">{chat?.name ?? target.name}</h2>
          {(chat?.about ?? target.about) && <p className="truncate text-xs text-petrol">{chat?.about ?? target.about}</p>}
        </div>
        {chat && (
          <button
            type="button"
            onClick={() => setAsking(asking ? null : "menu")}
            aria-label={m.options}
            aria-expanded={!!asking}
            title={m.options}
            className="grid size-10 shrink-0 place-items-center rounded-full text-xl leading-none text-ink transition hover:bg-ink/10"
          >
            <span aria-hidden>⋮</span>
          </button>
        )}
      </div>

      {chat && asking && (
        <div className="mt-2 shrink-0 rounded-xl border border-ink/15 bg-cream p-2.5 text-sm">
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
                <textarea name="reason" rows={2} maxLength={500} required value={reason} onChange={(e) => setReason(e.target.value)} className={`${inputClass} text-base`} />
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
                <p role="status" className="text-ink-soft">{m.reported}</p>
              ) : (
                <button type="button" onClick={() => setAsking("report")} className={quiet}>{m.report}</button>
              )}
            </div>
          )}
        </div>
      )}

      <div ref={box} className="mt-2.5 flex flex-col gap-1.5 overflow-y-auto overscroll-contain [scrollbar-color:#64748b_transparent] [scrollbar-width:thin] rounded-xl border border-ink/15 bg-cream p-2.5 min-h-0 flex-1" role="log" aria-label={m.menu} tabIndex={0}>
        {id && !chat && !error && <p role="status" className="text-sm text-ink-soft">{t.loading}</p>}
        {!id && <p className="text-sm text-ink-soft">{m.newChat}</p>}
        {more && chat && (
          <button type="button" onClick={() => load(chat.messages[0].id)} className={`self-center text-sm ${quiet}`}>{m.older}</button>
        )}
        {chat?.messages.map((x, i, all) => (
          <div key={x.id} className={`max-w-[min(82%,42rem)] shrink-0 rounded-2xl px-3 py-1.5 ${x.mine ? "self-end bg-mint" : "self-start bg-white shadow-sm"}`}>
            {/* Mai mulți colegi pot scrie pentru aceeași firmă: numele apare de câte ori se schimbă cine scrie. */}
            {(all[i - 1]?.name !== x.name || all[i - 1].mine !== x.mine) && (
              <p className="break-words text-[0.7rem] font-semibold leading-4 text-petrol">{x.name}</p>
            )}
            <p className="flow-root whitespace-pre-wrap text-[0.85rem] leading-[1.15rem] [overflow-wrap:anywhere]">
              {x.text}
              <span className="float-right ml-2.5 mt-0.5 whitespace-nowrap text-[0.65rem] text-ink-soft">{time(x.at)}</span>
            </p>
          </div>
        ))}
      </div>

      {error && <p role="alert" className="mt-2 shrink-0 text-sm text-rose-800">{m.errors[error]}</p>}
      {state !== "ok" ? (
        <div className="mt-2.5 shrink-0 rounded-xl border border-amber-600/40 bg-sun/25 px-4 py-3 text-sm text-amber-950">
          <p>{m.state[state]}</p>
          {state === "contact" && target.worker && contactAction && <div className="mt-3">{contactAction(target.worker, chat?.name ?? target.name)}</div>}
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
              className="max-h-28 min-w-0 flex-1 resize-none rounded-2xl border border-ink/45 bg-white px-3.5 py-2.5 text-base leading-5 text-ink placeholder-ink-soft outline-none transition focus:border-petrol/40 focus:ring-2 focus:ring-petrol/40"
            />
            <button type="submit" disabled={busy || !text.trim()} aria-busy={busy} className="btn btn-primary shrink-0 px-4 py-2.5 text-sm">{m.send}</button>
          </div>
          {role === "worker" && <p className="mt-1.5 text-center text-[0.7rem] leading-4 text-ink-soft">{m.safety}</p>}
        </form>
      )}
    </>
  );
}
