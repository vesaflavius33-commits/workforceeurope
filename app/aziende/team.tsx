"use client";

import Link from "next/link";
import { useState } from "react";
import { Field, TextInput } from "../field";
import { useLanguage } from "../i18n";
import { PLANS } from "../i18n/plans";
import { TEAM, type TeamTexts } from "../i18n/team";
import type { Plan } from "../prices";
import { supabase } from "../supabase";
import { cardClass, inputClass } from "../ui";
import { MemberActivity } from "./activity";

// Ce întoarce my_team() din supabase/echipa.sql.
type Member = { id: string; name: string; email: string; partners: boolean; status: keyof TeamTexts["status"] };
export type OwnerTeam = { role: "owner"; plan: Plan | null; seats: number; members: Member[] };
export type MyTeam =
  | OwnerTeam
  | { role: "member"; company: string; name: string; partners: boolean; active: boolean }
  | { role: "none" };

type Post = (path: string, body: Record<string, unknown>) => Promise<Response | null>;

const STATUS_COLORS: Record<Member["status"], string> = {
  active: "border-emerald-300/30 bg-emerald-500/10 text-emerald-200",
  paused: "border-amber-200/40 bg-amber-200/10 text-amber-100",
  invited: "border-sky-300/30 bg-sky-500/10 text-sky-200",
  expired: "border-white/20 text-slate-300",
};

