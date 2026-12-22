"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAccountInfo } from "../account";
import { Dropdown } from "../dropdown";
import { Field, PHONE_PATTERN, RequiredMark, TextInput } from "../field";
import { useLanguage, useTexts } from "../i18n";
import { PARTNERS, type PartnerTexts } from "../i18n/partners";
import { PLANS } from "../i18n/plans";
import { MESSAGES } from "../i18n/messages";
import { TEAM } from "../i18n/team";
import type { ChatStart } from "../messages";
import { IndustryPicker } from "../industry-picker";
import { industryName } from "../industries";
import { supabase } from "../supabase";
import { cardClass, inputClass } from "../ui";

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
  company?: string | null; // doar când amândouă firmele au abonament
  slow?: boolean; // firma nu are abonament: nu poate răspunde încă
};
type Received = {
  id: string;
  status: Status;
  city: string;
  fields: string[];
  field: string;
  verified: boolean;
  contact: Contact | null;
  locked?: boolean; // fără abonament se vede doar că cineva a scris
};
type MyAd = Omit<Ad, "opened" | "request"> & {
  phone: string;
  email: string;
  by: string | null; // colegul care l-a publicat; null = contul principal
  removed: boolean;
  requests: Received[];
};
type Sent = { id: string; status: Status; title: string; industry: string; city: string; kind: Kind; by: string | null; slow: boolean; late: boolean; contact: Contact | null };
// Cu Basic (monthly): 5 deschise (max) și 5 publicate (publish_max) pe lună. Fără abonament: niciunul deschis, unul publicat, în total.
type Overview = { verified: boolean; unlimited: boolean; monthly: boolean; max: number; publish_max: number; published: number; opened: number; phone: string };
type ErrorKey = keyof PartnerTexts["errors"];

const box = "rounded-xl border px-4 py-3 text-sm";

function ContactBox({ contact, p, onWrite }: { contact: Contact; p: PartnerTexts; onWrite: () => void }) {
  const language = useLanguage();
  return (
    <div className={`${box} border-emerald-700/30 bg-emerald-600/10`}>
      <p className="font-semibold text-emerald-800">{p.connected}</p>
      <p className="mt-2 break-words text-base font-semibold">{contact.name}</p>
      {contact.person && <p className="break-words">{contact.person}</p>}
      <p>
        <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="font-semibold underline">{contact.phone}</a>
      </p>
      <p>
        <a href={`mailto:${contact.email}`} className="break-all font-semibold underline">{contact.email}</a>
      </p>
      <p className="mt-2 text-ink-soft">{p.connectedNote}</p>
      <button type="button" onClick={onWrite} className="btn btn-primary mt-3 w-full px-4 py-2.5">{MESSAGES[language].write}</button>
    </div>
  );
}

