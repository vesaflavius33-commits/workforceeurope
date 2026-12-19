"use client";

import { useCallback, useEffect, useState } from "react";
import { useAccountInfo } from "../account";
import { Dropdown } from "../dropdown";
import { Field, PHONE_PATTERN, RequiredMark, TextInput } from "../field";
import { useLanguage, useTexts } from "../i18n";
import { PARTNERS, type PartnerTexts } from "../i18n/partners";
import { IndustryPicker } from "../industry-picker";
import { industryName } from "../industries";
import { SUBSCRIPTION_PRICE_EUR } from "../prices";
import { supabase } from "../supabase";
import { cardClass, inputClass } from "../ui";
import { PartnerAdmin, type AdminData } from "./partner-admin";

// Aceeași limită ca în supabase/parteneriate.sql, care o și aplică.
const FREE = 3;
const PAGE = 20;

type Kind = "caut" | "ofer";
type Contact = { name: string; person: string; phone: string; email: string };
type Status = "pending" | "accepted" | "refused";
type Ad = {
  id: string;
  kind: Kind;
  industry: string;
  city: string;
  opened: boolean;
  request: Status | null;
  title?: string;
  period?: string;
  details?: string;
};
type Received = {
  id: string;
  status: Status;
  city: string;
  fields: string[];
  field: string;
  verified: boolean;
  contact: Contact | null;
};
type MyAd = Omit<Ad, "opened" | "request"> & {
  phone: string;
  email: string;
  removed: boolean;
  requests: Received[];
};
type Sent = { id: string; status: Status; title: string; industry: string; city: string; kind: Kind; contact: Contact | null };
type Overview = { verified: boolean; unlimited: boolean; published: number; opened: number; phone: string };
type ErrorKey = keyof PartnerTexts["errors"];

const box = "rounded-xl border px-4 py-3 text-sm";

function ContactBox({ contact, p }: { contact: Contact; p: PartnerTexts }) {
  return (
    <div className={`${box} border-emerald-300/30 bg-emerald-500/10`}>
      <p className="font-semibold text-emerald-200">{p.connected}</p>
      <p className="mt-2 break-words text-base font-semibold">{contact.name}</p>
      {contact.person && <p className="break-words">{contact.person}</p>}
      <p>
        <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="font-semibold underline">{contact.phone}</a>
      </p>
      <p>
        <a href={`mailto:${contact.email}`} className="break-all font-semibold underline">{contact.email}</a>
      </p>
      <p className="mt-2 text-slate-300">{p.connectedNote}</p>
    </div>
  );
}