// „Echipa”: doar contul principal invită, dă voie la parteneriate și scoate colegi.
export function TeamSection({ team, reload, post }: { team: OwnerTeam; reload: () => Promise<void>; post: Post }) {
  const language = useLanguage();
  const t = TEAM[language];
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [asking, setAsking] = useState(""); // colegul pentru care se cere confirmarea
  const [wantsMore, setWantsMore] = useState(false);

  // Invitațiile expirate nu mai ocupă loc.
  const used = team.members.filter((m) => m.status !== "expired").length;
  const free = team.plan !== null && used < team.seats;

  async function run(step: () => Promise<string | undefined>, done = "") {
    setBusy(true);
    setMessage(null);
    const result = (await step().catch(() => undefined)) ?? "failed";
    const ok = result === "ok";
    if (ok) {
      setAsking("");
      if (done) setMessage({ good: true, text: done });
    } else {
      setMessage({ good: false, text: t.errors[result as keyof typeof t.errors] ?? t.errors.failed });
    }
    await reload();
    setBusy(false);
    return ok || result === "mail"; // invitația este salvată și când e-mailul nu a plecat
  }
  const server = async (body: Record<string, unknown>) => (await (await post("/api/team", body))?.json())?.result;
  const rpc = async (name: string, args: object) => (await supabase.rpc(name, args)).data as string | undefined;
  const invite = (email: string, name: string, partners: boolean) =>
    run(() => server({ action: "invite", email, name, partners }), t.invited(email));

  return (
    <div id="echipa" className={`${cardClass} mb-6 scroll-mt-4`}>
      <h2 className="section-title no-toggle">{t.menu}</h2>
      <p className="mt-3 text-sm text-slate-300">{t.intro}</p>
      <p className="mt-2 text-sm text-slate-300">{t.activity.intro}</p>

      {team.plan ? (
        <p className="mt-4 w-fit rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1 text-sm font-semibold text-sky-200">
          {t.used(used, team.seats)}
        </p>
      ) : (
        <div className="mt-4 rounded-xl border border-amber-200/40 bg-amber-200/10 p-4 text-sm text-amber-50">
          <p>{team.members.length ? t.paused : t.noPlan}</p>
          <Link href="/aziende#abonament" className="btn btn-primary mt-3 px-5 py-2.5">{PLANS[language].seePlans}</Link>
        </div>
      )}

      {message && (
        <p
          role={message.good ? "status" : "alert"}
          className={`mt-4 break-words rounded-xl border px-4 py-3 text-sm ${
            message.good ? "border-emerald-300/30 bg-emerald-500/10 text-emerald-100" : "border-rose-300/40 bg-rose-500/10 text-rose-100"
          }`}
        >
          {message.text}
        </p>
      )}

      {team.members.length === 0 && team.plan && <p className="mt-5 text-slate-300">{t.empty}</p>}
      <ul className="mt-5 grid gap-3">
        <li className="min-w-0 rounded-2xl border border-white/15 bg-white/5 p-4 text-sm">
          <p className="text-base font-semibold">{t.activity.owner}</p>
          <MemberActivity who="owner" name={t.activity.owner} />
        </li>
        {team.members.map((m) => {
          const pending = m.status === "invited" || m.status === "expired";
          return (
            <li key={m.id} className="min-w-0 rounded-2xl border border-white/15 bg-white/5 p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="break-words text-base font-semibold">{m.name}</p>
                  <p className="break-all text-slate-300">{m.email}</p>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[m.status]}`}>{t.status[m.status]}</span>
              </div>
              <label className="mt-3 flex w-fit items-center gap-2.5 text-slate-200">
                <input
                  type="checkbox"
                  checked={m.partners}
                  disabled={busy}
                  onChange={(e) => {
                    const p_partners = e.target.checked;
                    run(() => rpc("team_set_partners", { p_id: m.id, p_partners }));
                  }}
                  className="size-4 shrink-0"
                />
                {t.partners}
              </label>
              {asking === m.id ? (
                <div role="group" className="mt-3 rounded-xl border border-rose-300/40 bg-rose-500/10 p-3">
                  <p className="break-words text-rose-50">{pending ? t.withdrawAsk : t.removeAsk(m.name)}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" autoFocus onClick={() => setAsking("")} className="btn btn-primary px-2 py-2.5">{t.cancel}</button>
                    <button type="button" disabled={busy} onClick={() => run(() => rpc("team_remove", { p_id: m.id }))} className="btn btn-ghost px-2 py-2.5">
                      {pending ? t.withdrawYes : t.removeYes}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {pending && team.plan && (
                    <button type="button" disabled={busy} onClick={() => invite(m.email, m.name, m.partners)} className="btn btn-ghost px-4 py-2">{t.resend}</button>
                  )}
                  <button type="button" disabled={busy} onClick={() => setAsking(m.id)} className="text-slate-300 underline underline-offset-2 transition hover:text-white">
                    {pending ? t.withdraw : t.remove}
                  </button>
                </div>
              )}
              {/* Cine nu a acceptat încă invitația nu are ce activitate să aibă. */}
              {!pending && <MemberActivity who={m.id} name={m.name} />}
            </li>
          );
        })}
      </ul>

      {free && !adding && (
        <button type="button" onClick={() => { setAdding(true); setMessage(null); }} className="btn btn-primary mt-5 w-full px-5 py-3 sm:w-auto">
          + {t.add}
        </button>
      )}
      {free && adding && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const ok = await invite(String(data.get("email")).trim().toLowerCase(), String(data.get("name")).trim(), data.has("partners"));
            if (ok) setAdding(false);
          }}
          className="mt-5 grid gap-4 rounded-2xl border border-white/15 bg-white/5 p-4"
        >
          <h3 className="font-semibold">{t.add}</h3>
          <Field label={t.name} required>
            <TextInput name="name" caps="words" required minLength={2} maxLength={100} autoComplete="off" />
          </Field>
          <Field label={t.email} required>
            <input name="email" type="email" required maxLength={254} autoComplete="off" className={inputClass} />
          </Field>
          <label className="flex items-start gap-2.5 text-sm text-slate-200">
            <input type="checkbox" name="partners" className="mt-0.5 size-4 shrink-0" />
            <span>
              {t.partners}
              <span className="mt-0.5 block text-slate-400">{t.partnersHelp}</span>
            </span>
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="submit" disabled={busy} className="btn btn-primary px-4 py-2.5">{busy ? t.sending : t.invite}</button>
            <button type="button" onClick={() => setAdding(false)} className="btn btn-ghost px-4 py-2.5">{t.cancel}</button>
          </div>
        </form>
      )}

      {team.plan && (
        <div className="mt-6 border-t border-white/10 pt-4 text-sm">
          {!free && <p className="mb-1 font-semibold text-amber-100">{t.full}</p>}
          {wantsMore ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const count = Number(new FormData(e.currentTarget).get("count"));
                if (await run(() => server({ action: "more", count }), t.moreSent)) setWantsMore(false);
              }}
              className="grid gap-3"
            >
              <p className="text-slate-300">{t.moreText}</p>
              <Field label={t.moreCount} required>
                <input name="count" type="number" inputMode="numeric" required min={team.seats + 1} max={500} step={1} className={inputClass} />
              </Field>
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="submit" disabled={busy} className="btn btn-primary px-4 py-2.5">{busy ? t.sending : t.moreSend}</button>
                <button type="button" onClick={() => setWantsMore(false)} className="btn btn-ghost px-4 py-2.5">{t.cancel}</button>
              </div>
            </form>
          ) : (
            <button type="button" onClick={() => { setWantsMore(true); setMessage(null); }} className="text-sky-200 underline underline-offset-2">{t.more}</button>
          )}
        </div>
      )}
    </div>
  );
}
