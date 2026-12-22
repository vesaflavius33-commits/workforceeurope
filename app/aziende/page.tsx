"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authMessage } from "../auth-message";
import {
  availabilityColor,
  availabilityText,
  type Availability,
  type AvailabilityColor,
} from "../availability";
import { CONTACT_PRICE_EUR } from "../prices";
import { LaunchOffer } from "../plans";
import { FIRST_PAGE, useHash, useHashTarget } from "../account";
import { NON_EU } from "../categories";
import { ChangePassword } from "../change-password";
import { ConfirmationCard } from "../confirmation-card";
import { categoryLabel, useLanguage, useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { splitIndustries } from "../industries";
import { IndustryPicker } from "../industry-picker";
import { supabase } from "../supabase";
import { LoginForm } from "../login-form";
import {
  AccountWelcome,
  MobileOnly,
  cardClass,
  inputClass,
  PageShell,
  primaryButton,
  secondaryButton,
  Icon,
} from "../ui";
import { CompanyFields, CompanyProfile, emptyProfile } from "./company-profile";
import { Partnerships } from "./partnerships";
import { activePlan, isOpen, SubscriptionSection, type Subscription } from "./subscription";
import { JOBS } from "../i18n/jobs";
import { PARTNERS } from "../i18n/partners";
import { PLANS } from "../i18n/plans";
import { TEAM } from "../i18n/team";
import { MESSAGES } from "../i18n/messages";
import { PUBLIC_PROFILE } from "../i18n/public-profile";
import { openSection } from "../back";
import { PUSH } from "../i18n/push";
import { Notifications } from "../notifications";
import { Messages, type ChatStart } from "../messages";
import { OthersActivity } from "./activity";
import { News, type NewPerson } from "./news";
import { TeamSection, type MyTeam } from "./team";
import { ContactForm } from "../contact/contact-content";
import { Field, RequiredMark } from "../field";

type Worker = Availability & {
  id: string;
  field: string;
  city: string;
  experience_years: number;
  available: boolean;
  age: number | null; // doar vârsta, nu și data nașterii
};

const DOT_COLORS: Record<AvailabilityColor, string> = {
  green: "bg-emerald-600 shadow-emerald-400/70",
  yellow: "bg-yellow-300 shadow-yellow-300/70",
  red: "bg-red-500 shadow-red-500/70",
};

// Bulina de disponibilitate; `label` o explică la trecerea cu mouse-ul și pentru cititoarele de ecran.
function AvailabilityDot({ color, label }: { color: AvailabilityColor; label?: string }) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      title={label}
      className={`inline-block size-3.5 shrink-0 rounded-full border-2 border-cream shadow-[0_0_8px] ring-1 ring-ink/40 ${DOT_COLORS[color]}`}
    />
  );
}

type Certificates = { worker_id: string; certificates: string; files: number };

type Contact = { worker_id: string; full_name: string; phone: string };
type WorkerContactRequest = {
  direction: "incoming" | "outgoing";
  profile_kind: "worker" | "company";
  profile_id: string;
  status: "pending" | "accepted" | "declined";
};

// useSearchParams cere o graniță Suspense, altfel pagina nu se poate pregăti dinainte.
export default function AziendePage() {
  return (
    <Suspense fallback={null}>
      <Aziende />
    </Suspense>
  );
}