function AdCard({
  ad,
  verified,
  children,
}: {
  ad: Pick<Ad, "kind" | "industry" | "city" | "title" | "period" | "details">;
  verified?: boolean;
  children?: React.ReactNode;
}) {
  const language = useLanguage();
  const p = PARTNERS[language];
  const industry = industryName(ad.industry, language);
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-sky-200/30 bg-gradient-to-br from-[#2b4468] to-[#1d3050] p-4 shadow-lg shadow-black/40">
      <div className="flex items-start justify-between gap-2">
        {/* Nedeschis, anunțul arată doar domeniul și orașul. */}
        <h3 className="min-w-0 break-words text-base font-semibold leading-snug">{ad.title ?? industry}</h3>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            ad.kind === "caut"
              ? "border-amber-200/40 bg-amber-200/10 text-amber-100"
              : "border-sky-300/40 bg-sky-400/10 text-sky-100"
          }`}
        >
          {ad.kind === "caut" ? p.seeks : p.offers}
        </span>
      </div>
      {ad.title && <p className="mt-0.5 text-xs text-slate-300">{industry}</p>}
      <p className="mt-3 break-words border-t border-white/10 pt-3 text-sm text-slate-100">
        {[ad.city, ad.period].filter(Boolean).join(" · ")}
      </p>
      {ad.details && <p className="mt-1.5 whitespace-pre-line break-words text-sm text-slate-300">{ad.details}</p>}
      {verified && <p className="mt-1.5 text-sm text-emerald-200">✓ {p.verified}</p>}
      {children && <div className="mt-auto grid gap-3 pt-4">{children}</div>}
    </article>
  );
}

function ContactFields({ phone, email, p }: { phone?: string; email?: string; p: PartnerTexts }) {
  const t = useTexts();
  return (
    <>
      <Field label={p.phone} required>
        <input type="tel" name="phone" required pattern={PHONE_PATTERN} maxLength={40} title={t.phoneHint} autoComplete="tel" defaultValue={phone} className={inputClass} />
      </Field>
      <Field label={t.email} required>
        <input type="email" name="email" required maxLength={120} autoComplete="email" defaultValue={email} className={inputClass} />
      </Field>
    </>
  );
}

export function Partnerships({
  post,
  onSubscribe,
}: {
  // Trimite un pas către server, în numele firmei; null dacă sesiunea a expirat.
  post: (path: string, body: Record<string, unknown>) => Promise<Response | null>;
  onSubscribe: () => void;
}) {
  const t = useTexts();
  const language = useLanguage();
  const p = PARTNERS[language];
  const { admin } = useAccountInfo();
  const [tab, setTab] = useState<"ads" | "mine" | "sent" | "admin">("ads");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [ads, setAds] = useState<Ad[]>([]);
  const [mine, setMine] = useState<MyAd[]>([]);
  const [sent, setSent] = useState<Sent[]>([]);
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [accountEmail, setAccountEmail] = useState("");
  const [error, setError] = useState<ErrorKey | "">("");
  const [busy, setBusy] = useState(false);

  const [kind, setKind] = useState("");
  const [industries, setIndustries] = useState<string[]>([]);
  const [visible, setVisible] = useState(PAGE);
  const [reported, setReported] = useState<string[]>([]);

  const [adding, setAdding] = useState(false);
  const [newKind, setNewKind] = useState<Kind>("caut");
  const [newIndustry, setNewIndustry] = useState<string[]>([]);
  const [editing, setEditing] = useState("");
  const [removing, setRemoving] = useState("");

  const load = useCallback(async () => {
    const [o, a, m, s, v, session] = await Promise.all([
      supabase.rpc("partner_overview"),
      supabase.rpc("partner_list"),
      supabase.rpc("partner_mine"),
      supabase.rpc("partner_sent"),
      admin ? supabase.rpc("partner_admin_list") : null,
      supabase.auth.getSession(),
    ]);
    if (o.error || a.error || m.error || s.error || v?.error || (!o.data && !v?.data)) {
      setError("failed");
      return;
    }
    setOverview(o.data as Overview | null);
    setAds(a.data as Ad[]);
    setMine(m.data as MyAd[]);
    setSent(s.data as Sent[]);
    setAdminData((v?.data as AdminData | null) ?? null);
    setAccountEmail(session.data.session?.user.email ?? "");
  }, [admin]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- datele se cer la deschidere
    load();
  }, [load]);

  // Un pas: îl trimite, arată eroarea dacă este una și reîncarcă datele.
  async function run(step: () => Promise<string | undefined>) {
    setBusy(true);
    setError("");
    const result = await step().catch(() => undefined);
    if (result !== "ok" && result !== "already") {
      setError(result && result in p.errors ? (result as ErrorKey) : "failed");
    }
    await load();
    setBusy(false);
    return result === "ok" || result === "already";
  }
  const rpc = (name: string, args: Record<string, unknown>) =>
    run(async () => (await supabase.rpc(name, args)).data as string);
  const server = (body: Record<string, unknown>) =>
    run(async () => {
      const res = await post("/api/partners", body);
      return (await res?.json())?.result;
    });

  async function publish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const ok = await server({
      action: "publish", kind: newKind, industry: newIndustry[0], title: data.title, city: data.city,
      period: data.period, details: data.details, phone: data.phone, email: data.email,
    });
    if (ok) {
      setAdding(false);
      setNewIndustry([]);
    }
  }

  async function saveContact(e: React.FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (await rpc("partner_edit_contact", { p_ad: id, p_phone: data.get("phone"), p_email: data.get("email") })) {
      setEditing("");
    }
  }

  const heading = (
    <>
      <h2 className="section-title no-toggle">{p.title}</h2>
      <p className="mt-2 text-sm text-slate-300">{p.intro}</p>
    </>
  );
  const verifications = adminData && (
    <PartnerAdmin
      data={adminData}
      busy={busy}
      onVerify={(id) => server({ action: "verify", id })}
      onReport={(id, remove) => rpc("partner_admin_report", { p_ad: id, p_remove: remove })}
    />
  );
  // Administratorul fără firmă are doar verificările.
  if (!overview && verifications) {
    return (
      <div id="parteneriate" className={`${cardClass} mb-6 scroll-mt-4`}>
        {heading}
        {error && <p role="alert" className="mt-4 text-sm text-rose-300">{p.errors[error]}</p>}
        {verifications}
      </div>
    );
  }
  if (!overview) {
    return (
      <div id="parteneriate" className={`${cardClass} mb-6 scroll-mt-4`}>
        {heading}
        <p role="status" className="mt-5 text-slate-300">{error ? p.errors[error] : t.loading}</p>
      </div>
    );
  }

  const waiting = mine.reduce((n, ad) => n + ad.requests.filter((r) => r.status === "pending").length, 0);
  const toCheck = adminData ? adminData.companies.length + adminData.reports.length : 0;
  const tabs = [
    ["ads", p.tabAds, 0],
    ["mine", p.tabMine, waiting],
    ["sent", p.tabSent, 0],
    ...(adminData ? [["admin", "Verificări", toCheck] as const] : []),
  ] as const;
  const shown = ads.filter((ad) => (!kind || ad.kind === kind) && (!industries.length || industries.includes(ad.industry)));
  const canOpen = overview.unlimited || overview.opened < FREE;
  const canPublish = overview.unlimited || overview.published < FREE;
  const liveAds = mine.filter((ad) => !ad.removed);
  const showForm = canPublish && (adding || liveAds.length === 0);

  const freeNote = (text: string, limit: string, free: boolean) =>
    overview.unlimited ? null : free ? (
      <p role="status" className={`${box} border-white/15 bg-white/5 text-center text-slate-200`}>{text}</p>
    ) : (
      <div role="status" className={`${box} border-amber-200/40 bg-amber-200/10 text-center text-amber-50`}>
        <p>{limit}</p>
        <button type="button" onClick={onSubscribe} className="btn btn-primary mt-3 px-5 py-2.5">
          {t.subscribeFor(SUBSCRIPTION_PRICE_EUR)}
        </button>
      </div>
    );

  return (
    <div id="parteneriate" className={`${cardClass} mb-6 scroll-mt-4`}>
      {heading}

      <div className={`mt-5 grid gap-2 ${adminData ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
        {tabs.map(([value, label, count]) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => {
              setTab(value);
              setError("");
            }}
            className={`btn min-w-0 gap-1.5 px-2 py-2.5 text-sm leading-tight max-[359px]:text-xs ${tab === value ? "btn-primary" : "btn-ghost"}`}
          >
            {label}
            {count > 0 && <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">{count}</span>}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-rose-300">{p.errors[error]}</p>}

      {tab === "ads" && (
        <div className="mt-5 grid gap-4">
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <Dropdown
              label={p.filterKind}
              value={kind}
              onChange={(v) => {
                setKind(v);
                setVisible(PAGE);
              }}
              options={[
                { value: "", label: p.kindAll },
                { value: "caut", label: p.kindSeekAll },
                { value: "ofer", label: p.kindOfferAll },
              ]}
            />
            <IndustryPicker
              label={p.industry}
              placeholder={p.allIndustries}
              value={industries}
              onChange={(v) => {
                setIndustries(v);
                setVisible(PAGE);
              }}
            />
          </div>
          {freeNote(p.freeSeen(overview.opened, FREE), p.seenLimit(FREE), canOpen)}
          {shown.length === 0 && <p className="text-slate-300">{p.noAds}</p>}
          <div className="grid gap-4 md:grid-cols-2">
            {shown.slice(0, visible).map((ad) => (
              <AdCard key={ad.id} ad={ad} verified>
                {!ad.opened ? (
                  <button
                    type="button"
                    disabled={busy || !canOpen}
                    onClick={() => rpc("partner_open", { p_ad: ad.id })}
                    className="btn btn-ghost w-full px-5 py-3"
                  >
                    {canOpen ? p.open : p.onlySubscribers}
                  </button>
                ) : (
                  <>
                    {ad.request ? (
                      <p role="status" className={`${box} border-emerald-300/20 bg-emerald-500/10 text-center font-medium text-emerald-100`}>
                        {ad.request === "pending" ? p.requested : ad.request === "refused" ? p.refused : p.connected}
                      </p>
                    ) : (
                      <button type="button" disabled={busy} onClick={() => server({ action: "request", id: ad.id })} className="btn btn-company w-full px-5 py-3">
                        {p.collaborate}
                      </button>
                    )}
                    {ad.request === "accepted" && (
                      <button type="button" onClick={() => setTab("sent")} className="btn btn-ghost w-full px-5 py-2.5 text-sm">{p.tabSent}</button>
                    )}
                    {reported.includes(ad.id) ? (
                      <p role="status" className="text-center text-xs text-slate-300">{p.reported}</p>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          if (await server({ action: "report", id: ad.id })) setReported([...reported, ad.id]);
                        }}
                        className="justify-self-center text-xs text-slate-300 underline underline-offset-2 hover:text-white"
                      >
                        {p.report}
                      </button>
                    )}
                  </>
                )}
              </AdCard>
            ))}
          </div>
          {shown.length > visible && (
            <button type="button" onClick={() => setVisible(visible + PAGE)} className="btn btn-ghost justify-self-center px-5 py-2.5 text-sm">{p.more}</button>
          )}
        </div>
      )}

      {tab === "mine" && (
        <div className="mt-5 grid gap-4">
          {freeNote(p.freePublished(overview.published, FREE), p.publishedLimit(FREE), canPublish)}
          {!overview.unlimited && canPublish && (
            <p className="-mt-2 text-center text-xs text-slate-300">{p.removedCounts(FREE)}</p>
          )}
          {!overview.verified && (
            <p className={`${box} border-amber-200/40 bg-amber-200/10 text-amber-50`}>{p.waiting}</p>
          )}

          {showForm && (
            <form onSubmit={publish} className="grid gap-4">
              <p className="text-sm text-slate-300"><RequiredMark /> {t.requiredFields}</p>
              <div className="grid grid-cols-2 gap-2">
                {(["caut", "ofer"] as const).map((value) => (
                  <button key={value} type="button" aria-pressed={newKind === value} onClick={() => setNewKind(value)} className={`btn px-2 py-2.5 text-sm ${newKind === value ? "btn-primary" : "btn-ghost"}`}>
                    {value === "caut" ? p.seek : p.offer}
                  </button>
                ))}
              </div>
              <Field label={newKind === "caut" ? p.whatSeek : p.whatOffer} required>
                <TextInput name="title" caps="first" required minLength={2} maxLength={80} pattern=".*\S.*\S.*" title={t.minTwoCharacters} placeholder={newKind === "caut" ? p.exampleSeek : p.exampleOffer} />
              </Field>
              <div className="grid items-start gap-4 sm:grid-cols-2">
                <Field label={p.industry} required group>
                  <IndustryPicker single required label={p.industry} placeholder={p.industryChoose} value={newIndustry} onChange={setNewIndustry} />
                </Field>
                <Field label={t.city} required>
                  <TextInput name="city" caps="words" required minLength={2} maxLength={60} pattern=".*\S.*\S.*" title={t.minTwoCharacters} />
                </Field>
              </div>
              <Field label={p.period}>
                <TextInput name="period" caps="first" maxLength={60} placeholder={p.periodExample} />
              </Field>
              <Field label={p.details}>
                <textarea name="details" rows={3} maxLength={300} className={inputClass} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <ContactFields phone={overview.phone} email={accountEmail} p={p} />
              </div>
              <p className="text-sm text-slate-300">{p.formNote}</p>
              <button type="submit" disabled={busy} className="btn btn-company w-full px-5 py-3">{p.publish}</button>
              {liveAds.length > 0 && (
                <button type="button" onClick={() => setAdding(false)} className="btn btn-ghost w-full px-5 py-2.5 text-sm">{p.cancel}</button>
              )}
            </form>
          )}

          {mine.length > 0 && <h3 className="font-semibold">{p.yourAds}</h3>}
          {mine.map((ad) => (
            <div key={ad.id} className="grid items-start gap-3 md:grid-cols-2">
              <AdCard ad={ad}>
                {ad.removed ? (
                  <p className="text-sm text-slate-300">{p.removed}</p>
                ) : editing === ad.id ? (
                  <form onSubmit={(e) => saveContact(e, ad.id)} className="grid gap-3">
                    <ContactFields phone={ad.phone} email={ad.email} p={p} />
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => setEditing("")} className="btn btn-ghost px-3 py-2.5 text-sm">{p.cancel}</button>
                      <button type="submit" disabled={busy} className="btn btn-primary px-3 py-2.5 text-sm">{p.save}</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="rounded-xl bg-black/20 p-3 text-sm">
                      <p className="break-words font-semibold">{ad.phone}</p>
                      <p className="break-all font-semibold">{ad.email}</p>
                      <p className="mt-1 text-xs text-slate-300">{p.contactPrivate}</p>
                    </div>
                    {removing === ad.id ? (
                      <div className="grid gap-2 text-center text-sm">
                        <p>{p.removeSure}{!overview.unlimited && <span className="block text-xs text-slate-300">{p.removedCounts(FREE)}</span>}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <button type="button" onClick={() => setRemoving("")} className="btn btn-ghost px-2 py-2.5 text-sm">{p.cancel}</button>
                          <button type="button" disabled={busy} onClick={() => rpc("partner_remove", { p_ad: ad.id })} className="btn btn-primary px-2 py-2.5 text-sm">{p.remove}</button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => setRemoving(ad.id)} className="btn btn-ghost px-2 py-2.5 text-sm">{p.remove}</button>
                        <button type="button" onClick={() => setEditing(ad.id)} className="btn btn-primary px-2 py-2.5 text-sm">{p.edit}</button>
                      </div>
                    )}
                  </>
                )}
              </AdCard>
              <div className="grid min-w-0 gap-3">
                <h4 className="text-sm font-semibold text-slate-200">{p.received} ({ad.requests.length})</h4>
                {ad.requests.length === 0 && <p className="text-sm text-slate-300">{p.noRequests}</p>}
                {ad.requests.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-white/15 bg-white/5 p-4">
                    <p className="font-semibold">{p.wants}</p>
                    <p className="mt-1 break-words text-sm text-slate-300">
                      {[r.fields.map((id) => industryName(id, language)).join(", ") || r.field, r.city].filter(Boolean).join(" · ")}
                    </p>
                    <p className={`mt-1 text-sm ${r.verified ? "text-emerald-200" : "text-amber-200"}`}>
                      {r.verified ? `✓ ${p.verified}` : p.unverified}
                    </p>
                    <div className="mt-3">
                      {r.status === "pending" ? (
                        <div className="grid grid-cols-2 gap-2">
                          <button type="button" disabled={busy} onClick={() => server({ action: "answer", id: r.id, accept: false })} className="btn btn-ghost px-3 py-2.5">{p.refuse}</button>
                          <button type="button" disabled={busy} onClick={() => server({ action: "answer", id: r.id, accept: true })} className="btn btn-primary px-3 py-2.5">{p.accept}</button>
                        </div>
                      ) : r.contact ? (
                        <ContactBox contact={r.contact} p={p} />
                      ) : (
                        <p role="status" className="text-sm text-slate-300">{p.youRefused}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {!showForm && canPublish && (
            <button type="button" onClick={() => setAdding(true)} className="btn btn-company px-5 py-3">{p.addAnother}</button>
          )}
        </div>
      )}

      {tab === "sent" && (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {sent.length === 0 && <p className="text-slate-300">{p.noSent}</p>}
          {sent.map((r) => (
            <AdCard key={r.id} ad={r}>
              {r.contact ? (
                <ContactBox contact={r.contact} p={p} />
              ) : (
                <p className={`${box} border-white/15 bg-black/20 text-center text-slate-200`}>
                  {r.status === "pending" ? p.pending : p.refused}
                </p>
              )}
            </AdCard>
          ))}
        </div>
      )}

      {tab === "admin" && verifications}
    </div>
  );
}
