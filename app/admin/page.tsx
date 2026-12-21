"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PartnerAdmin, type AdminData } from "../aziende/partner-admin";
import { ChangePassword } from "../change-password";
import { industryName } from "../industries";
import { LoginForm } from "../login-form";
import { PLAN_KEYS, PLAN_PRICES, type Plan } from "../prices";
import { supabase } from "../supabase";
import { cardClass, Icon, PageShell, type IconName } from "../ui";
import { Changes, type Change } from "./changes";
import { Log } from "./log";
import { People, postAsAdmin, verifyCompany } from "./people";
import { useHash } from "../account";
import { openSection } from "../back";
import { Notifications } from "../notifications";
import { PhoneCode, Phones } from "./phone-code";
import { Offer, type Plans } from "./offer";
import { ReportedChats, type ReportedChat } from "./reported-chats";
import { Requests, type RequestCounts } from "./requests";

// Panoul administratorului, doar în română. Datele vin numai după parolă și codul de pe
// telefon; regula stă în baza de date (supabase/panou-admin.sql), nu aici.
const DAYS = [7, 30, 365] as const;
type Added = { workers: number; companies: number; subscriptions: number };
type Overview = {
  workers: number;
  companies: number;
  subscriptions: number;
  paying: number;
  test: number;
  added: Record<(typeof DAYS)[number], Added>;
  unpaid: { name: string; since: string }[];
  jobs: [string, number][];
  fields: [string, number][];
  recent: { kind: "worker" | "company" | "subscription" | "ad"; text: string; at: string }[];
};