function AdCard({
  ad,
  verified,
  by,
  company,
  children,
}: {
  by?: string | null;
  company?: string | null;
  ad: Pick<Ad, "kind" | "industry" | "city" | "title" | "period" | "details">;
  verified?: boolean;
  children?: React.ReactNode;
}) {
  const language = useLanguage();
  const p = PARTNERS[language];
  const industry = industryName(ad.industry, language);
  return (
    <article className="partnership-card flex min-w-0 flex-col rounded-2xl border border-[#dfbe74] bg-gradient-to-br from-[#fff8e6] to-[#f8e7b8] p-4 shadow-sm shadow-ink/10">
      <div className="flex items-start justify-between gap-2">
        {/* Nedeschis, anunțul arată doar domeniul și orașul. */}
        <h3 className="min-w-0 break-words text-base font-semibold leading-snug">{ad.title ?? industry}</h3>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            ad.kind === "caut"
              ? "border-amber-600/40 bg-sun/25 text-amber-950"
              : "border-petrol/40 bg-mint/40 text-petrol"
          }`}
        >
          {ad.kind === "caut" ? p.seeks : p.offers}
        </span>
      </div>
      {ad.title && <p className="mt-0.5 text-xs text-ink-soft">{industry}</p>}
      <p className="mt-3 break-words border-t border-ink/15 pt-3 text-sm text-ink">
        {[ad.city, ad.period].filter(Boolean).join(" · ")}
      </p>
      {ad.details && <p className="mt-1.5 whitespace-pre-line break-words text-sm text-ink-soft">{ad.details}</p>}
      {by && <p className="mt-1.5 break-words text-sm text-ink-soft">{TEAM[language].by(by)}</p>}
      {company && <p className="mt-2 break-words font-semibold text-ink">{company}</p>}
      {verified && <p className="mt-1.5 text-sm text-emerald-800">✓ {p.verified}</p>}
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
  member = false,
  onWrite,
  embedded = false,
}: {
  onWrite: (start: ChatStart) => void;
  member?: boolean; // un coleg: abonamentul îl alege doar contul principal
  embedded?: boolean; // afișează doar anunțurile proprii în pagina „Noutăți”
  // Trimite un pas către server, în numele firmei; null dacă sesiunea a expirat.
  post: (path: string, body: Record<string, unknown>) => Promise<Response | null>;
}) {
  const t = useTexts();
  const language = useLanguage();
  const p = PARTNERS[language];
  const { admin } = useAccountInfo();
  const [tab, setTab] = useState<"ads" | "mine" | "sent">(embedded ? "mine" : "ads");
  const [overview, setOverview] = useState<Overview | null>(null); // null și pentru un cont fără firmă
  const [loaded, setLoaded] = useState(false);
  const [ads, setAds] = useState<Ad[]>([]);
  const [mine, setMine] = useState<MyAd[]>([]);
  const [sent, setSent] = useState<Sent[]>([]);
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
    const [o, a, m, s, session] = await Promise.all([
      supabase.rpc("partner_overview"),
      supabase.rpc("partner_list"),
      supabase.rpc("partner_mine"),
      supabase.rpc("partner_sent"),
      supabase.auth.getSession(),
    ]);
    if (o.error || a.error || m.error || s.error) {
      setError("failed");
      return;
    }
    setOverview(o.data as Overview | null);
    setLoaded(true);
    setAds(a.data as Ad[]);
    setMine(m.data as MyAd[]);
    setSent(s.data as Sent[]);
    setAccountEmail(session.data.session?.user.email ?? "");
  }, []);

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

  const rootId = embedded ? undefined : "parteneriate";
  const rootClass = embedded ? "grid gap-4" : `${cardClass} mb-6 scroll-mt-4`;
  const heading = embedded ? null : <h2 className="sr-only">{p.title}</h2>;
  // Administratorul fără firmă nu are anunțuri; verificările lui sunt în panou.
  if (!overview && loaded && admin) {
    return (
      <div id={rootId} className={rootClass}>
        {heading}
        <p className="text-ink-soft">
          Contul de administrator nu are o firmă. Verificările sunt în{" "}
          <Link href="/admin" className="text-petrol underline">Panoul admin</Link>.
        </p>
      </div>
    );
  }
  if (!overview) {
    return (
      <div id={rootId} className={rootClass}>
        {heading}
        <p role="status" className="text-ink-soft">{error || loaded ? p.errors[error || "failed"] : t.loading}</p>
      </div>
    );
  }

  const waiting = mine.reduce((n, ad) => n + ad.requests.filter((r) => r.status === "pending").length, 0);
  const tabs = [
    ["ads", p.tabAds, 0],
    ["mine", p.tabMine, waiting],
    ["sent", p.tabSent, 0],
  ] as const;
  const shown = ads.filter((ad) => (!kind || ad.kind === kind) && (!industries.length || industries.includes(ad.industry)));
  const hasPlan = overview.unlimited || overview.monthly;
  const canOpen = overview.unlimited || (overview.monthly && overview.opened < overview.max);
  const canPublish = overview.unlimited || overview.published < overview.publish_max;
  const liveAds = mine.filter((ad) => !ad.removed);
  const showForm = canPublish && (adding || liveAds.length === 0);

  const plansLink = (
    <Link href="/aziende#abonament" className="btn btn-primary mt-3 px-5 py-2.5">
      {PLANS[language].seePlans}
    </Link>
  );
  // Cât a folosit din ce are inclus sau de ce are nevoie ca să continue.
  const usageNote = (text: string, limit: string, left: boolean) =>
    overview.unlimited ? null : left ? (
      <p role="status" className={`${box} border-ink/15 bg-cream text-center text-ink`}>{text}</p>
    ) : (
      <div role="status" className={`${box} border-amber-600/40 bg-sun/25 text-center text-amber-950`}>
        <p>{member ? TEAM[language].limitReached : limit}</p>
        {!member && plansLink}
      </div>
    );

  return (
    <div id={rootId} className={rootClass}>
      {heading}

      {!embedded && (
        <div className="grid grid-cols-3 gap-2">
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
              {count > 0 && <span className="rounded-full bg-rose-700 px-2 py-0.5 text-xs font-bold text-white">{count}</span>}
            </button>
          ))}
        </div>
      )}

      {error && <p role="alert" className="mt-4 text-sm text-rose-800">{p.errors[error]}</p>}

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
          {usageNote(p.monthSeen(overview.opened, overview.max), hasPlan ? p.monthSeenLimit(overview.max) : p.needPlan, canOpen)}
          {shown.length === 0 && <p className="text-ink-soft">{p.noAds}</p>}
          <div className="partnership-list grid grid-cols-1 gap-3">
            {shown.slice(0, visible).map((ad) => (
              <AdCard key={ad.id} ad={ad} company={ad.company} verified>
                {!ad.opened ? (
                  <button
                    type="button"
                    disabled={busy || !canOpen}
                    onClick={() => rpc("partner_open", { p_ad: ad.id })}
                    className="btn btn-ghost w-full px-5 py-3"
                  >
                    {canOpen ? p.open : overview.monthly ? p.onlyPremium : p.onlySubscribers}
                  </button>
                ) : (
                  <>
                    {ad.slow && (!ad.request || ad.request === "pending") && (
                      <p className="text-sm text-amber-950">{p.slow} {overview.monthly && p.slowBasic}</p>
                    )}
                    {ad.request ? (
                      <p role="status" className={`${box} border-emerald-700/30 bg-emerald-600/10 text-center font-medium text-emerald-800`}>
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
                      <p role="status" className="text-center text-xs text-ink-soft">{p.reported}</p>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          if (await server({ action: "report", id: ad.id })) setReported([...reported, ad.id]);
                        }}
                        className="justify-self-center text-xs text-ink-soft underline underline-offset-2 hover:text-ink"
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
          {usageNote(
            hasPlan ? p.monthPublished(overview.published, overview.publish_max) : p.freeOne,
            hasPlan ? p.monthPublishedLimit(overview.publish_max) : p.freeUsed,
            canPublish,
          )}
          {!overview.verified && (canPublish || liveAds.length > 0) && (
            <p className={`${box} border-amber-600/40 bg-sun/25 text-amber-950`}>{p.waiting}</p>
          )}

          {showForm && (
            <form onSubmit={publish} className="grid gap-4">
              <p className="text-sm text-ink-soft"><RequiredMark /> {t.requiredFields}</p>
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
              <p className="text-sm text-ink-soft">{p.formNote}</p>
              <button type="submit" disabled={busy} className="btn btn-company w-full px-5 py-3">{p.publish}</button>
              {liveAds.length > 0 && (
                <button type="button" onClick={() => setAdding(false)} className="btn btn-ghost w-full px-5 py-2.5 text-sm">{p.cancel}</button>
              )}
            </form>
          )}

          {mine.length > 0 && <h3 className="font-semibold">{p.yourAds}</h3>}
          {mine.map((ad) => (
            <div key={ad.id} className="partnership-list grid grid-cols-1 items-start gap-3">
              <AdCard ad={ad} by={ad.by}>
                {ad.removed ? (
                  <p className="text-sm text-ink-soft">{p.removed}</p>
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
                    <div className="rounded-xl bg-cream p-3 text-sm">
                      <p className="break-words font-semibold">{ad.phone}</p>
                      <p className="break-all font-semibold">{ad.email}</p>
                      <p className="mt-1 text-xs text-ink-soft">{p.contactPrivate}</p>
                    </div>
                    {removing === ad.id ? (
                      <div className="grid gap-2 text-center text-sm">
                        <p>{p.removeSure}{!overview.unlimited && <span className="block text-xs text-ink-soft">{overview.monthly ? p.removedMonth(overview.publish_max) : p.freeRemove}</span>}</p>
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
                <h4 className="text-sm font-semibold text-ink">{p.received} ({ad.requests.length})</h4>
                {ad.requests.length === 0 && <p className="text-sm text-ink-soft">{p.noRequests}</p>}
                {ad.requests.some((r) => r.locked) && (
                  <div className={`${box} border-amber-600/40 bg-sun/25 text-amber-950`}>
                    <p className="text-base font-semibold">
                      {ad.requests.filter((r) => r.locked).length > 1 ? p.wantsMany(ad.requests.filter((r) => r.locked).length) : p.wants}
                    </p>
                    <p className="mt-1">{p.locked}</p>
                    {plansLink}
                  </div>
                )}
                {ad.requests.filter((r) => !r.locked).map((r) => (
                  <div key={r.id} className="edge-card rounded-2xl border border-[#a8c6c0] bg-gradient-to-br from-[#f2f8f6] to-[#e1eeea] p-4 shadow-sm shadow-ink/10">
                    <p className="font-semibold">{p.wants}</p>
                    <p className="mt-1 break-words text-sm text-ink-soft">
                      {[r.fields.map((id) => industryName(id, language)).join(", ") || r.field, r.city].filter(Boolean).join(" · ")}
                    </p>
                    <p className={`mt-1 text-sm ${r.verified ? "text-emerald-800" : "text-amber-950"}`}>
                      {r.verified ? `✓ ${p.verified}` : p.unverified}
                    </p>
                    <div className="mt-3">
                      {r.status === "pending" ? (
                        <div className="grid grid-cols-2 gap-2">
                          <button type="button" disabled={busy} onClick={() => server({ action: "answer", id: r.id, accept: false })} className="btn btn-ghost px-3 py-2.5">{p.refuse}</button>
                          <button type="button" disabled={busy} onClick={() => server({ action: "answer", id: r.id, accept: true })} className="btn btn-primary px-3 py-2.5">{p.accept}</button>
                        </div>
                      ) : r.contact ? (
                        <ContactBox contact={r.contact} p={p} onWrite={() => onWrite({ request: r.id, name: r.contact!.name, about: ad.title ?? "" })} />
                      ) : (
                        <p role="status" className="text-sm text-ink-soft">{p.youRefused}</p>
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
        <div className="partnership-list mt-5 grid grid-cols-1 gap-3">
          {sent.length === 0 && <p className="text-ink-soft">{p.noSent}</p>}
          {sent.map((r) => (
            <AdCard key={r.id} ad={r} by={r.by}>
              {r.contact ? (
                <ContactBox contact={r.contact} p={p} onWrite={() => onWrite({ request: r.id, name: r.contact!.name, about: r.title })} />
              ) : (
                <>
                  <p className={`${box} border-ink/15 bg-cream text-center text-ink`}>
                    {r.status === "refused" ? p.refused : r.late ? p.late : p.pending}
                  </p>
                  {r.slow && !r.late && <p className="text-sm text-amber-950">{p.slow}</p>}
                  {(r.late || r.status === "refused") && (
                    <button
                      type="button"
                      onClick={() => {
                        setKind(r.kind);
                        setIndustries([r.industry]);
                        setVisible(PAGE);
                        setTab("ads");
                      }}
                      className="btn btn-ghost w-full px-5 py-2.5 text-sm"
                    >
                      {p.similar}
                    </button>
                  )}
                </>
              )}
            </AdCard>
          ))}
        </div>
      )}

    </div>
  );
}
