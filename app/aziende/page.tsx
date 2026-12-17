"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { AuthError } from "@supabase/supabase-js";
import { CONTACT_PRICE_RON, SUBSCRIPTION_PRICE_RON } from "../prices";
import { CATEGORIES, NON_EU } from "../categories";
import { CONTACT_EMAIL } from "../contact";
import { categoryLabel, LanguageSwitcher, useLanguage, useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { supabase } from "../supabase";
import { Footer, inputClass, Logo, primaryButton, secondaryButton } from "../ui";
import { CompanyFields, CompanyProfile, emptyProfile } from "./company-profile";

type Worker = {
  id: string;
  field: string;
  city: string;
  experience_years: number;
  available: boolean;
};

type Certificates = { worker_id: string; certificates: string; files: number };

type Contact = { worker_id: string; full_name: string; phone: string };

const bgStyle = {
  backgroundImage:
    "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('/sfondo.jpg')",
};

function authMessage(error: AuthError): Message {
  switch (error.code) {
    case "invalid_credentials":
      return "wrongLogin";
    case "email_not_confirmed":
      return "emailNotConfirmed";
    case "user_already_exists":
    case "email_exists":
      return "accountExists";
    case "weak_password":
      return "weakPassword";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "tooManyAttempts";
    default:
      console.error("Auth error:", error.code, error.message);
      return "authFailed";
  }
}

export default function Aziende() {
  const t = useTexts();
  const language = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Message | "">("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [company, setCompany] = useState(emptyProfile);
  const [profileReady, setProfileReady] = useState(false);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [contacts, setContacts] = useState<Record<string, Contact>>({});
  const [filter, setFilter] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<Record<string, string>>({});
  const [nonEuIds, setNonEuIds] = useState<Set<string>>(new Set());
  const [showNonEu, setShowNonEu] = useState(false);
  const [certificates, setCertificates] = useState<Record<string, Certificates>>({});
  const [certificateUrls, setCertificateUrls] = useState<Record<string, string[]>>({});
  const [subStatus, setSubStatus] = useState<string | null>(null);

  async function signUp() {
    setBusy(true);
    // Profilul se salvează din aceste date la prima autentificare.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { company } },
    });
    setBusy(false);
    if (error) {
      setStatus(authMessage(error));
    } else if (data.session) {
      setStatus("");
      setLoggedIn(true);
      loadWorkers();
    } else {
      setCreating(false);
      setStatus("accountCreated");
    }
  }

  async function loadWorkers() {
    const { data, error } = await supabase.rpc("list_workers");
    if (error) {
      setStatus("workersFailed");
      return;
    }
    const list = (data as Worker[]) ?? [];
    const params = new URLSearchParams(window.location.search);
    const wanted = params.get("categorie");
    if (CATEGORIES.some((key) => key === wanted)) setCategory(wanted!);
    if (wanted === NON_EU) setShowNonEu(true);

    const [contactsRes, subRes, categoriesRes, certificatesRes, nonEuRes] = await Promise.all([
      supabase.rpc("list_contacts"),
      supabase.rpc("my_subscription_status"),
      supabase.rpc("worker_categories"),
      supabase.rpc("worker_certificates"),
      supabase.rpc("non_eu_workers"),
    ]);
    if (contactsRes.error || subRes.error || categoriesRes.error || nonEuRes.error) {
      setStatus("contactsFailed");
      return;
    }
    // Lista apare doar după ce știm cine este extracomunitar.
    setNonEuIds(new Set((nonEuRes.data as { worker_id: string }[]).map((r) => r.worker_id)));
    setWorkers(list);
    const loaded: Record<string, Contact> = {};
    for (const c of contactsRes.data as Contact[]) loaded[c.worker_id] = c;
    setContacts(loaded);
    setSubStatus(subRes.data);
    const certs = (certificatesRes.data as Certificates[]) ?? [];
    setCertificates(Object.fromEntries(certs.map((c) => [c.worker_id, c])));
    const rows = categoriesRes.data as { worker_id: string; category: string }[];
    setCategories(Object.fromEntries(rows.map((r) => [r.worker_id, r.category])));
    if (params.has("subscribed") && subRes.data !== "active") {
      setStatus("subscriptionPending");
    }
  }

  async function signIn() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);
    if (error) {
      setStatus(authMessage(error));
    } else {
      setStatus("");
      setLoggedIn(true);
      loadWorkers();
    }
  }
  async function signOut() {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setWorkers([]);
    setContacts({});
    setCertificates({});
    setCertificateUrls({});
    setSubStatus(null);
    setProfileReady(false);
    setCompany(emptyProfile);
    setPassword("");
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setLoggedIn(true);
        loadWorkers();
      }
    });
  }, []);

  async function openStripe(path: string, body: Record<string, string>) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, language, accessToken: token }),
    });
    const json = await res.json().catch(() => ({}));
    if (json.url) {
      window.location.assign(json.url);
    } else {
      setStatus(res.status === 409 ? "alreadySubscribed" : "paymentFailed");
    }
  }

  async function showCertificates(id: string) {
    const { data } = await supabase.auth.getSession();
    const res = await fetch("/api/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workerId: id, accessToken: data.session?.access_token }),
    });
    const json = await res.json().catch(() => ({}));
    if (json.urls) setCertificateUrls((all) => ({ ...all, [id]: json.urls }));
    else setStatus("certificatesFailed");
  }

  if (!loggedIn) {
    return (
      <main
        className="min-h-screen bg-cover bg-center px-4 py-8 text-white"
        style={bgStyle}
      >
        <div className="mx-auto max-w-md">
          <header className="mb-10 flex flex-wrap items-center justify-between gap-3">
            <Logo />
            <div className="flex flex-wrap items-center gap-3">
              <LanguageSwitcher />
              <Link
                href="/inregistrare"
                className="rounded-full bg-gradient-to-r from-violet-500 to-sky-500 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.03]"
              >
                {t.forWorkers}
              </Link>
            </div>
          </header>

          <div className="mb-8 text-center">
            <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-sm text-violet-200">
              {t.forCompanies}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight">
              {t.accountTitle}{" "}
              <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
                {t.accountTitleAccent}
              </span>
            </h1>
            <p className="mt-3 text-slate-300">
              {t.accountIntro}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (creating) signUp();
              else signIn();
            }}
            className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur"
          >
            <input
              type="email"
              required
              autoComplete="email"
              placeholder={t.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
            <input
              type="password"
              required
              minLength={6}
              autoComplete={creating ? "new-password" : "current-password"}
              placeholder={t.password}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
            {creating && (
              <CompanyFields profile={company} onChange={setCompany} />
            )}
            <button type="submit" disabled={busy} className={primaryButton}>
              {creating ? t.createAccount : t.signIn}
            </button>
            <button
              type="button"
              onClick={() => {
                setCreating(!creating);
                setStatus("");
              }}
              className={secondaryButton}
            >
              {creating ? t.haveAccount : t.createAccount}
            </button>
            {status && (
              <p className="text-center text-sm text-rose-300">{t.messages[status]}</p>
            )}
          </form>

          <Footer />
        </div>
      </main>
    );
  }
  const hasSubscription =
    subStatus !== null &&
    !["canceled", "incomplete_expired"].includes(subStatus);
  const subscribed = subStatus === "active" || subStatus === "trialing";
  const shown = workers.filter(
    (w) =>
      nonEuIds.has(w.id) === showNonEu &&
      (subscribed || !showNonEu) &&
      w.field.toLowerCase().includes(filter.toLowerCase()) &&
      (!category || (categories[w.id] ?? "altele") === category)
  );

  return (
    <main
      className="min-h-screen bg-cover bg-center px-4 py-8 text-white"
      style={bgStyle}
    >
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Logo />
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitcher />
            <button
              onClick={signOut}
              className="rounded-full border border-white/20 px-4 py-1.5 text-sm transition hover:bg-white/10"
            >
              {t.signOut}
            </button>
          </div>
        </header>

        <CompanyProfile onReady={() => setProfileReady(true)} />

        {profileReady && (
          <>
            <h1 className="mb-6 text-3xl font-bold">{t.availableWorkers}</h1>

            <div className="mb-4 grid gap-2 sm:grid-cols-2">
              {[false, true].map((nonEu) => (
                <button
                  key={String(nonEu)}
                  aria-pressed={showNonEu === nonEu}
                  onClick={() => setShowNonEu(nonEu)}
                  className={`rounded-xl border px-4 py-3 font-semibold transition ${
                    showNonEu === nonEu
                      ? "border-transparent bg-gradient-to-r from-violet-500 to-sky-500"
                      : "border-white/20 bg-black/30 hover:bg-white/10"
                  }`}
                >
                  {nonEu ? t.nonEuWorkers : t.euWorkers}
                </button>
              ))}
            </div>

            <select
              aria-label={t.category}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass + " mb-4"}
            >
              <option value="" className="text-black">{t.allCategories}</option>
              {CATEGORIES.map((key) => (
                <option key={key} value={key} className="text-black">{t.categories[key].label}</option>
              ))}
            </select>

            <input
              placeholder={t.searchTrade}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className={inputClass + " mb-6"}
            />
            {status && <p className="mb-4 text-rose-300">{t.messages[status]}</p>}

            <div className="mb-6 rounded-2xl border border-violet-400/30 bg-violet-500/10 p-5 backdrop-blur">
              {showNonEu && (
                <p className={subscribed ? "" : "mb-4"}>{t.nonEuIntro}</p>
              )}
              {showNonEu && subscribed ? null : hasSubscription ? (
                <>
                  <p className="font-semibold">
                    {subscribed ? t.subscriptionActive : t.subscriptionUnpaid}
                  </p>
                  <button
                    onClick={() => openStripe("/api/portal", {})}
                    className="mt-3 rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
                  >
                    {t.manageSubscription}
                  </button>
                </>
              ) : (
                <>
                  <p className="font-semibold">
                    {t.subscriptionPrice(SUBSCRIPTION_PRICE_RON)}
                  </p>
                  <p className="mt-1 text-sm text-slate-300">{t.subscriptionIntro}</p>
                  <button
                    onClick={() => openStripe("/api/checkout", { plan: "monthly" })}
                    className="mt-3 rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-2 font-semibold text-white shadow-lg transition hover:scale-[1.02]"
                  >
                    {t.subscribe}
                  </button>
                </>
              )}
            </div>

            <div className="grid gap-4">
              {shown.length === 0 && (subscribed || !showNonEu) && (
                <p className="text-slate-300">{t.noWorkers}</p>
              )}
              {shown.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-violet-500/20 px-3 py-1 text-sm font-semibold text-violet-200">
                      {w.field}
                    </span>
                    <span className="text-slate-300">{w.city}</span>
                    <span className="text-slate-400">
                      · {categoryLabel(t, categories[w.id] ?? "altele")}
                    </span>
                    <span className="text-slate-400">
                      · {t.yearsOfExperience(w.experience_years)}
                    </span>
                  </div>
                  {certificates[w.id] && (
                    <div className="mt-3 text-sm text-slate-200">
                      <p className="break-words">
                        <span className="font-semibold">{t.declaredCertificates}</span>{" "}
                        {certificates[w.id].certificates || t.seeFiles}
                        {certificates[w.id].files > 0 && ` · ${t.fileCount(certificates[w.id].files)}`}
                      </p>
                      {certificates[w.id].files > 0 &&
                        contacts[w.id] &&
                        (certificateUrls[w.id] ? (
                          <p className="mt-2 flex flex-wrap gap-3">
                            {certificateUrls[w.id].map((url, i) => (
                              <a
                                key={url}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-violet-300 underline"
                              >
                                {t.certificate} {i + 1}
                              </a>
                            ))}
                          </p>
                        ) : (
                          <button
                            onClick={() => showCertificates(w.id)}
                            className="mt-2 rounded-xl border border-white/20 px-4 py-2 font-semibold transition hover:bg-white/10"
                          >
                            {t.viewCertificates}
                          </button>
                        ))}
                    </div>
                  )}
                  <div className="mt-4">
                    {showNonEu ? (
                      <a
                        href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                          `${t.requestSubject}: ${w.field}, ${w.city} (${w.id})`
                        )}`}
                        className="inline-block rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-2 font-semibold text-white shadow-lg transition hover:scale-[1.02]"
                      >
                        {t.requestWorker}
                      </a>
                    ) : contacts[w.id] ? (
                      <div className="rounded-xl bg-emerald-500/10 px-4 py-3 text-emerald-200">
                        <div className="font-semibold">{contacts[w.id].full_name}</div>
                        <div>{contacts[w.id].phone}</div>
                      </div>
                    ) : (
                      <button
                        onClick={() => openStripe("/api/checkout", { workerId: w.id })}
                        className="rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-2 font-semibold text-white shadow-lg transition hover:scale-[1.02]"
                      >
                        {t.unlockContact(CONTACT_PRICE_RON)}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <Footer />
      </div>
    </main>
  );
}