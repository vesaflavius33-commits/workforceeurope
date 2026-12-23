"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Post } from "./change-request";
import { useLanguage, useTexts } from "./i18n";
import { MESSAGES } from "./i18n/messages";
import { PUBLIC_PROFILE } from "./i18n/public-profile";
import {
  countUnreadChats,
  filterChats,
  findExistingChat,
  splitContactRequests,
  type Chat,
  type ChatFilter,
  type ChatStart,
  type MessagesTab,
  type ProfileContactRequest,
  type Target,
} from "./messages-helpers";
import { supabase } from "./supabase";
import { Icon, cardClass, inputClass } from "./ui";
import { refreshUnread } from "./unread";

export type { ChatStart } from "./messages-helpers";

// „Mesaje”, la firmă și la muncitor. Cine cui poate scrie hotărăște baza de date (supabase/mesaje.sql).
type ChatMessage = { id: number; mine: boolean; name: string; text: string; at: string };
type Opened = {
  name: string;
  about: string;
  messages: ChatMessage[];
  more: boolean;
  state: "ok" | "blocked" | "closed" | "plan" | "contact";
  reported: boolean;
};

function useTime() {
  const language = useLanguage();
  return (iso: string) => {
    const date = new Date(iso);
    const today = date.toDateString() === new Date().toDateString();
    return date.toLocaleString(language, {
      ...(today ? {} : { day: "numeric", month: "short" }),
      hour: "2-digit",
      minute: "2-digit",
    });
  };
}