const RECENT: Record<Overview["recent"][number]["kind"], { icon: IconName; label: string }> = {
  worker: { icon: "user", label: "Muncitor nou" },
  company: { icon: "building", label: "Firmă nouă" },
  subscription: { icon: "star", label: "Abonament nou" },
  ad: { icon: "partners", label: "Anunț de parteneriat" },
};
const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("ro-RO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(...rows.map(([, n]) => n));
  return (
    <section className={`${cardClass} min-w-0`}>
      <h2 className="font-semibold">{title}</h2>
      {rows.length === 0 && <p className="mt-3 text-sm text-slate-300">Încă nimic.</p>}
      <ul className="mt-4 grid gap-3 text-sm">
        {rows.map(([label, n]) => (
          <li key={label}>
            <div className="flex justify-between gap-3">
              <span className="min-w-0 break-words text-slate-200">{label}</span>
              <span className="font-semibold tabular-nums">{n}</span>
            </div>
            <div aria-hidden className="mt-1.5 h-2 rounded-r bg-white/5">
              <div className="h-full rounded-r bg-[#3987e5]" style={{ width: `${(n / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

const TABS = ["acasa", "verificari", "cereri", "firme", "muncitori", "siguranta"] as const;

function Panel() {
  // Fila stă în adresă, ca butonul „înapoi” al telefonului să ducă la „Acasă”.
  const hash = useHash();
  // „#parola” vine din e-mailul „Am uitat parola”.
  const tab = hash === "parola" ? "siguranta" : (TABS.find((value) => value === hash) ?? "acasa");
  const setTab = (value: (typeof TABS)[number]) => openSection(value === "acasa" ? "" : value);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [plans, setPlans] = useState<Plans | null>(null);
  const [checks, setChecks] = useState<AdminData | null>(null);
  const [requests, setRequests] = useState<RequestCounts | null>(null);
  const [changes, setChanges] = useState<Change[]>([]);
  const [workerChanges, setWorkerChanges] = useState<Change[]>([]);
  const [chats, setChats] = useState<ReportedChat[]>([]);
  const [openId, setOpenId] = useState<string>(); // fișa deschisă dintr-o cerere
  const [days, setDays] = useState<(typeof DAYS)[number]>(7);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    const [o, c, r, p, h, w, d] = await Promise.all([
      supabase.rpc("admin_overview"),
      supabase.rpc("partner_admin_list"),
      supabase.rpc("admin_requests", { p_status: "new", p_offset: 0 }),
      supabase.rpc("admin_plans"),
      supabase.rpc("admin_changes"),
      supabase.rpc("admin_worker_changes"),
      supabase.rpc("admin_chats"),
    ]);
    if (!o.data || !c.data || !r.data || !p.data || !h.data || !w.data || !d.data) return setFailed(true);
    setRequests(r.data.counts);
    setChanges(h.data as Change[]);
    setWorkerChanges(w.data as Change[]);
    setChats(d.data as ReportedChat[]);
    setPlans(p.data as Plans);
    setOverview(o.data as Overview);
    setChecks(c.data as AdminData);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- datele se cer la deschidere
    load();
  }, [load]);

  async function run(step: () => Promise<unknown>) {
    setBusy(true);
    setFailed(false);
    const result = await step().catch(() => null);
    // „gone”: rezolvat deja, de exemplu din altă fereastră; lista se reîncarcă oricum.
    if (result !== "ok" && result !== "gone") setFailed(true);
    await load();
    setBusy(false);
  }
  const verify = (id: string) => run(() => verifyCompany(id));
  const closeReport = (id: string, remove: boolean) =>
    run(async () => (await supabase.rpc("partner_admin_report", { p_ad: id, p_remove: remove })).data);

  function openCard(kind: "company" | "worker", id: string) {
    setOpenId(id);
    setTab(kind === "company" ? "firme" : "muncitori");
  }

  const alert = failed && (
    <div role="alert" className="mt-5 rounded-xl border border-rose-300/40 bg-rose-500/10 px-4 py-3 text-center text-sm text-rose-100">
      <p>Nu a mers. Verifică internetul și încearcă din nou.</p>
      <button type="button" onClick={() => run(async () => "ok")} className="btn btn-ghost mt-3 px-4 py-2 text-sm">Încearcă din nou</button>
    </div>
  );

  const toCheck = checks ? checks.companies.length + checks.reports.length + chats.length : 0;
  const newRequests = requests?.new ?? 0;
  const todo: { icon: IconName; n: number; label: string; text: string; go?: () => void }[] =
    overview && checks
      ? [
          { icon: "chat", n: newRequests, label: "Cereri și mesaje noi", text: "Așteaptă răspunsul tău", go: () => setTab("cereri") },
          { icon: "key", n: changes.length, label: "Modificări cerute de firme", text: "Le accepți sau le refuzi", go: () => setTab("cereri") },
          { icon: "user", n: workerChanges.length, label: "Modificări cerute de muncitori", text: "Le accepți sau le refuzi", go: () => setTab("cereri") },
          { icon: "building", n: checks.companies.length, label: "Firme de verificat", text: "Așteaptă aprobarea ta", go: () => setTab("verificari") },
          { icon: "partners", n: checks.reports.length, label: "Anunțuri raportate", text: "Le păstrezi sau le scoți", go: () => setTab("verificari") },
          { icon: "chat", n: chats.length, label: "Discuții raportate", text: "Le citești și hotărăști", go: () => setTab("verificari") },
          { icon: "mail", n: overview.unpaid.length, label: "Abonamente neplătite", text: overview.unpaid.map((u) => `${u.name} (din ${dateTime(u.since)})`).join("; ") },
        ]
      : [];
  const period = days === 365 ? "într-un an" : days === 30 ? "în 30 de zile" : "în 7 zile";
  const added = overview?.added[days];
  const income = plans ? PLAN_KEYS.reduce((sum, plan: Plan) => sum + plans[plan] * PLAN_PRICES[plan], 0) : 0;

  return (
    <>
      <h1 className="text-center text-2xl font-bold sm:text-3xl">Panou admin</h1>
      <div className="mx-auto mt-5 grid max-w-lg grid-cols-3 gap-2 md:max-w-none md:grid-cols-6">
        {([["acasa", "Acasă", 0], ["verificari", "Verificări", toCheck], ["cereri", "Cereri", newRequests + changes.length + workerChanges.length], ["firme", "Firme", 0], ["muncitori", "Muncitori", 0], ["siguranta", "Siguranță", 0]] as const).map(([value, label, count]) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => {
              setOpenId(undefined);
              setTab(value);
            }}
            className={`btn min-w-0 gap-1 px-1.5 py-2.5 text-sm max-[359px]:text-xs sm:gap-1.5 ${tab === value ? "btn-primary" : "btn-ghost"}`}
          >
            {label}
            {count > 0 && <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-xs font-bold leading-none text-white">{count}</span>}
          </button>
        ))}
      </div>
      {alert}
      {(tab === "acasa" || tab === "verificari") && !overview && !failed && <p role="status" className="mt-6 text-center text-slate-300">Se încarcă…</p>}

      {tab === "siguranta" && (
        <div className="mt-6 grid gap-2">
          <Phones />
          <div className="mt-6"><Notifications role="admin" /></div>
          <ChangePassword />
          <Log />
        </div>
      )}

      {tab === "firme" && <People key="firme" kind="company" initialId={openId} onChanged={load} />}
      {tab === "muncitori" && <People key="muncitori" kind="worker" initialId={openId} onChanged={load} />}
      {tab === "cereri" && (
        <>
          <Changes
            title="Modificări cerute de firme"
            rows={changes}
            busy={busy}
            onAnswer={(id, accept, reason) => run(() => postAsAdmin({ action: "change_answer", id, accept, reason }))}
            onOpen={(id) => openCard("company", id)}
          />
          <Changes
            title="Modificări cerute de muncitori"
            rows={workerChanges}
            busy={busy}
            onAnswer={(id, accept, reason) => run(() => postAsAdmin({ action: "worker_change_answer", id, accept, reason }))}
            onOpen={(id) => openCard("worker", id)}
          />
          <Requests onChanged={load} onOpen={openCard} />
        </>
      )}

      {tab === "verificari" && checks && (
        <section className={`${cardClass} mt-6`}>
          <h2 className="section-title no-toggle">Verificări</h2>
          <PartnerAdmin data={checks} busy={busy} onVerify={verify} onReport={closeReport} />
          <ReportedChats
            chats={chats}
            busy={busy}
            onClose={(id, lock) => run(async () => (await supabase.rpc("admin_chat_close", { p_chat: id, p_lock: lock })).data)}
            onOpen={openCard}
          />
        </section>
      )}

      {tab === "acasa" && overview && added && plans && (
        <div className="mt-6 grid gap-6">
          <section className={cardClass}>
            <h2 className="section-title no-toggle">De rezolvat ({todo.reduce((sum, item) => sum + item.n, 0)})</h2>
            <div className="mt-4 grid gap-3">
              {todo.map((item) => {
                const row = "flex w-full min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left";
                const inner = (
                  <>
                    <span className="silver grid size-10 shrink-0 place-items-center rounded-xl"><Icon name={item.icon} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">{item.label}</span>
                      <span className="block break-words text-sm text-slate-300">{item.n ? item.text : "Nimic de făcut"}</span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm font-bold ${item.n ? "bg-rose-600 text-white" : "bg-emerald-500/15 text-emerald-200"}`}>
                      {item.n || "✓"}
                    </span>
                  </>
                );
                return item.go ? (
                  <button key={item.label} type="button" onClick={item.go} className={`${row} transition hover:border-sky-400/40 hover:bg-white/10`}>{inner}</button>
                ) : (
                  <div key={item.label} className={row}>{inner}</div>
                );
              })}
            </div>
          </section>

          <section className={cardClass}>
            <h2 className="section-title no-toggle">Cifre</h2>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:max-w-md">
              {DAYS.map((d) => (
                <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)} className={`btn min-w-0 px-2 py-2 text-sm max-[359px]:text-xs ${days === d ? "btn-primary" : "btn-ghost"}`}>
                  {d === 365 ? "Un an" : d === 30 ? "30 de zile" : "7 zile"}
                </button>
              ))}
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: "Muncitori", value: overview.workers.toLocaleString("ro-RO"), note: `+${added.workers} ${period}` },
                { label: "Firme", value: overview.companies.toLocaleString("ro-RO"), note: `+${added.companies} ${period}` },
                { label: "Abonamente active", value: overview.subscriptions.toLocaleString("ro-RO"), note: `+${added.subscriptions} ${period}` },
                { label: "Venit lunar estimat", value: `${income.toLocaleString("ro-RO")} €`, note: `Basic ${plans.basic} · Premium ${plans.premium}${plans.trial ? ` · în lunile gratuite ${plans.trial}` : ""}` },
              ].map((f) => (
                <div key={f.label} className="flex min-w-0 flex-col rounded-xl border border-white/10 bg-white/5 p-4">
                  <dt className="text-sm text-slate-300">{f.label}</dt>
                  <dd className="mt-auto pt-2">
                    <span className="block text-2xl font-bold sm:text-3xl">{f.value}</span>
                    <span className="mt-1 block text-xs text-slate-300">{f.note}</span>
                  </dd>
                </div>
              ))}
            </dl>
            {overview.test > 0 && <p className="mt-3 text-xs text-slate-400">Conturile TEST ({overview.test}) nu sunt socotite.</p>}
          </section>

          <Offer open={plans.offer} trial={plans.trial} busy={busy} onSet={(open) => run(async () => (await supabase.rpc("admin_set_offer", { p_open: open })).data)} />

          <div className="grid gap-6 md:grid-cols-2">
            <Bars title="Muncitori pe meserii" rows={overview.jobs} />
            <Bars title="Firme pe domenii" rows={overview.fields.map(([code, n]) => [industryName(code, "ro"), n])} />
          </div>

          <section className={cardClass}>
            <h2 className="section-title no-toggle">Ultimele noutăți</h2>
            {overview.recent.length === 0 && <p className="mt-3 text-sm text-slate-300">Încă nimic.</p>}
            <ul className="mt-3 divide-y divide-white/10">
              {overview.recent.map((r, i) => (
                <li key={i} className="flex items-center gap-3 py-3 text-sm">
                  <span className="text-sky-200"><Icon name={RECENT[r.kind].icon} /></span>
                  <span className="min-w-0 flex-1 break-words">{RECENT[r.kind].label}: {r.text}</span>
                  <span className="shrink-0 text-xs text-slate-400">{dateTime(r.at)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [step, setStep] = useState<"loading" | "login" | "code" | "panel">("loading");

  useEffect(() => {
    async function check() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return setStep("login");
      if (data.session.user.app_metadata?.admin !== true) return router.replace("/");
      const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      setStep(level?.currentLevel === "aal2" ? "panel" : "code");
    }
    check();
  }, [router]);

  return (
    <PageShell width={step === "panel" ? "max-w-4xl" : "max-w-md"} wide={step === "login"}>
      {step === "loading" && <p role="status" className="text-center text-slate-300">Se încarcă…</p>}
      {step === "login" && <LoginForm />}
      {step === "code" && <PhoneCode onDone={() => setStep("panel")} />}
      {step === "panel" && <Panel />}
    </PageShell>
  );
}
