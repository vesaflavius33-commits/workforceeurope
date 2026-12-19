"use client";

import { useEffect, useState } from "react";
import { Dropdown } from "../dropdown";
import { capitalize, Field, PHONE_PATTERN, RequiredMark, TextInput } from "../field";
import { useLanguage, useTexts } from "../i18n";
import { CHANGES } from "../i18n/changes";
import type { Message } from "../i18n/ro";
import { IndustryPicker } from "../industry-picker";
import { industryName } from "../industries";
import { supabase } from "../supabase";
import { cardClass, inputClass, primaryButton, secondaryButton } from "../ui";
import { cleanVat, COUNTRIES, countryName, validVat } from "../vat";

const emptyTexts = {
  name: "",
  country: "",
  vat: "",
  address: "",
  postal_code: "",
  city: "",
  contact_person: "",
  phone: "",
};

export const emptyProfile = {
  ...emptyTexts,
  fields: [] as string[], // codurile din app/industries.ts
};

export type Profile = typeof emptyProfile;

type TextKey = keyof typeof emptyTexts;
const KEYS = Object.keys(emptyTexts) as TextKey[];

// Ordinea în care apar, la înscriere și în cont.
const TEXT_FIELDS = {
  name: { caps: "first", max: 100, autoComplete: "organization" },
  address: { caps: "words", max: 150, autoComplete: "street-address" },
  postal_code: { caps: "words", max: 12, autoComplete: "postal-code" },
  city: { caps: "words", max: 100, autoComplete: "address-level2" },
  contact_person: { caps: "words", max: 100, autoComplete: "name" },
} as const;

function isComplete(p: Profile) {
  return KEYS.every((key) => p[key].trim()) && p.fields.length > 0 && validVat(p.vat, p.country);
}

// Datele firmei se scriu o singură dată. Apoi baza de date nu mai lasă firma să le schimbe
// (vezi supabase/firma-partita-iva.sql); le schimbă administratorul, când acceptă cererea ei.
async function saveProfile(p: Profile) {
  const { data } = await supabase.auth.getSession();
  const { error } = await supabase.from("companies").insert({
    company_id: data.session?.user.id,
    name: capitalize(p.name.trim(), "first"),
    country: p.country,
    vat: cleanVat(p.vat, p.country),
    address: capitalize(p.address.trim(), "words"),
    postal_code: p.postal_code.trim().toUpperCase(),
    city: capitalize(p.city.trim(), "words"),
    contact_person: capitalize(p.contact_person.trim(), "words"),
    phone: p.phone.trim(),
    fields: p.fields,
    field: industryName(p.fields[0], "ro"), // coloana veche, obligatorie în baza de date
    visible: true,
  });
  return !error;
}

function useLabels(): Record<TextKey, string> {
  const t = useTexts();
  return {
    name: t.companyName,
    country: t.companyCountry,
    vat: t.companyVat,
    address: t.companyAddress,
    postal_code: t.companyPostalCode,
    city: t.city,
    contact_person: t.companyContactPerson,
    phone: t.companyPhone,
  };
}

// Formularul de la înscriere și cel prin care firma cere o modificare. La modificare (`current`),
// ce lipsește din datele vechi poate rămâne gol, dar ce era completat nu se poate șterge.
export function CompanyFields({ profile, onChange, current }: {
  profile: Profile;
  onChange: (p: Profile) => void;
  current?: Profile;
}) {
  const t = useTexts();
  const language = useLanguage();
  const labels = useLabels();
  const needed = (key: TextKey) => !current || ["name", "city", "phone"].includes(key) || !!current[key];
  const countryNeeded = needed("country") || !!profile.vat;
  const text = (key: keyof typeof TEXT_FIELDS) => {
    const { caps, max, autoComplete } = TEXT_FIELDS[key];
    return (
      <Field label={labels[key]} required={needed(key)}>
        <TextInput
          name={key}
          caps={caps}
          required={needed(key)}
          minLength={2}
          maxLength={max}
          autoComplete={autoComplete}
          pattern=".*\S.*\S.*"
          title={t.minTwoCharacters}
          value={profile[key]}
          onValue={(value) => onChange({ ...profile, [key]: value })}
        />
      </Field>
    );
  };
  return (
    <>
      {text("name")}
      <Field label={labels.country} required={countryNeeded} group>
        <Dropdown
          name="country"
          required={countryNeeded}
          label={labels.country}
          value={profile.country}
          onChange={(country) => onChange({ ...profile, country })}
          options={COUNTRIES.map((code) => ({ value: code, label: countryName(code, language) }))}
        />
      </Field>
      <Field label={labels.vat} required={needed("vat")}>
        <input
          ref={(el) =>
            el?.setCustomValidity(
              profile.vat && profile.country && !validVat(profile.vat, profile.country) ? t.vatHint : ""
            )
          }
          type="text"
          name="vat"
          required={needed("vat")}
          maxLength={25}
          autoCapitalize="characters"
          autoComplete="off"
          value={profile.vat}
          onChange={(e) => onChange({ ...profile, vat: e.target.value })}
          className={inputClass}
        />
      </Field>
      {text("address")}
      <div className="grid grid-cols-[2fr_3fr] items-end gap-3">
        {text("postal_code")}
        {text("city")}
      </div>
      {text("contact_person")}
      <Field label={labels.phone} required>
        <input
          type="tel"
          name="phone"
          required
          autoComplete="tel"
          pattern={PHONE_PATTERN}
          title={t.phoneHint}
          maxLength={40}
          value={profile.phone}
          onChange={(e) => onChange({ ...profile, phone: e.target.value })}
          className={inputClass}
        />
      </Field>
      <Field label={t.companyField} required={!current || current.fields.length > 0} group>
        <IndustryPicker
          required={!current || current.fields.length > 0}
          label={t.companyField}
          value={profile.fields}
          onChange={(fields) => onChange({ ...profile, fields })}
        />
      </Field>
      {!current && <p className="text-sm text-slate-300">{t.publicNotice} {CHANGES[language].note}</p>}
    </>
  );
}

