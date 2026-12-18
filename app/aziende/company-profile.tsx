"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "../categories";
import { CONTACT_EMAIL } from "../contact";
import { useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { supabase } from "../supabase";
import { cardClass, inputClass, primaryButton } from "../ui";

export type Profile = {
  name: string;
  city: string;
  phone: string;
  field: string;
  hiring_categories: string[];
  hiring_details: string;
};

export const emptyProfile: Profile = {
  name: "",
  city: "",
  phone: "",
  field: "",
  hiring_categories: [],
  hiring_details: "",
};

const COLUMNS = "name, city, phone, field, hiring_categories, hiring_details";

// Numele, orașul și telefonul se scriu o singură dată, la prima salvare.
// Apoi baza de date nu le mai lasă schimbate (vezi supabase/firma-date-fixe.sql).
async function saveProfile(p: Profile, isNew: boolean) {
  const { data } = await supabase.auth.getSession();
  const editable = {
    field: p.field.trim(),
    hiring_categories: p.hiring_categories,
    hiring_details: p.hiring_details.trim(),
    visible: true,
    updated_at: new Date().toISOString(),
  };
  const { error } = isNew
    ? await supabase.from("companies").insert({
        company_id: data.session?.user.id,
        name: p.name.trim(),
        city: p.city.trim(),
        phone: p.phone.trim(),
        ...editable,
      })
    : await supabase
        .from("companies")
        .update(editable)
        .eq("company_id", data.session?.user.id);
  return !error;
}

export function CompanyFields({
  profile,
  onChange,
  locked = false,
}: {
  profile: Profile;
  onChange: (p: Profile) => void;
  // După înscriere numele, orașul și telefonul doar se afișează.
  locked?: boolean;
}) {
  const t = useTexts();
  const fixed = [
    ["name", t.companyName],
    ["city", t.city],
    ["phone", t.companyPhone],
  ] as const;
  return (
    <>
      {locked ? (
        <div className="rounded-xl border border-white/10 bg-black/20 p-4 text-sm">
          <dl className="grid gap-2">
            {fixed.map(([key, label]) => (
              <div key={key} className="flex flex-wrap justify-between gap-x-4">
                <dt className="text-slate-400">{label}</dt>
                <dd className="font-semibold break-words">{profile[key] || "—"}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-slate-300">{t.fixedDetailsNote(CONTACT_EMAIL)}</p>
        </div>
      ) : (
        fixed.map(([key, label]) => (
          <input
            key={key}
            required
            type={key === "phone" ? "tel" : "text"}
            autoComplete={key === "phone" ? "tel" : undefined}
            minLength={key === "phone" ? 6 : 2}
            maxLength={key === "phone" ? 40 : 100}
            pattern=".*\S.*\S.*"
            title={t.minTwoCharacters}
            placeholder={label}
            aria-label={label}
            value={profile[key]}
            onChange={(e) => onChange({ ...profile, [key]: e.target.value })}
            className={inputClass}
          />
        ))
      )}
      <input
        required
        minLength={2}
        maxLength={100}
        pattern=".*\S.*\S.*"
        title={t.minTwoCharacters}
        placeholder={t.companyField}
        aria-label={t.companyField}
        value={profile.field}
        onChange={(e) => onChange({ ...profile, field: e.target.value })}
        className={inputClass}
      />
      <fieldset className="grid gap-2 text-sm">
        <legend className="mb-2 font-semibold">{t.whoDoYouNeed}</legend>
        {CATEGORIES.map((key) => (
          <label key={key} className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={profile.hiring_categories.includes(key)}
              onChange={(e) =>
                onChange({
                  ...profile,
                  hiring_categories: e.target.checked
                    ? [...profile.hiring_categories, key]
                    : profile.hiring_categories.filter((k) => k !== key),
                })
              }
              className="h-5 w-5 shrink-0 accent-violet-500"
            />
            {t.categories[key].label}
          </label>
        ))}
      </fieldset>
      <input
        maxLength={200}
        placeholder={t.hiringDetails}
        aria-label={t.hiringDetails}
        value={profile.hiring_details}
        onChange={(e) => onChange({ ...profile, hiring_details: e.target.value })}
        className={inputClass}
      />
      <p className="text-sm text-slate-300">
        {t.publicNotice}
      </p>
    </>
  );
}

// Profilul firmei conectate. Fără profil, firma nu vede lista muncitorilor.
export function CompanyProfile({
  onReady,
  badge,
  children,
}: {
  onReady: () => void;
  badge?: React.ReactNode; // se vede mereu, sub titlu
  children?: React.ReactNode; // doar când e deschis
}) {
  const t = useTexts();
  const [profile, setProfile] = useState(emptyProfile);
  const [state, setState] = useState<"loading" | "missing" | "saved">("loading");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message | "">("");

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("companies")
        .select(COLUMNS)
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
        if (await saveProfile(fromSignup, true)) {
          setState("saved");
          onReady();
          return;
        }
      }
      setState("missing");
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const ok = await saveProfile(profile, state === "missing");
    setSaving(false);
    setMessage(ok ? "profileSaved" : "profileSaveFailed");
    if (ok) {
      setState("saved");
      onReady();
    }
  }

  const form = (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
      <CompanyFields profile={profile} onChange={setProfile} locked={state === "saved"} />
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
      {state === "saved" && (
        <details>
          <summary className="cursor-pointer font-semibold">{t.companyProfile}</summary>
          {form}
          {/* Parola: doar când e deschis „Profilul firmei”. */}
          {children && <div className="mt-6 border-t border-white/10 pt-4">{children}</div>}
        </details>
      )}
      {state === "saved" && badge && <div className="mt-3">{badge}</div>}
      {message && <p className="mt-3 text-sm text-slate-200">{t.messages[message]}</p>}
    </div>
  );
}