function Aziende() {
  const t = useTexts();
  const language = useLanguage();
  const contactCopy = PUBLIC_PROFILE[language];
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Message | "">("");
  const [loggedIn, setLoggedIn] = useState(false);
  // De pe prima pagină, „Personal pentru firma ta” vine cu ?nou și deschide direct înregistrarea.
  const searchParams = useSearchParams();
  const wantsNew = searchParams.has("nou");
  const requestedWorker = searchParams.get("worker");
  // Din meniul din stânga se alege ce parte a contului se vede.
  const hash = useHash();
  // Un coleg invitat de o firmă: folosește contul ei, fără plată, echipă și datele firmei.
  const [member, setMember] = useState(false);
  const [team, setTeam] = useState<MyTeam | null>(null);
  const [teamFailed, setTeamFailed] = useState(false);
  // Fără alegere se vede pagina de bun venit; din linkurile de categorii, direct personalul.
  const section = ["datele-firmei", "parola"].includes(hash)
    ? "profil"
    : ["noutati", "personal", "mesaje", "parteneriate", "notificari", "contact-firma", ...(member ? [] : ["abonament", "echipa"])].includes(hash)
      ? hash
      : hash === "personal-ales" || searchParams.has("categorie") // „Personal ales” a fost secțiune separată
        ? "personal"
        : "acasa";
  const [creating, setCreating] = useState(wantsNew);
  const [cameWithNew, setCameWithNew] = useState(wantsNew);
  if (cameWithNew !== wantsNew) {
    setCameWithNew(wantsNew);
    setCreating(wantsNew);
  }
  const [chatStart, setChatStart] = useState<ChatStart | null>(null);
  const [created, setCreated] = useState(false);
  // Pagina rămâne în memorie după ce pleci: la întoarcere arată din nou formularul.
  useEffect(() => () => setCreated(false), []);
  const [busy, setBusy] = useState(false);
  const [company, setCompany] = useState(emptyProfile);
  const [profileReady, setProfileReady] = useState(false);
  // Meniul „Conectat” poate trimite la #personal, #datele-firmei sau #parola.
  useHashTarget(profileReady);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [contacts, setContacts] = useState<Record<string, Contact>>({});
  const [contactRequests, setContactRequests] = useState<Record<string, WorkerContactRequest["status"]> | null>(null);
  const [contactRequestBusy, setContactRequestBusy] = useState("");
  const [contactRequestError, setContactRequestError] = useState<Record<string, string>>({});
  const [requestCode, setRequestCode] = useState("");
  const [requests, setRequests] = useState<Record<string, "sending" | "sent" | "failed">>({});
  const [filter, setFilter] = useState("");
  const [focusWorkerId, setFocusWorkerId] = useState<string | null>(() => requestedWorker);
  const [picked, setPicked] = useState<string[]>([]); // categoriile alese la filtru
  const [categories, setCategories] = useState<Record<string, string>>({});
  const [nonEuIds, setNonEuIds] = useState<Set<string>>(new Set());
  // Ce se vede în „Personal”: lista din UE, cea din afara UE sau oamenii aleși de firmă.
  const [view, setView] = useState<"eu" | "nonEu" | "chosen">("eu");
  const showNonEu = focusWorkerId ? nonEuIds.has(focusWorkerId) : view === "nonEu";
  const activeView = focusWorkerId ? (showNonEu ? "nonEu" : "eu") : view;
  const [certificates, setCertificates] = useState<Record<string, Certificates>>({});
  const [listReady, setListReady] = useState(false);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [opening, setOpening] = useState("");
  const [subMessage, setSubMessage] = useState<Message | "">("");
  // Personalul ales de firmă; null cât nu e încărcat (sau dacă tabelul lipsește).
  const [chosen, setChosen] = useState<Set<string> | null>(null);
  const onlyChosen = view === "chosen" && !!chosen;
  const [removing, setRemoving] = useState(""); // omul pentru care se cere confirmarea scoaterii
  // Câți sunt în total, scris pe butoanele UE / extracomunitari.
  const [counts, setCounts] = useState<{ eu: number; nonEu: number } | null>(null);

  async function signUp() {
    setBusy(true);
    // Profilul se salvează din aceste date la prima autentificare.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { company, language },
        // Prima pagină a site-ului duce apoi contul la „Noutăți”; aici nu se poate pune # (vezi login-form.tsx).
        emailRedirectTo: `${window.location.origin}/`,
      },
    });
    setBusy(false);
    if (error) {
      setStatus(authMessage(error));
    } else if (data.session) {
      setStatus("");
      setLoggedIn(true);
      openSection("noutati");
      loadWorkers();
    } else {
      setCreating(false);
      setStatus("");
      setCreated(true);
    }
  }

  async function loadWorkers() {
    setListReady(false);
    const { data, error } = await supabase.rpc("list_workers");
    if (error) {
      setStatus("workersFailed");
      return;
    }
    const list = (data as Worker[]) ?? [];
    const wanted = new URLSearchParams(window.location.search).get("categorie");
    // Pagina rămâne în memorie: fără resetare, filtrul de la vizita trecută ascunde muncitori.
    setPicked([]);
    setView(wanted === NON_EU ? "nonEu" : "eu");
    setFilter("");
    supabase
      .from("saved_workers")
      .select("worker_id")
      .then(({ data, error }) =>
        setChosen(error ? null : new Set((data ?? []).map((r) => String(r.worker_id))))
      );
    Promise.all([supabase.rpc("worker_counts"), supabase.rpc("non_eu_count")]).then(([eu, nonEu]) => {
      if (eu.error || nonEu.error) return;
      const rows = (eu.data as { total: number }[]) ?? [];
      setCounts({ eu: rows.reduce((sum, r) => sum + Number(r.total), 0), nonEu: Number(nonEu.data) });
    });

    const [contactsRes, categoriesRes, certificatesRes, nonEuRes] = await Promise.all([
      supabase.rpc("list_contacts"),
      supabase.rpc("worker_categories"),
      supabase.rpc("worker_certificates"),
      supabase.rpc("non_eu_workers"),
    ]);
    if (contactsRes.error || categoriesRes.error || nonEuRes.error) {
      setStatus("contactsFailed");
      return;
    }
    // Lista apare doar după ce știm cine este extracomunitar.
    setNonEuIds(new Set((nonEuRes.data as { worker_id: string }[]).map((r) => r.worker_id)));
    setWorkers(list);
    setListReady(true);
    setStatus("");
    const loaded: Record<string, Contact> = {};
    for (const c of contactsRes.data as Contact[]) loaded[c.worker_id] = c;
    setContacts(loaded);
    const certs = (certificatesRes.data as Certificates[]) ?? [];
    setCertificates(Object.fromEntries(certs.map((c) => [c.worker_id, c])));
    const rows = categoriesRes.data as { worker_id: string; category: string }[];
    setCategories(Object.fromEntries(rows.map((r) => [r.worker_id, r.category])));
  }

  // Se cere după ce profilul firmei este salvat: lunile gratuite depind de el.
  async function loadSubscription() {
    const { data, error } = await supabase.rpc("my_subscription");
    if (error) return setSubMessage("contactsFailed");
    const loaded = data as Subscription;
    setSubscription(loaded);
    const paid = new URLSearchParams(window.location.search).has("subscribed");
    setSubMessage(paid && !activePlan(loaded) ? "subscriptionPending" : "");
  }

  async function loadTeam() {
    const { data, error } = await supabase.rpc("my_team");
    setTeamFailed(!!error);
    if (!error) setTeam(data as MyTeam);
    return error ? null : (data as MyTeam);
  }

  async function openAsMember() {
    setMember(true);
    setLoggedIn(true);
    const mine = await loadTeam();
    if (mine?.role !== "member" || !mine.active) return;
    setProfileReady(true);
    loadSubscription();
    loadWorkers();
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      // Aici ajung și muncitorii, din linkul de confirmare primit pe e-mail.
      if (data.session?.user.user_metadata.worker) {
        router.replace(FIRST_PAGE.worker);
      } else if (data.session?.user.app_metadata.company_member === true) {
        openAsMember();
      } else if (data.session) {
        setLoggedIn(true);
        loadWorkers();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- o singură dată, la deschiderea paginii
  }, [router]);

  useEffect(() => {
    if (!focusWorkerId || !listReady || section !== "personal") return;
    document.getElementById(`worker-profile-${focusWorkerId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusWorkerId, listReady, nonEuIds, section, workers]);

  useEffect(() => {
    if (!loggedIn) return;
    let active = true;
    async function refresh() {
      const [requestsResult, contactsResult] = await Promise.all([
        supabase.rpc("my_profile_contact_requests"),
        supabase.rpc("list_contacts"),
      ]);
      if (!active) return;
      if (requestsResult.error || !Array.isArray(requestsResult.data)) {
        setContactRequests(null);
      } else {
        const rows = requestsResult.data as WorkerContactRequest[];
        setContactRequests(Object.fromEntries(rows
          .filter((r) => r.direction === "outgoing" && r.profile_kind === "worker")
          .map((r) => [r.profile_id, r.status])));
      }
      if (contactsResult.error || !Array.isArray(contactsResult.data)) {
        setContacts({});
      } else {
        setContacts(Object.fromEntries((contactsResult.data as Contact[]).map((c) => [c.worker_id, c])));
      }
    }
    void refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 20_000);
    return () => { active = false; clearInterval(timer); };
  }, [loggedIn]);

  // Trimite o cerere către server în numele firmei. Dacă sesiunea nu mai este valabilă,
  // o reînnoiește și încearcă încă o dată; dacă nu se poate, cere conectarea din nou.
  async function postAsCompany(path: string, body: Record<string, unknown>) {
    const send = (accessToken?: string) =>
      fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, language, accessToken }),
      }).catch(() => null);
    const { data } = await supabase.auth.getSession();
    const res = await send(data.session?.access_token);
    if (res?.status !== 401) return res;
    const renewed = await supabase.auth.refreshSession();
    if (renewed.data.session) return send(renewed.data.session.access_token);
    if (renewed.error?.name === "AuthRetryableFetchError") return res; // fără internet: rămâne conectat
    await supabase.auth.signOut({ scope: "local" });
    setStatus("sessionExpired");
    setLoggedIn(false);
    return null;
  }

  // Cererea pentru o persoană extracomunitară pleacă direct de pe site, ca e-mail la contact@.
  async function requestWorker(id: string) {
    setRequests((r) => ({ ...r, [id]: "sending" }));
    const res = await postAsCompany("/api/request-worker", { workerId: id });
    if (!res?.ok) {
      // Codul de lângă mesaj arată unde s-a oprit cererea.
      const json = await res?.json().catch(() => null);
      setRequestCode([res?.status ?? "offline", json?.reason ?? json?.error].filter(Boolean).join(" "));
    }
    setRequests((r) => ({ ...r, [id]: res?.ok ? "sent" : "failed" }));
  }

  // Gratuit sau cu Basic: contactul intră în cele incluse luna aceasta.
  async function openContact(id: string) {
    setOpening(id);
    setStatus("");
    const { data, error } = await supabase.rpc("open_contact", { p_worker: id });
    const { data: list } = await supabase.rpc("list_contacts");
    if (list) setContacts(Object.fromEntries((list as Contact[]).map((c) => [c.worker_id, c])));
    await loadSubscription();
    // La limită, butonul se schimbă singur în plata pentru un contact.
    if (error || !["ok", "limit", "no_plan"].includes(data)) setStatus("contactsFailed");
    setOpening("");
  }

  async function sendWorkerContactRequest(id: string) {
    if (contactRequestBusy) return;
    setContactRequestBusy(id);
    setContactRequestError((old) => ({ ...old, [id]: "" }));
    const { data, error } = await supabase.rpc("staff_contact_request", { p_worker: id });
    if (!error && (data === "ok" || data === "already")) {
      const result = await supabase.rpc("my_profile_contact_requests", { p_kind: "worker", p_profile: id });
      if (!result.error && Array.isArray(result.data)) {
        const request = (result.data as WorkerContactRequest[]).find((r) => r.direction === "outgoing");
        if (request) setContactRequests((old) => ({ ...old, [id]: request.status }));
        else setContactRequestError((old) => ({ ...old, [id]: contactCopy.requestFailed }));
      } else setContactRequestError((old) => ({ ...old, [id]: contactCopy.requestsLoadFailed }));
    } else {
      const text = error ? contactCopy.requestFailed
        : data === "recently_declined" ? contactCopy.requestRecentlyDeclined
          : data === "too_many" ? contactCopy.requestTooMany
            : data === "no_contact" ? contactCopy.requestNoContact
              : data === "gone" || data === "blocked" ? contactCopy.requestUnavailable
                : contactCopy.requestFailed;
      setContactRequestError((old) => ({ ...old, [id]: text }));
    }
    setContactRequestBusy("");
  }

  function openChat(start: ChatStart) {
    setChatStart(start);
    openSection("mesaje");
  }

  async function openStripe(path: string, body: Record<string, unknown>) {
    setStatus("");
    const res = await postAsCompany(path, body);
    if (!res) return setStatus((s) => s || "paymentFailed");
    const json = await res.json().catch(() => ({}));
    if (json.url) {
      window.location.assign(json.url);
    } else {
      setStatus(res.status === 409 ? "alreadySubscribed" : "paymentFailed");
    }
  }

  if (!loggedIn && created) {
    return (
      <ConfirmationCard
        title={t.companyCreated}
        notice={t.confirmCompanyEmail}
        text={t.companyCreatedText}
        href="/"
        linkText={t.backHome}
      />
    );
  }

  if (!loggedIn) {
    if (!creating) {
      return (
        <PageShell width="max-w-md" wide homeLink>
          {status === "sessionExpired" && (
            <p role="alert" className="mb-4 text-center text-amber-950">{t.messages[status]}</p>
          )}
          <LoginForm />
          <Link href="/aziende?nou" className={`${secondaryButton} mt-4 block lg:mx-auto lg:max-w-md`}>{t.createAccount}</Link>
        </PageShell>
      );
    }
    return (
      <PageShell width="max-w-md" wide homeLink>
        <div className="registration-page">
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold leading-tight">
              {t.accountTitle}{" "}
              <span className="text-petrol">
                {t.accountTitleAccent}
              </span>
            </h1>
            <p className="mt-3 text-ink-soft">
              {t.accountIntro}
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              signUp();
            }}
            className="wide-form wide-form-3 grid gap-4 rounded-3xl border border-[#a8c6c0] bg-gradient-to-br from-[#f2f8f6] to-[#e1eeea] p-6 shadow-sm shadow-ink/10"
          >
          <p className="text-sm text-ink-soft">
            <RequiredMark /> {t.requiredFields}
          </p>
          <Field label={t.email} required>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label={t.password} required>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </Field>
          <CompanyFields profile={company} onChange={setCompany} />
          <button type="submit" disabled={busy} className={primaryButton}>
            {t.createAccount}
          </button>
          <Link href="/login" className={`${secondaryButton} text-center`}>{t.haveAccount}</Link>
          {status && (
            <p className="text-center text-sm text-rose-800">{t.messages[status]}</p>
          )}
          </form>
        </div>
        {/* Reclama stă sub formular, ca firma să vadă întâi câmpurile de completat. */}
        <div className="mt-5 empty:hidden">
          <LaunchOffer />
        </div>
      </PageShell>
    );
  }
  const p = PLANS[language];
  const teamTexts = TEAM[language];
  const plan = activePlan(subscription);
  const hasSubscription = isOpen(subscription);
  // Lista din afara UE vine cu orice abonament; contactele, gratuit sau cu Basic, se deschid unul câte unul.
  const subscribed = plan !== null;
  const contactsLeft = Math.max(0, (subscription?.contacts_max ?? 0) - (subscription?.contacts_used ?? 0));

  // „+ Alege”: firma își păstrează oamenii care o interesează în „Personal ales”. Din listă doar se
  // adaugă; se scot numai din „Personal ales”, cu confirmare, ca o apăsare din greșeală să nu șteargă.
  async function setChosenWorker(id: string, keep: boolean) {
    if (!chosen) return;
    const before = chosen;
    const next = new Set(chosen);
    if (keep) next.add(id);
    else next.delete(id);
    setRemoving("");
    setChosen(next);
    const { error } = keep
      ? await supabase.from("saved_workers").insert({ worker_id: id })
      : await supabase.from("saved_workers").delete().eq("worker_id", id);
    if (error) setChosen(before);
  }

  // Telefonul și „Scrie un mesaj” sau, cât contactul nu se vede, cum îl poate deschide firma.
  function contactAction(id: string, field: string) {
    if (!contactRequests) {
      return <p role="status" className="text-sm text-ink-soft">{contactCopy.requestsLoadFailed}</p>;
    }
    const request = contactRequests[id];
    if (request !== "accepted") {
      return (
        <div className="grid gap-2">
          {request === "pending" ? (
            <p role="status" className="text-sm text-ink-soft">{contactCopy.requestSent}</p>
          ) : (
            <>
              {request === "declined" && <p className="text-sm text-ink-soft">{contactCopy.requestDeclined}</p>}
              <button type="button" disabled={!!contactRequestBusy} onClick={() => void sendWorkerContactRequest(id)} className="btn btn-primary w-full px-3 py-2.5">
                {contactRequestBusy === id ? contactCopy.sendingRequest : contactCopy.requestContact}
              </button>
              {contactRequestError[id] && <p role="alert" className="text-sm text-rose-800">{contactRequestError[id]}</p>}
            </>
          )}
        </div>
      );
    }
    return contacts[id] ? (
      <div className="grid gap-2">
        <a
          href={`tel:${contacts[id].phone.replace(/[^\d+]/g, "")}`}
          className="block rounded-xl border border-emerald-700/30 bg-emerald-600/10 px-4 py-2.5 text-center text-base font-semibold text-emerald-800 transition hover:bg-emerald-600/20"
        >
          {contacts[id].phone}
        </a>
        <button
          type="button"
          onClick={() => openChat({ worker: id, name: contacts[id].full_name, about: field })}
          className="btn btn-primary w-full px-4 py-2.5"
        >
          {MESSAGES[language].write}
        </button>
      </div>
    ) : contactsLeft > 0 ? (
      <button
        onClick={() => openContact(id)}
        disabled={opening !== ""}
        className="btn btn-primary w-full px-2 py-3 max-[359px]:text-xs"
      >
        {p.openContact(contactsLeft)}
      </button>
    ) : member ? (
      <p className="rounded-xl border border-ink/15 bg-cream px-3 py-2.5 text-center text-sm text-ink-soft">{teamTexts.ownerUnlocks}</p>
    ) : (
      <button
        onClick={() => openStripe("/api/checkout", { workerId: id })}
        className="btn btn-primary w-full px-2 py-3 max-[359px]:text-xs"
      >
        {t.unlockContact(CONTACT_PRICE_EUR)}
      </button>
    );
  }

  // Din „Noutăți”: lista de oameni, filtrată după meseria celui ales.
  function showPerson(person: NewPerson) {
    setFocusWorkerId(person.id);
    setPicked([]);
    setFilter(person.field);
    setView(person.non_eu ? "nonEu" : "eu");
    openSection("personal");
  }

  function renderWorker(w: Worker) {
    const color = availabilityColor(w);
    const when = availabilityText(t, language, w);
    // O singură bulină pe cartelă: lângă nume sau, cât numele e ascuns, lângă meserie.
    const dot = color && (
      <span className="flex h-[1.375em] shrink-0 items-center">
        <AvailabilityDot color={color} label={when ?? undefined} />
      </span>
    );
    return (
      <div
        id={focusWorkerId === w.id ? `worker-profile-${w.id}` : undefined}
        key={w.id}
        className={`worker-result-card flex h-full min-w-0 flex-col rounded-2xl border bg-gradient-to-br from-[#eaf6f1] to-[#d0e9de] p-4 max-[359px]:p-3 shadow-sm shadow-ink/10 transition hover:border-petrol hover:shadow-md hover:shadow-ink/15 ${
          focusWorkerId === w.id ? "border-2 border-[#d9a632] ring-2 ring-[#ffc629]/40" : "border-[#82baa5]"
        }`}
      >
        {/* Sus: cine este; dedesubt, pe un rând, datele lui. */}
        <div className="flex items-start gap-2">
          {dot}
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-base font-semibold leading-snug text-ink max-[359px]:text-sm">
              {contacts[w.id]?.full_name ?? w.field}
            </h3>
            {contacts[w.id] && (
              <p className="mt-0.5 break-words text-sm font-medium text-petrol">{w.field}</p>
            )}
            <p className="mt-0.5 break-words text-xs text-ink-soft">{categoryLabel(t, language, categories[w.id] ?? "alt")}</p>
          </div>
          {chosen && !onlyChosen && (chosen.has(w.id) ? (
            <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-700/30 bg-emerald-600/10 px-3 py-1 text-xs font-semibold text-emerald-800">
              {t.chosenWorker}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setChosenWorker(w.id, true)}
              className="btn btn-ghost shrink-0 whitespace-nowrap px-3 py-1 text-xs"
            >
              {t.chooseWorker}
            </button>
          ))}
          {onlyChosen && (
            <button
              type="button"
              onClick={() => setRemoving(removing === w.id ? "" : w.id)}
              aria-label={t.removeChosen}
              aria-expanded={removing === w.id}
              title={t.removeChosen}
              className="group -mr-2 -mt-2 grid size-11 shrink-0 place-items-center"
            >
              <span className="grid size-8 place-items-center rounded-full bg-rose-700 text-white transition group-hover:bg-rose-600 [&_svg]:size-4">
                <Icon name="trash" />
              </span>
            </button>
          )}
        </div>
        {onlyChosen && removing === w.id && (
          <div role="group" aria-label={t.removeChosen} className="mt-3 rounded-xl border border-rose-600/40 bg-rose-500/10 p-3">
            <p className="text-sm text-rose-800">{t.removeChosenAsk}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" autoFocus onClick={() => setRemoving("")} className="btn btn-primary px-2 py-2.5 text-sm">
                {t.cancel}
              </button>
              <button type="button" onClick={() => setChosenWorker(w.id, false)} className="btn btn-ghost px-2 py-2.5 text-sm">
                {t.removeChosenYes}
              </button>
            </div>
          </div>
        )}
        <p className="mt-3 border-t border-ink/15 pt-3 text-sm text-ink">
          {[w.city, w.age != null && t.ageYears(w.age)].filter(Boolean).join(" · ")}
          {/* Pe telefon experiența are rândul ei, ca să nu se rupă la mijloc. */}
          <span className="max-sm:hidden"> · </span>
          <span className="max-sm:mt-0.5 max-sm:block">{t.yearsOfExperience(w.experience_years)}</span>
        </p>
        {/* La verde ajunge bulina. La galben se văd zilele sau data; la roșu firma știe, înainte
            să plătească, că omul nu caută acum, dar îi poate face o ofertă. */}
        {(color === "yellow" || color === "red" || w.employed) && (
          <p className="mt-1.5 text-sm text-ink-soft">
            {[color === "yellow" ? when : color === "red" && t.offerAnyway, w.employed && t.hasContract]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
        {certificates[w.id] && (
          <div className="mt-1.5 text-sm text-ink-soft">
            <p className="break-words">
              <span className="font-semibold">{t.declaredCertificates}</span>{" "}
              {certificates[w.id].certificates || t.seeFiles}
              {certificates[w.id].files > 0 && ` · ${t.fileCount(certificates[w.id].files)}`}
            </p>
          </div>
        )}
        <div className="mt-auto pt-4">
          {nonEuIds.has(w.id) ? (
            requests[w.id] === "sent" ? (
              <p className="rounded-xl border border-emerald-700/30 bg-emerald-600/10 px-4 py-3 text-center text-sm font-medium text-emerald-800">{t.requestSent}</p>
            ) : (
              <>
                <button
                  onClick={() => requestWorker(w.id)}
                  disabled={requests[w.id] === "sending"}
                  className="btn btn-primary w-full px-5 py-3 disabled:opacity-60"
                >
                  {requests[w.id] === "sending" ? t.requestSending : t.requestWorker}
                </button>
                {requests[w.id] === "failed" && (
                  <p role="alert" className="mt-2 text-sm text-rose-800">
                    {t.requestFailed} <span className="whitespace-nowrap text-xs opacity-80">({requestCode})</span>
                  </p>
                )}
              </>
            )
          ) : (
            contactAction(w.id, w.field)
          )}
        </div>
      </div>
    );
  }

  const chosenWorkers = chosen ? workers.filter((w) => chosen.has(w.id)) : [];
  const views = [
    { key: "eu", short: t.euWorkersShort, label: t.euWorkers, count: counts?.eu },
    { key: "nonEu", short: t.nonEuWorkersShort, label: t.nonEuWorkers, count: counts?.nonEu },
    ...(chosen ? [{ key: "chosen", short: t.chosenShort, label: t.chosenSection, count: chosenWorkers.length } as const] : []),
  ] as const;
  // Câte persoane are fiecare categorie în lista aleasă (UE sau extracomunitari).
  const inList = workers.filter((w) => nonEuIds.has(w.id) === showNonEu && (subscribed || !showNonEu));
  const industriesOf = (w: Worker) => splitIndustries(categories[w.id] ?? "alt");
  const perCategory = (key: string) => inList.filter((w) => industriesOf(w).includes(key)).length;

  const shown = workers.filter(
    (w) =>
      (!focusWorkerId || w.id === focusWorkerId) &&
      nonEuIds.has(w.id) === showNonEu &&
      (subscribed || !showNonEu) &&
      (focusWorkerId || w.field.toLowerCase().includes(filter.toLowerCase())) &&
      (focusWorkerId || picked.length === 0 || industriesOf(w).some((id) => picked.includes(id)))
  );

  return (
    <PageShell
      homeLink
      width="max-w-4xl"
    >
      {member && !profileReady && (
        <div className={`${cardClass} mb-6`}>
          {team ? (
            <>
              <h1 className="text-xl font-bold">{teamTexts.noAccessTitle}</h1>
              <p className="mt-3 text-ink-soft">{teamTexts.noAccess}</p>
            </>
          ) : (
            <p role="status" className="text-ink-soft">{teamFailed ? teamTexts.errors.failed : t.loading}</p>
          )}
        </div>
      )}
      {member && team?.role === "member" && (section === "profil" || !profileReady) && (
        <div id="datele-firmei" className={`${cardClass} mb-6 scroll-mt-4`}>
          <h2 className="section-title no-toggle">{teamTexts.account}</h2>
          <p className="mt-4 break-words text-lg font-semibold">{team.name}</p>
          <p className="mt-1 break-words text-ink-soft">{teamTexts.member(team.company)}</p>
          <p className="mt-2 text-sm text-ink-soft">{teamTexts.named}</p>
          <div className="mt-6 border-t border-ink/15 pt-4"><ChangePassword nested /></div>
        </div>
      )}

      {/* Abonamentul activ: un semn mic în chenarul „Profilul firmei”. */}
      {!member && (
      <div className={profileReady && section !== "profil" ? "hidden" : ""}>
      <CompanyProfile
        post={postAsCompany}
        onReady={() => {
          setProfileReady(true);
          loadSubscription();
          loadTeam();
        }}
        badge={
          // Abonamentul, mereu la vedere sub „Profilul firmei”: activ, neplătit sau de făcut.
          <div className="flex flex-wrap items-center gap-3">
            {plan ? (
              <span className="rounded-full border border-emerald-700/30 bg-emerald-600/15 px-3 py-1 text-xs font-semibold text-emerald-800">
                ✓ {t.subscriptionActiveShort}: {p.names[plan]}
              </span>
            ) : hasSubscription ? (
              <span className="rounded-full border border-amber-600/40 bg-sun/25 px-3 py-1 text-xs font-semibold text-amber-950">
                ⚠ {t.subscriptionUnpaidShort}
              </span>
            ) : null}
            <Link href="/aziende#abonament" className="btn btn-primary px-4 py-1.5 text-xs">
              {p.seePlans}
            </Link>
            {hasSubscription && (
              <button
                onClick={() => openStripe("/api/portal", {})}
                className="text-xs text-ink-soft underline underline-offset-2 transition hover:text-ink"
              >
                {t.manageSubscription}
              </button>
            )}
          </div>
        }
      >
        <ChangePassword nested />
      </CompanyProfile>
      </div>
      )}

      {profileReady && (
        <>
          {section === "acasa" && (
            <div className="hidden lg:block">
            <AccountWelcome
              title={t.companyWelcomeTitle}
              intro={member && team?.role === "member" ? teamTexts.member(team.company) : t.companyWelcomeIntro}
              tiles={[
                { href: "#noutati", icon: "news", label: JOBS[language].menu, text: JOBS[language].tileCompany },
                { href: "#personal", icon: "search", label: t.findStaffSection, text: t.tileFindStaff },
                { href: "#mesaje", icon: "chat", label: MESSAGES[language].menu, text: MESSAGES[language].tileCompany },
                ...(member && team?.role === "member" && !team.partners
                  ? []
                  : [{ href: "#parteneriate", icon: "partners", label: PARTNERS[language].menu, text: PARTNERS[language].tile } as const]),
                ...(member
                  ? [{ href: "#datele-firmei", icon: "user", label: teamTexts.account, text: teamTexts.accountTile } as const]
                  : ([
                      { href: "#echipa", icon: "team", label: teamTexts.menu, text: teamTexts.tile },
                      { href: "#abonament", icon: "key", label: p.menu, text: p.tile },
                      { href: "#datele-firmei", icon: "building", label: t.companyProfile, text: t.tileProfile },
                    ] as const)),
                { href: "#notificari", icon: "bell", label: PUSH[language].menu, text: PUSH[language].tile },
                { href: "#contact-firma", icon: "mail", label: t.contactSection, text: t.tileContact },
              ]}
            />
            </div>
          )}
          {section === "acasa" && (
            <MobileOnly>
              <News
                post={postAsCompany}
                member={member}
                partners={team?.role !== "member" || team.partners}
                opened={Object.keys(contacts).length}
                contactAction={contactAction}
                onPerson={showPerson}
                onWrite={openChat}
              />
            </MobileOnly>
          )}
          {/* Ca „Profilul firmei”: secțiuni care se deschid cu un clic. */}
          {section === "personal" && (
          <div id="personal" className={`${cardClass} mb-6 scroll-mt-4`}>
            <div>
              {/* Fără titlu: numele secțiunii este în bara de navigare, iar câți oameni sunt se vede pe butoane. */}
              <h2 className="sr-only">{t.findStaffSection}</h2>
              <div>
              {/* Aceeași secțiune: toți oamenii, pe cele două liste, și cei aleși de firmă. */}
              <div className={`mb-3 grid gap-2 sm:mb-5 ${chosen ? "grid-cols-3" : "grid-cols-2"}`}>
                {views.map((v) => (
                  <button
                    key={v.key}
                    aria-pressed={activeView === v.key}
                    onClick={() => {
                      setFocusWorkerId(null);
                      setView(v.key);
                    }}
                    aria-label={v.label}
                    className={`btn whitespace-nowrap px-1.5 py-2 text-sm max-sm:flex-col max-sm:gap-0.5 max-sm:rounded-2xl sm:px-4 sm:py-3 sm:text-base ${
                      activeView === v.key ? "btn-primary" : "btn-ghost"
                    }`}
                  >
                    <span className="xl:hidden">{v.short}</span>
                    <span className="max-xl:hidden">{v.label}</span>
                    {v.count != null && (
                      <span className="rounded-full bg-current/15 px-2 py-0.5 text-xs font-bold tabular-nums sm:px-2.5 sm:text-sm">{v.count}</span>
                    )}
                  </button>
                ))}
              </div>

              {/* Nu se vede pe ecran; îl aud cei care folosesc un cititor de ecran. */}
              <h1 className="sr-only">{t.availableWorkers}</h1>

              {!onlyChosen && (
              <>
              <div className="mb-2.5 sm:mb-3">
                <IndustryPicker
                  label={t.category}
                  placeholder={`${t.allCategories} (${inList.length})`}
                  value={picked}
                  onChange={(value) => {
                    setFocusWorkerId(null);
                    setPicked(value);
                  }}
                  count={perCategory}
                />
              </div>

              <input
                placeholder={t.searchTrade}
                value={filter}
                onChange={(e) => {
                  setFocusWorkerId(null);
                  setFilter(e.target.value);
                }}
                className={inputClass + " mb-3"}
              />
              </>
              )}
              {status && <p className="mb-4 text-rose-800">{t.messages[status]}</p>}

              {subscription && plan !== "premium" && !showNonEu && !onlyChosen && (
                <p className="mb-6 text-sm text-ink-soft">
                  {subscription.contacts_max ? p.contactsUsed(subscription.contacts_used, subscription.contacts_max) : p.freeWaiting}
                </p>
              )}
              {showNonEu && (
                <div className="mb-6 text-sm text-ink-soft">
                  <p>{subscribed ? p.nonEuNote : t.nonEuIntro}</p>
                  {subscription && !subscribed && !member && (
                    <Link href="/aziende#abonament" className="btn btn-primary mt-3 px-5 py-2.5">{p.seePlans}</Link>
                  )}
                </div>
              )}

              {/* Lista se derulează împreună cu pagina. */}
              <div className="worker-scroll grid grid-cols-1 gap-3">
                {onlyChosen && chosenWorkers.length === 0 && <p className="text-ink-soft">{t.chosenEmpty}</p>}
                {!onlyChosen && listReady && shown.length === 0 && (subscribed || !showNonEu) && (
                  <div>
                    <p className="text-ink-soft">{t.noWorkers}</p>
                    {(picked.length > 0 || filter || focusWorkerId) && (
                      <button
                        onClick={() => {
                          setFocusWorkerId(null);
                          setPicked([]);
                          setFilter("");
                        }}
                        className="btn btn-ghost mt-3 px-4 py-2"
                      >
                        {t.showAllWorkers}
                      </button>
                    )}
                  </div>
                )}
                {(onlyChosen ? chosenWorkers : shown).map(renderWorker)}
              </div>

              {/* Ce înseamnă bulinele de pe cartele. */}
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft max-lg:text-cream sm:justify-center">
                <li className="flex items-center gap-2">
                  <AvailabilityDot color="green" /> {t.availableNow}
                </li>
                {/* Pe telefon rândul lung trece ultimul, ca legenda să ocupe doar două rânduri. */}
                <li className="flex items-center gap-2 max-sm:order-last">
                  <AvailabilityDot color="yellow" /> {t.availableLater}
                </li>
                <li className="flex items-center gap-2">
                  <AvailabilityDot color="red" /> {t.notAvailable}
                </li>
              </ul>
              </div>
            </div>
          </div>
          )}

          {section === "noutati" && (
            <News
              post={postAsCompany}
              member={member}
              partners={team?.role !== "member" || team.partners}
              opened={Object.keys(contacts).length}
              contactAction={contactAction}
              onPerson={showPerson}
              onWrite={openChat}
            />
          )}

          {section === "mesaje" && (
            <Messages post={postAsCompany} role="company" start={chatStart} onLeave={() => setChatStart(null)} contactAction={contactAction} />
          )}

          {section === "parteneriate" && (
            team?.role === "member" && !team.partners ? (
              <div id="parteneriate" className={`${cardClass} mb-6 scroll-mt-4`}>
                <h2 className="sr-only">{PARTNERS[language].menu}</h2>
                <p className="text-ink-soft">{teamTexts.noPartners}</p>
              </div>
            ) : (
              <Partnerships post={postAsCompany} member={member} onWrite={openChat} />
            )
          )}

          {section === "echipa" && (
            team?.role === "owner" ? (
              <>
                <TeamSection team={team} reload={async () => void (await loadTeam())} post={postAsCompany} />
                <OthersActivity key={team.members.map((m) => m.id).join()} />
              </>
            ) : (
              <div id="echipa" className={`${cardClass} mb-6 scroll-mt-4`}>
                <h2 className="section-title no-toggle">{teamTexts.menu}</h2>
                <p role="status" className="mt-4 text-ink-soft">{teamFailed || team ? teamTexts.errors.failed : t.loading}</p>
              </div>
            )
          )}

          {section === "abonament" && (
            <SubscriptionSection subscription={subscription} error={subMessage || status} openStripe={openStripe} />
          )}

          {section === "notificari" && <Notifications role="company" />}

          {section === "contact-firma" && (
          <div id="contact-firma" className={`${cardClass} mb-6 scroll-mt-4`}>
            <h2 className="section-title no-toggle">{t.contactSection}</h2>
            <div className="mt-5">
              <ContactForm defaultWho="firma" />
            </div>
          </div>
          )}

        </>
      )}
    </PageShell>
  );
}