type SavedProfile = Profile & { field?: string };
type Change = { id: string; status: "pending" | "accepted" | "refused"; changes: Partial<SavedProfile>; reason: string; at: string };
export type PostAsCompany = (path: string, body: Record<string, unknown>) => Promise<Response | null>;

// După înscriere datele doar se citesc; o modificare se cere de aici și o acceptă administratorul
// din panou (supabase/modificari-firma.sql).
function ChangeRequest({ profile, post }: { profile: SavedProfile; post: PostAsCompany }) {
  const language = useLanguage();
  const labels = useLabels();
  const t = useTexts();
  const c = CHANGES[language];
  const [change, setChange] = useState<Change | null>(null);
  const [form, setForm] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<keyof typeof c.errors | "">("");

  async function load() {
    const { data } = await supabase.rpc("company_change_mine");
    setChange((data as Change | null) ?? null);
  }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cererea se citește la deschidere
    load();
  }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setError("");
    const changedFields = form.fields.join() !== profile.fields.join();
    const res = await post("/api/partners", {
      action: "change_request",
      data: {
        ...form,
        name: capitalize(form.name.trim(), "first"),
        vat: cleanVat(form.vat, form.country),
        postal_code: form.postal_code.trim().toUpperCase(),
        field: changedFields && form.fields.length ? industryName(form.fields[0], "ro") : profile.field, // coloana veche
      },
    });
    const result: string | undefined = res?.ok ? (await res.json().catch(() => null))?.result : undefined;
    if (result === "ok" || result === "already") {
      await load();
      setForm(null);
    }
    if (result !== "ok") setError(result && result in c.errors ? (result as keyof typeof c.errors) : "failed");
    setBusy(false);
  }

  async function withdraw() {
    setBusy(true);
    setError("");
    const { data } = await supabase.rpc("company_change_cancel");
    if (data) await load();
    else setError("failed");
    setBusy(false);
  }

  const alert = error && <p role="alert" className="mt-3 text-rose-300">{c.errors[error]}</p>;
  if (form) {
    return (
      <form onSubmit={send} className="mt-4 grid gap-4 border-t border-white/10 pt-4">
        <p className="text-slate-300">{c.intro}</p>
        <CompanyFields profile={form} onChange={setForm} current={profile} />
        {alert}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { setForm(null); setError(""); }} className="btn btn-ghost px-3 py-3">{c.cancel}</button>
          <button type="submit" disabled={busy} className="btn btn-primary px-3 py-3">{busy ? c.sending : c.send}</button>
        </div>
      </form>
    );
  }
  if (change?.status === "pending") {
    return (
      <div className="mt-4 rounded-xl border border-amber-200/40 bg-amber-200/10 p-4">
        <p className="font-semibold text-amber-50">{c.pending}</p>
        <dl className="mt-2 grid gap-1">
          {KEYS.filter((key) => key in change.changes).map((key) => (
            <div key={key} className="flex flex-wrap justify-between gap-x-4">
              <dt className="text-slate-300">{labels[key]}</dt>
              <dd className="min-w-0 break-words font-semibold">{key === "country" ? countryName(change.changes.country!, language) : change.changes[key]}</dd>
            </div>
          ))}
          {change.changes.fields && (
            <div className="flex flex-wrap justify-between gap-x-4">
              <dt className="text-slate-300">{t.companyField}</dt>
              <dd className="min-w-0 break-words font-semibold">{change.changes.fields.map((id) => industryName(id, language)).join(", ")}</dd>
            </div>
          )}
        </dl>
        <p className="mt-3 text-slate-200">{c.pendingText}</p>
        {alert}
        <button type="button" disabled={busy} onClick={withdraw} className="btn btn-ghost mt-3 w-full px-4 py-2.5">{c.withdraw}</button>
      </div>
    );
  }
  return (
    <>
      {change?.status === "accepted" && (
        <p role="status" className="mt-4 rounded-xl border border-emerald-300/30 bg-emerald-500/10 p-3 text-emerald-100">✓ {c.accepted}</p>
      )}
      {change?.status === "refused" && (
        <p role="status" className="mt-4 break-words rounded-xl border border-rose-300/40 bg-rose-500/10 p-3 text-rose-50">
          {c.refused}{change.reason && ` ${c.reason}: ${change.reason}`}
        </p>
      )}
      <p className="mt-4 text-slate-300">{c.note}</p>
      {alert}
      <button
        type="button"
        onClick={() => {
          setError("");
          setForm({ ...Object.fromEntries(KEYS.map((key) => [key, profile[key] ?? ""])), fields: profile.fields } as Profile);
        }}
        className={`${secondaryButton} mt-3 w-full`}
      >
        {c.ask}
      </button>
    </>
  );
}

