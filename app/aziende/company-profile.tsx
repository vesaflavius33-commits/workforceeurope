"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "../categories";
import { useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { supabase } from "../supabase";
import { cardClass, inputClass, primaryButton } from "../ui";

export type Profile = {
  name: string;
  city: string;
  field: string;
  hiring_categories: string[];
  hiring_details: string;
};

export const emptyProfile: Profile = {
  name: "",
  city: "",
  field: "",
  hiring_categories: [],
  hiring_details: "",
};

const COLUMNS = "name, city, field, hiring_categories, hiring_details";

// Orice profil salvat apare în lista publică.
async function saveProfile(p: Profile) {
  const { data } = await supabase.auth.getSession();
  const { error } = await supabase.from("companies").upsert({
    company_id: data.session?.user.id,
    name: p.name.trim(),
    city: p.city.trim(),
    field: p.field.trim(),
    hiring_categories: p.hiring_categories,
    hiring_details: p.hiring_details.trim(),
    visible: true,
    updated_at: new Date().toISOString(),
  });
  return !error;
}

export function CompanyFields({
  profile,
  onChange,
}: {
  profile: Profile;
  onChange: (p: Profile) => void;
}) {
  const t = useTexts();
  return (
    <>
      {(
        [
          ["name", t.companyName],
          ["city", t.city],
          ["field", t.companyField],
        ] as const
      ).map(([key, label]) => (
        <input
          key={key}
          required
          minLength={2}
          maxLength={100}
          pattern=".*\S.*\S.*"
          title={t.minTwoCharacters}
          placeholder={label}
          aria-label={label}
          value={profile[key]}
          onChange={(e) => onChange({ ...profile, [key]: e.target.value })}
          className={inputClass}
        />
      ))}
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
export function CompanyProfile({ onReady }: { onReady: () => void }) {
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
        if (await saveProfile(fromSignup)) {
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
      <CompanyFields profile={profile} onChange={setProfile} />
      <button type="submit" disabled={saving} className={primaryButton}>
        {saving ? t.saving : t.saveProfile}
      </button>
    </form>
  );

  return (
    <div className={`${cardClass} mb-6`}>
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
        </details>
      )}
      {message && <p className="mt-3 text-sm text-slate-200">{t.messages[message]}</p>}
    </div>
  );
}