export function Messages({
  post,
  role,
  start = null,
  onLeave,
  preview = false,
  contactAction,
}: {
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
  const [tab, setTab] = useState<MessagesTab>("chats");
  const [filter, setFilter] = useState<ChatFilter>("all");
  const [chats, setChats] = useState<Chat[] | null>(preview ? [] : null);
  const [failed, setFailed] = useState(false);
  const [target, setTarget] = useState<Target | null>(start);
  const [prevStart, setPrevStart] = useState<ChatStart | null>(start);
  const [profileRequests, setProfileRequests] = useState<ProfileContactRequest[] | null>(preview ? [] : null);
  const [requestsFailed, setRequestsFailed] = useState(false);
  const [answeringRequest, setAnsweringRequest] = useState("");
  const [answerFailed, setAnswerFailed] = useState(false);

  if (start !== prevStart) {
    setPrevStart(start);
    if (start) {
      setTab("chats");
      setTarget(start);
    }
  }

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

  // Lista se împrospătează singură cât pagina este pe ecran (inclusiv în split-view pe desktop).
  useEffect(() => {
    if (preview) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lista se cere la deschidere
    void load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 20_000);
    return () => clearInterval(timer);
  }, [load, preview]);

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
  const existing = findExistingChat(chats, target);
  const id = target?.id ?? existing?.id;
  const unreadChatsCount = countUnreadChats(chats);
  const visibleChats = chats ? filterChats(chats, filter) : null;
  const { incomingPending, history } = splitContactRequests(profileRequests);
  const pendingRequestsCount = incomingPending.length;
  const mobileChatOpen = tab === "chats" && Boolean(target && chats);

  function renderRequestCard(request: ProfileContactRequest) {
    const isIncomingPending = request.direction === "incoming" && request.status === "pending";
    const statusLabel =
      request.status === "accepted"
        ? `✓ ${m.statusAccepted}`
        : request.status === "pending"
          ? m.statusPending
          : m.statusDeclined;
    const statusBadgeClass = isIncomingPending
      ? "border-[#d9a632] bg-sun text-ink"
      : request.status === "accepted"
        ? "border-emerald-700/30 bg-emerald-600/15 text-emerald-800"
        : request.status === "pending"
          ? "border-amber-600/40 bg-sun/25 text-amber-950"
          : "border-ink/20 bg-ink/5 text-ink-soft";

    return (
      <li
        key={request.id}
        className={`flex flex-col justify-between rounded-xl border p-4 ${
          isIncomingPending
            ? "border-2 border-petrol bg-gradient-to-br from-[#e3f4ed] to-[#cde9de] shadow-xs"
            : "border-ink/15 bg-white"
        }`}
      >
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="min-w-0 flex-1 break-words text-base font-bold text-ink">{request.name}</p>
            <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadgeClass}`}>
              {statusLabel}
            </span>
          </div>

          <p className="mt-1 text-xs font-medium text-petrol">
            {[
              request.direction === "incoming" ? m.directionIncoming : m.directionOutgoing,
              request.field,
              request.city,
              time(request.created_at),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>

          <p className="mt-2.5 text-sm text-ink-soft">
            {isIncomingPending
              ? profileCopy.incomingRequest
              : request.status === "pending"
                ? profileCopy.requestSent
                : request.status === "accepted"
                  ? profileCopy.requestAccepted
                  : profileCopy.requestDeclined}
          </p>

          {isIncomingPending && (
            <p className="mt-1.5 text-sm text-ink-soft">
              {role === "worker" ? profileCopy.acceptWorkerPhone : profileCopy.acceptCompanyPhone}
            </p>
          )}
        </div>

        {isIncomingPending && (
          <div className="mt-3.5 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!!answeringRequest}
              onClick={() => void answerRequest(request.id, true)}
              className="btn btn-primary px-4 py-2 text-sm"
            >
              {answeringRequest === request.id ? profileCopy.responding : profileCopy.acceptRequest}
            </button>
            <button
              type="button"
              disabled={!!answeringRequest}
              onClick={() => void answerRequest(request.id, false)}
              className="btn btn-ghost px-4 py-2 text-sm"
            >
              {answeringRequest === request.id ? profileCopy.responding : profileCopy.declineRequest}
            </button>
          </div>
        )}

        {request.direction === "outgoing" && request.status === "accepted" && request.phone && (
          <div className="mt-3.5 grid gap-2">
            <a
              href={`tel:${request.phone.replace(/[^\d+]/g, "")}`}
              className="block rounded-xl border border-emerald-700/30 bg-emerald-600/10 px-4 py-2.5 text-center font-semibold text-emerald-800 transition hover:bg-emerald-600/20"
            >
              {profileCopy.contactPhone}: {request.phone}
            </a>
            {role === "company" && request.profile_kind === "worker" && (
              <button
                type="button"
                onClick={() => {
                  setTab("chats");
                  setTarget({ worker: request.profile_id, name: request.name, about: request.field });
                }}
                className="btn btn-primary w-full px-4 py-2.5 text-sm"
              >
                {m.write}
              </button>
            )}
          </div>
        )}

        {request.direction === "outgoing" &&
          request.status === "accepted" &&
          role === "company" &&
          request.profile_kind === "worker" &&
          !request.phone &&
          contactAction && <div className="mt-3.5">{contactAction(request.profile_id, request.field)}</div>}
      </li>
    );
  }

  return (
    <section
      id="mesaje"
      className={`${cardClass} messages-shell ${
        mobileChatOpen ? "open-chat flex flex-col max-lg:p-3" : "message-list-section"
      } mb-6 scroll-mt-4`}
    >
      <h2 className="sr-only">{m.menu}</h2>

      {/* Tab-urile principale: Conversații și Cereri de contact (ascunse pe telefon cât o discuție este deschisă pe tot ecranul). */}
      <div className={`messages-tabs mb-3 grid grid-cols-2 gap-2 sm:mb-4 ${mobileChatOpen ? "max-lg:hidden" : ""}`}>
        <button
          type="button"
          aria-pressed={tab === "chats"}
          onClick={() => setTab("chats")}
          className={`btn min-w-0 gap-2 px-3 py-2.5 text-sm sm:px-4 sm:py-3 sm:text-base ${
            tab === "chats" ? "btn-primary" : "btn-ghost"
          }`}
        >
          <span className="truncate">{m.conversationsTab}</span>
          {unreadChatsCount > 0 ? (
            <span
              aria-label={m.unread(unreadChatsCount)}
              className="shrink-0 rounded-full bg-rose-700 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
            >
              {unreadChatsCount}
            </span>
          ) : chats && chats.length > 0 ? (
            <span className="shrink-0 rounded-full bg-current/15 px-2 py-0.5 text-xs font-bold tabular-nums">
              {chats.length}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          aria-pressed={tab === "requests"}
          onClick={() => setTab("requests")}
          className={`btn min-w-0 gap-2 px-3 py-2.5 text-sm sm:px-4 sm:py-3 sm:text-base ${
            tab === "requests" ? "btn-primary" : "btn-ghost"
          }`}
        >
          <span className="truncate">{profileCopy.requestsTitle}</span>
          {pendingRequestsCount > 0 ? (
            <span className="shrink-0 rounded-full bg-rose-700 px-2 py-0.5 text-xs font-bold text-white tabular-nums">
              {pendingRequestsCount}
            </span>
          ) : profileRequests && profileRequests.length > 0 ? (
            <span className="shrink-0 rounded-full bg-current/15 px-2 py-0.5 text-xs font-bold tabular-nums">
              {profileRequests.length}
            </span>
          ) : null}
        </button>
      </div>

      {tab === "chats" ? (
        <div className={`messages-split ${mobileChatOpen ? "flex min-h-0 flex-1 flex-col" : ""}`}>
          {/* Coloana din stânga: filtrele Toate / Necitite și lista conversațiilor. */}
          <div className={`messages-sidebar ${mobileChatOpen ? "max-lg:hidden" : ""}`}>
            {chats && chats.length > 0 && (
              <div className="mb-3 grid shrink-0 grid-cols-2 gap-1.5 rounded-xl border border-[#a8c6c0] bg-white/85 p-1">
                <button
                  type="button"
                  aria-pressed={filter === "all"}
                  onClick={() => setFilter("all")}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                    filter === "all" ? "bg-ink text-sun shadow-xs" : "text-ink hover:bg-ink/8"
                  }`}
                >
                  <span>{m.filterAll}</span>
                  <span className="rounded-full bg-current/15 px-2 py-0.5 text-[0.7rem] tabular-nums">
                    {chats.length}
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={filter === "unread"}
                  onClick={() => setFilter("unread")}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                    filter === "unread" ? "bg-ink text-sun shadow-xs" : "text-ink hover:bg-ink/8"
                  }`}
                >
                  <span>{m.filterUnread}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[0.7rem] tabular-nums ${
                      unreadChatsCount > 0 ? "bg-rose-700 text-white" : "bg-current/15"
                    }`}
                  >
                    {unreadChatsCount}
                  </span>
                </button>
              </div>
            )}

            {!chats && !failed && (
              <div role="status" className="rounded-2xl border border-[#b4cbc7] bg-[#eef5f3] p-5 text-sm text-ink-soft">
                {t.loading}
              </div>
            )}

            {failed && (
              <div role="alert" className="rounded-2xl border border-rose-600/30 bg-[#eef5f3] p-5 text-sm text-rose-800">
                <p>{m.errors.failed}</p>
                <button type="button" onClick={() => void load()} className="btn btn-ghost mt-3 px-4 py-2">
                  {m.retry}
                </button>
              </div>
            )}

            {chats && chats.length === 0 && (
              <div className="rounded-2xl border border-[#b4cbc7] bg-[#eef5f3] p-5 text-sm leading-relaxed text-ink-soft">
                {role === "worker" ? m.emptyWorker : m.emptyCompany}
              </div>
            )}

            {chats && chats.length > 0 && visibleChats && visibleChats.length === 0 && (
              <div className="rounded-2xl border border-[#b4cbc7] bg-[#eef5f3] p-5 text-center text-sm text-ink-soft">
                <p>{m.emptyUnread}</p>
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className="btn btn-ghost mt-3 px-4 py-2 text-xs sm:text-sm"
                >
                  {m.showAllChats}
                </button>
              </div>
            )}

            {visibleChats && visibleChats.length > 0 && (
              <ul className="message-list grid grid-cols-1 content-start gap-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pr-1 [scrollbar-color:#64748b_transparent] [scrollbar-width:thin]">
                {visibleChats.map((c) => {
                  const isSelected = Boolean(id && c.id === id);
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        aria-current={isSelected ? "true" : undefined}
                        onClick={() =>
                          setTarget({ id: c.id, worker: c.worker ?? undefined, name: c.name, about: c.about })
                        }
                        className={`message-preview-card w-full rounded-2xl border px-4 py-3.5 text-left transition hover:brightness-[0.98] ${
                          isSelected
                            ? "border-2 border-petrol bg-white shadow-sm ring-2 ring-petrol/20"
                            : c.unread
                              ? "border-petrol bg-gradient-to-br from-[#ddf1e9] to-[#c4e5d8]"
                              : "border-[#b4cbc7] bg-[#eef5f3]"
                        }`}
                      >
                        <span className="flex items-baseline justify-between gap-3">
                          <span className={`min-w-0 truncate ${c.unread ? "font-bold text-ink" : "font-semibold text-ink"}`}>
                            {c.name}
                          </span>
                          <span className="shrink-0 text-xs text-ink-soft">{time(c.at)}</span>
                        </span>
                        {c.about && <span className="mt-0.5 block truncate text-xs font-medium text-petrol">{c.about}</span>}
                        <span className="mt-1.5 flex items-center justify-between gap-3">
                          <span className={`min-w-0 truncate text-sm ${c.unread ? "font-medium text-ink" : "text-ink-soft"}`}>
                            {c.mine ? `${c.by}: ` : ""}
                            {c.locked ? `🔒 ${m.lockedText}` : c.text}
                          </span>
                          {c.unread > 0 && (
                            <span
                              aria-label={m.unread(c.unread)}
                              className="shrink-0 rounded-full bg-rose-700 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
                            >
                              {c.unread}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Coloana din dreapta pe desktop + ecranul complet pe telefon când o discuție este deschisă. */}
          <div className={`messages-main ${mobileChatOpen ? "flex min-h-0 flex-1 flex-col" : "hidden lg:flex"}`}>
            {target && chats ? (
              <Conversation
                key={id ?? "new"}
                id={id}
                target={target}
                post={post}
                role={role}
                hasUnread={Boolean(existing && existing.unread > 0)}
                contactAction={contactAction}
                onSync={() => void load()}
                onCreated={(created) => {
                  setTarget({ ...target, id: created });
                  void load();
                }}
                onBack={() => {
                  setTarget(null);
                  void load();
                }}
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <span className="grid size-14 place-items-center rounded-2xl bg-ink text-sun shadow-sm [&_svg]:size-7">
                  <Icon name="chat" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{m.selectChatTitle}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                  {chats && chats.length === 0
                    ? role === "worker"
                      ? m.emptyWorker
                      : m.emptyCompany
                    : m.selectChatHint}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <section className="edge-card rounded-2xl border border-[#b4cbc7] bg-gradient-to-br from-[#f2f8f6] to-[#e1eeea] p-4 shadow-sm shadow-ink/10 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-ink">{profileCopy.requestsTitle}</h3>
            {profileRequests && profileRequests.length > 0 && (
              <span className="rounded-full bg-ink/10 px-2.5 py-0.5 text-xs font-bold text-ink tabular-nums">
                {profileRequests.length}
              </span>
            )}
          </div>

          {requestsFailed ? (
            <div role="alert" className="mt-4 grid gap-2 text-sm text-rose-800">
              <p>{profileCopy.requestsLoadFailed}</p>
              <button type="button" onClick={() => void load()} className="btn btn-ghost justify-self-start px-4 py-2">
                {profileCopy.retry}
              </button>
            </div>
          ) : profileRequests === null ? (
            <p role="status" className="mt-4 text-sm text-ink-soft">
              {t.loading}
            </p>
          ) : profileRequests.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">{profileCopy.requestsEmpty}</p>
          ) : (
            <div className="mt-4 grid gap-5">
              {incomingPending.length > 0 && (
                <div>
                  <div className="mb-2.5 flex items-center gap-2">
                    <h4 className="text-sm font-bold text-petrol">{m.requestsIncomingTitle}</h4>
                    <span className="rounded-full bg-rose-700 px-2 py-0.5 text-xs font-bold text-white tabular-nums">
                      {incomingPending.length}
                    </span>
                  </div>
                  <ul className="grid gap-3 lg:grid-cols-2">{incomingPending.map(renderRequestCard)}</ul>
                </div>
              )}

              {history.length > 0 && (
                <div>
                  {incomingPending.length > 0 && (
                    <h4 className="mb-2.5 text-sm font-bold text-ink-soft">{m.requestsHistoryTitle}</h4>
                  )}
                  <ul className="grid gap-3 lg:grid-cols-2">{history.map(renderRequestCard)}</ul>
                </div>
              )}
            </div>
          )}

          {answerFailed && (
            <p role="alert" className="mt-4 text-sm text-rose-800">
              {profileCopy.responseFailed}
            </p>
          )}
        </section>
      )}
    </section>
  );
}

function Conversation({
  id,
  target,
  post,
  role,
  hasUnread,
  contactAction,
  onSync,
  onCreated,
  onBack,
}: {
  id?: string; // lipsește până la primul mesaj
  target: Target;
  post: Post;
  role: "company" | "worker";
  hasUnread?: boolean;
  contactAction?: (id: string, field: string) => React.ReactNode;
  onSync: () => void;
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
  const hadUnreadRef = useRef(hasUnread);
  useEffect(() => {
    hadUnreadRef.current = hasUnread;
  }, [hasUnread]);

  const load = useCallback(
    async (before: number | null = null) => {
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
      if (before === null && hadUnreadRef.current) {
        onSync();
        void refreshUnread();
      }
    },
    [id, onSync],
  );

  // Mesajele noi apar singure cât discuția este pe ecran; cu pagina ascunsă, omul primește iar e-mail.
  useEffect(() => {
    if (!id) return;
    const leave = () => void supabase.rpc("chat_leave", { p_chat: id }).then(() => {});
    const look = () => (document.visibilityState === "visible" ? void load() : leave());
    look();
    const timer = setInterval(() => document.visibilityState === "visible" && void load(), 5_000);
    document.addEventListener("visibilitychange", look);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
      leave();
    };
  }, [id, load]);

  // Pe telefon discuția este cât ecranul; când apare tastatura, se strânge ca locul de scris să rămână la vedere.
  useEffect(() => {
    const view = window.visualViewport;
    const root = document.documentElement;
    const fit = () => {
      if (view) root.style.setProperty("--screen-height", `${Math.round(view.height * view.scale)}px`);
      box.current?.scrollTo({ top: box.current.scrollHeight });
    };
    if (window.innerWidth < 1024) window.scrollTo(0, 0);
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
    const res = await post("/api/messages", {
      action: "send",
      chat: id,
      worker: target.worker,
      request: target.request,
      job: target.job,
      text,
    });
    const data = await res?.json().catch(() => null);
    if (data?.result === "ok") {
      setText("");
      if (id) {
        await load();
        onSync();
      } else {
        onCreated(data.chat);
      }
    } else if (data?.result in m.errors) setError(data.result);
    else if (data?.result in m.state) await load(); // între timp s-a închis
    else setError("failed");
    setBusy(false);
  }

  async function block(on: boolean) {
    setBusy(true);
    const { data } = await supabase.rpc("chat_block", { p_chat: id, p_on: on });
    if (data === "ok") {
      await load();
      onSync();
    } else setError("failed");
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
        <button
          type="button"
          onClick={onBack}
          aria-label={m.back}
          title={m.back}
          className="btn btn-ghost grid size-10 shrink-0 place-items-center p-0 lg:hidden"
        >
          <span aria-hidden>←</span>
        </button>
        <div className="min-w-0 flex-1 leading-tight">
          <h3 className="truncate text-base font-bold text-ink">{chat?.name ?? target.name}</h3>
          {(chat?.about ?? target.about) && (
            <p className="truncate text-xs font-medium text-petrol">{chat?.about ?? target.about}</p>
          )}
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
        <button
          type="button"
          onClick={onBack}
          aria-label={m.closeChat}
          title={m.closeChat}
          className="hidden size-9 shrink-0 place-items-center rounded-full text-base leading-none text-ink-soft transition hover:bg-ink/10 hover:text-ink lg:grid"
        >
          <span aria-hidden>✕</span>
        </button>
      </div>

      {chat && asking && (
        <div className="mt-2 shrink-0 rounded-xl border border-ink/15 bg-cream p-2.5 text-sm">
          {asking === "block" ? (
            <div>
              <p>{m.blockAsk}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setAsking(null)} className="btn btn-primary px-2 py-2.5">
                  {m.cancel}
                </button>
                <button type="button" disabled={busy} onClick={() => void block(true)} className="btn btn-ghost px-2 py-2.5">
                  {m.blockYes}
                </button>
              </div>
            </div>
          ) : asking === "report" ? (
            <form onSubmit={report}>
              <label className="grid gap-2">
                {m.reportAsk}
                <textarea
                  name="reason"
                  rows={2}
                  maxLength={500}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className={`${inputClass} text-base`}
                />
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setAsking(null)} className="btn btn-ghost px-2 py-2.5">
                  {m.cancel}
                </button>
                <button type="submit" disabled={busy} className="btn btn-primary px-2 py-2.5">
                  {m.reportSend}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              {state === "ok" && (
                <button type="button" onClick={() => setAsking("block")} className={quiet}>
                  {m.block}
                </button>
              )}
              {chat.reported ? (
                <p role="status" className="text-ink-soft">
                  {m.reported}
                </p>
              ) : (
                <button type="button" onClick={() => setAsking("report")} className={quiet}>
                  {m.report}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div
        ref={box}
        className="mt-2.5 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain rounded-xl border border-ink/15 bg-cream p-2.5 [scrollbar-color:#64748b_transparent] [scrollbar-width:thin]"
        role="log"
        aria-label={m.menu}
        tabIndex={0}
      >
        {id && !chat && !error && (
          <p role="status" className="text-sm text-ink-soft">
            {t.loading}
          </p>
        )}
        {!id && <p className="text-sm text-ink-soft">{m.newChat}</p>}
        {more && chat && (
          <button type="button" onClick={() => void load(chat.messages[0].id)} className={`self-center text-sm ${quiet}`}>
            {m.older}
          </button>
        )}
        {chat?.messages.map((x, i, all) => (
          <div
            key={x.id}
            className={`max-w-[min(82%,42rem)] shrink-0 rounded-2xl px-3 py-1.5 ${
              x.mine ? "self-end bg-mint" : "self-start bg-white shadow-sm"
            }`}
          >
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

      {error && (
        <p role="alert" className="mt-2 shrink-0 text-sm text-rose-800">
          {m.errors[error]}
        </p>
      )}
      {state !== "ok" ? (
        <div className="mt-2.5 shrink-0 rounded-xl border border-amber-600/40 bg-sun/25 px-4 py-3 text-sm text-amber-950">
          <p>{m.state[state]}</p>
          {state === "contact" && target.worker && contactAction && (
            <div className="mt-3">{contactAction(target.worker, chat?.name ?? target.name)}</div>
          )}
          {state === "blocked" && (
            <button type="button" disabled={busy} onClick={() => void block(false)} className="btn btn-ghost mt-3 px-4 py-2">
              {m.unblock}
            </button>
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
            <button
              type="submit"
              disabled={busy || !text.trim()}
              aria-busy={busy}
              className="btn btn-primary shrink-0 px-4 py-2.5 text-sm"
            >
              {m.send}
            </button>
          </div>
          {role === "worker" && <p className="mt-1.5 text-center text-[0.7rem] leading-4 text-ink-soft">{m.safety}</p>}
        </form>
      )}
    </>
  );
}