function CompanyDetails({ profile, post }: { profile: SavedProfile; post: PostAsCompany }) {
  const t = useTexts();
  const language = useLanguage();
  const labels = useLabels();
  return (
    <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4 text-sm">
      <dl className="grid gap-2">
        {KEYS.map((key) => (
          <div key={key} className="flex flex-wrap justify-between gap-x-4">
            <dt className="text-slate-400">{labels[key]}</dt>
            <dd className="min-w-0 break-words font-semibold">
              {(key === "country" ? countryName(profile.country, language) : profile[key]) || "—"}
            </dd>
          </div>
        ))}
        <div className="flex flex-wrap justify-between gap-x-4">
          <dt className="text-slate-400">{t.companyField}</dt>
          {/* Firmele vechi au domeniul scris de ele, nu ales din listă. */}
          <dd className="min-w-0 break-words font-semibold">
            {profile.fields.map((id) => industryName(id, language)).join(", ") || profile.field || "—"}
          </dd>
        </div>
      </dl>
      <ChangeRequest profile={profile} post={post} />
    </div>
  );
}

// Profilul firmei conectate. Fără profil, firma nu vede lista muncitorilor.
export function CompanyProfile({
  post,
  onReady,
  badge,
  children,
}: {
  post: PostAsCompany;
  onReady: () => void;
  badge?: React.ReactNode; // se vede mereu, sub titlu
  children?: React.ReactNode; // doar când e deschis
}) {
  const t = useTexts();
  const [profile, setProfile] = useState(emptyProfile);
  const [state, setState] = useState<"loading" | "missing" | "admin" | "saved">("loading");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message | "">("");

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("companies")
        .select([...KEYS, "fields", "field"].join(", "))
        .returns<Profile[]>()
        .maybeSingle();
      if (error) {
        setMessage("profileLoadFailed");
        onReady(); // o eroare de moment nu blochează accesul la listă
        return;
      }
      if (data) {
        setProfile(data);
        setState("saved");
        onReady();
        return;
      }
      // Prima autentificare: salvăm datele completate la crearea contului.
      const { data: session } = await supabase.auth.getSession();
      const signup = session.session?.user.user_metadata.company;
      if (signup) {
        const fromSignup: Profile = { ...emptyProfile, ...signup };
        setProfile(fromSignup);
        if (isComplete(fromSignup) && (await saveProfile(fromSignup))) {
          setState("saved");
          onReady();
          return;
        }
      }
      // Contul de administrator poate să nu aibă o firmă: intră fără să completeze formularul.
      if (session.session?.user.app_metadata.admin === true) {
        setState("admin");
        onReady();
        return;
      }
      setState("missing");
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const ok = await saveProfile(profile);
    setSaving(false);
    setMessage(ok ? "profileSaved" : "profileSaveFailed");
    if (ok) {
      setState("saved");
      onReady();
    }
  }

  const form = (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
      <p className="text-sm text-slate-300">
        <RequiredMark /> {t.requiredFields}
      </p>
      <CompanyFields profile={profile} onChange={setProfile} />
      <button type="submit" disabled={saving} className={primaryButton}>
        {saving ? t.saving : t.saveProfile}
      </button>
    </form>
  );

  return (
    <div id="datele-firmei" className={`${cardClass} mb-6 scroll-mt-4`}>
      {state === "loading" && !message && (
        <p className="text-slate-300">{t.loading}</p>
      )}
      {state === "missing" && (
        <>
          <p className="font-semibold">
            {t.completeProfile}
          </p>
          {form}
        </>
      )}
      {state === "admin" && (
        <>
          <h2 className="section-title no-toggle">Cont de administrator</h2>
          <p className="mt-2 text-sm text-slate-300">
            Contul nu are o firmă. Verificările, telefoanele legate și parola sunt în{" "}
            <a href="/admin" className="text-sky-200 underline">Panoul admin</a>.
          </p>
        </>
      )}
      {state === "saved" && (
        <>
          <h2 className="section-title no-toggle">{t.companyProfile}</h2>
          <CompanyDetails profile={profile} post={post} />
          {/* Parola, sub datele firmei. */}
          {children && <div className="mt-6 border-t border-white/10 pt-4">{children}</div>}
        </>
      )}
      {state === "saved" && badge && <div className="mt-3">{badge}</div>}
      {message && <p className="mt-3 text-sm text-slate-200">{t.messages[message]}</p>}
    </div>
  );
}
