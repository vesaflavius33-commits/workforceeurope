"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChangeRequest, type Post } from "../change-request";
import { Dropdown } from "../dropdown";
import { capitalize, Field, PHONE_PATTERN, RequiredMark, TextInput } from "../field";
import { useLanguage, useTexts } from "../i18n";
import { CHANGES } from "../i18n/changes";
import type { Message } from "../i18n/ro";
import { IndustryPicker } from "../industry-picker";
import { industryName } from "../industries";
import { supabase } from "../supabase";
import { cardClass, inputClass, primaryButton } from "../ui";
import { cleanVat, COUNTRIES, countryName, validVat } from "../vat";
import { normalizeCompanyWebsite } from "../company-website";
import { PUBLIC_PROFILE } from "../i18n/public-profile";
import { PublicProfileToggle } from "../public-profile-toggle";

const emptyTexts = {
  name: "",
  website: "",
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
  return KEYS.filter((key) => key !== "website").every((key) => p[key].trim()) &&
    p.fields.length > 0 && validVat(p.vat, p.country);
}

// Datele firmei se scriu o singură dată. Apoi baza de date nu mai lasă firma să le schimbe
// (vezi supabase/firma-partita-iva.sql); le schimbă administratorul, când acceptă cererea ei.
async function saveProfile(p: Profile) {
  const website = normalizeCompanyWebsite(p.website);
  if (website === null) return false;
  const { data } = await supabase.auth.getSession();
  const { error } = await supabase.from("companies").insert({
    company_id: data.session?.user.id,
    name: capitalize(p.name.trim(), "first"),
    website,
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
    website: t.companyWebsite,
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
  const needed = (key: TextKey) => key === "website"
    ? !!current?.website
    : !current || ["name", "city", "phone"].includes(key) || !!current[key];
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
      <Field label={labels.website} required={needed("website")}>
        <>
          <input
            type="url"
            name="website"
            required={needed("website")}
            maxLength={300}
            autoComplete="url"
            inputMode="url"
            placeholder="https://firma.ro"
            value={profile.website}
            onChange={(e) => onChange({ ...profile, website: e.target.value })}
            onBlur={(e) => {
              const website = normalizeCompanyWebsite(e.currentTarget.value);
              if (website !== null) onChange({ ...profile, website });
            }}
            className={inputClass}
          />
          <span className="text-xs text-ink-soft">{t.companyWebsiteHint}</span>
        </>
      </Field>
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
      {!current && <p className="text-sm text-ink-soft">{t.publicNotice} {CHANGES[language].note}</p>}
    </>
  );
}

type SavedProfile = Profile & { field?: string };

// După înscriere datele doar se citesc; o modificare se cere din formularul de sub ele.
function CompanyDetails({ profile, post }: { profile: SavedProfile; post: Post }) {
  const t = useTexts();
  const language = useLanguage();
  const labels = useLabels();
  return (
    <div className="mt-4 rounded-xl border border-ink/15 bg-cream p-4 text-sm">
      <dl className="wide-facts grid gap-2">
        {KEYS.map((key) => (
          <div key={key} className="flex flex-wrap justify-between gap-x-4">
            <dt className="text-ink-soft">{labels[key]}</dt>
            <dd className="min-w-0 break-words font-semibold">
              {(key === "country" ? countryName(profile.country, language) : profile[key]) || "—"}
            </dd>
          </div>
        ))}
        <div className="flex flex-wrap justify-between gap-x-4">
          <dt className="text-ink-soft">{t.companyField}</dt>
          {/* Firmele vechi au domeniul scris de ele, nu ales din listă. */}
          <dd className="min-w-0 break-words font-semibold">
            {profile.fields.map((id) => industryName(id, language)).join(", ") || profile.field || "—"}
          </dd>
        </div>
      </dl>
      <ChangeRequest
        kind="company"
        post={post}
        start={{ ...Object.fromEntries(KEYS.map((key) => [key, profile[key] ?? ""])), fields: profile.fields } as Profile}
        toData={(form) => ({
          ...form,
          name: capitalize(form.name.trim(), "first"),
          vat: cleanVat(form.vat, form.country),
          postal_code: form.postal_code.trim().toUpperCase(),
          // coloana veche, urmează primul domeniu
          field: form.fields.length && form.fields.join() !== profile.fields.join() ? industryName(form.fields[0], "ro") : profile.field,
        })}
        rows={(changes: Partial<SavedProfile>) => [
          ...KEYS.filter((key) => key in changes).map((key): [string, string] => [
            labels[key], key === "country" ? countryName(changes.country!, language) : changes[key]!,
          ]),
          ...(changes.fields ? [[t.companyField, changes.fields.map((id) => industryName(id, language)).join(", ")] as [string, string]] : []),
        ]}
      >
        {(form, onChange) => <CompanyFields profile={form} onChange={onChange} current={profile} />}
      </ChangeRequest>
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
  post: Post;
  onReady: () => void;
  badge?: React.ReactNode; // se vede mereu, sub titlu
  children?: React.ReactNode; // doar când e deschis
}) {
  const t = useTexts();
  const language = useLanguage();
  const publicCopy = PUBLIC_PROFILE[language];
  const [profile, setProfile] = useState(emptyProfile);
  const [state, setState] = useState<"loading" | "missing" | "admin" | "saved">("loading");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message | "">("");
  const [publicProfile, setPublicProfile] = useState(false);
  const [verified, setVerified] = useState(false);
  const [publicProfileBusy, setPublicProfileBusy] = useState(false);
  const [publicProfileMessage, setPublicProfileMessage] = useState("");

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("companies")
        .select([...KEYS, "fields", "field", "public_profile", "verified_at"].join(", "))
        .returns<(Profile & { public_profile: boolean; verified_at: string | null })[]>()
        .maybeSingle();
      if (error) {
        setMessage("profileLoadFailed");
        onReady(); // o eroare de moment nu blochează accesul la listă
        return;
      }
      if (data) {
        setProfile(data);
        setPublicProfile(data.public_profile);
        setVerified(!!data.verified_at);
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

  async function setPublicVisibility(visible: boolean) {
    setPublicProfileBusy(true);
    setPublicProfileMessage("");
    const { data, error } = await supabase.rpc("set_company_public_profile", { p_visible: visible });
    setPublicProfileBusy(false);
    if (error || data !== true) {
      setPublicProfileMessage(publicCopy.saveFailed);
      return;
    }
    setPublicProfile(visible);
    setPublicProfileMessage(visible ? publicCopy.publicOn : publicCopy.publicOff);
  }

  const form = (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
      <p className="text-sm text-ink-soft">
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
        <p className="text-ink-soft">{t.loading}</p>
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
          <p className="mt-2 text-sm text-ink-soft">
            Contul nu are o firmă. Verificările, telefoanele legate și parola sunt în{" "}
            <Link href="/admin" className="text-petrol underline">Panoul admin</Link>.
          </p>
        </>
      )}
      {state === "saved" && (
        <>
          <h2 className="section-title no-toggle">{t.companyProfile}</h2>
          <CompanyDetails profile={profile} post={post} />
          <div className="mt-4 grid gap-2">
            <PublicProfileToggle
              checked={publicProfile}
              disabled={publicProfileBusy || (!verified && !publicProfile)}
              onChange={setPublicVisibility}
              label={publicCopy.publicSetting}
              description={publicCopy.publicSettingHint}
            />
            {!verified && <p className="text-sm text-ink-soft">{publicCopy.verifiedRequired}</p>}
            {publicProfileBusy && <p role="status" className="text-sm text-ink-soft">{t.saving}</p>}
            {publicProfileMessage && <p role="status" className="text-sm text-ink-soft">{publicProfileMessage}</p>}
          </div>
          {/* Parola, sub datele firmei. */}
          {children && <div className="mt-6 border-t border-ink/15 pt-4">{children}</div>}
        </>
      )}
      {state === "saved" && badge && <div className="mt-3">{badge}</div>}
      {message && <p className="mt-3 text-sm text-ink">{t.messages[message]}</p>}
    </div>
  );
}
