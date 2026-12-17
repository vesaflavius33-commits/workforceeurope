"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "../categories";
import { supabase } from "../supabase";
import { cardClass, inputClass, primaryButton } from "../ui";

const empty = {
  name: "",
  city: "",
  field: "",
  hiring_categories: [] as string[],
  hiring_details: "",
  visible: false,
};

export function CompanyProfile() {
  const [profile, setProfile] = useState(empty);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase
      .from("companies")
      .select("name, city, field, hiring_categories, hiring_details, visible")
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          setMessage("Profilul nu s-a putut încărca. Reîncarcă pagina.");
          return;
        }
        if (data) setProfile(data);
        setLoaded(true);
      });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { data } = await supabase.auth.getSession();
    const { error } = await supabase.from("companies").upsert({
      ...profile,
      company_id: data.session?.user.id,
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    setMessage(
      error
        ? "Profilul nu s-a salvat. Încearcă din nou."
        : profile.visible
          ? "Salvat. Firma ta apare în lista publică."
          : "Salvat. Firma ta nu apare în lista publică."
    );
  }

  return (
    <details className={`${cardClass} mb-6`}>
      <summary className="cursor-pointer font-semibold">Profilul firmei</summary>
      {loaded && (
        <form onSubmit={save} className="mt-4 grid gap-4">
          {(
            [
              ["name", "Numele firmei"],
              ["city", "Oraș"],
              ["field", "Domeniul firmei (ex: construcții)"],
            ] as const
          ).map(([key, label]) => (
            <input
              key={key}
              required
              minLength={2}
              maxLength={100}
              placeholder={label}
              aria-label={label}
              value={profile[key]}
              onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
              className={inputClass}
            />
          ))}
          <fieldset className="grid gap-2 text-sm">
            <legend className="mb-2 font-semibold">Ce oameni cauți?</legend>
            {CATEGORIES.map((c) => (
              <label key={c.key} className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={profile.hiring_categories.includes(c.key)}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      hiring_categories: e.target.checked
                        ? [...profile.hiring_categories, c.key]
                        : profile.hiring_categories.filter((k) => k !== c.key),
                    })
                  }
                  className="h-5 w-5 shrink-0 accent-violet-500"
                />
                {c.label}
              </label>
            ))}
          </fieldset>
          <input
            maxLength={200}
            placeholder="Detalii (ex: 3 zidari și 2 electricieni)"
            aria-label="Detalii despre oamenii căutați"
            value={profile.hiring_details}
            onChange={(e) => setProfile({ ...profile, hiring_details: e.target.value })}
            className={inputClass}
          />
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={profile.visible}
              onChange={(e) => setProfile({ ...profile, visible: e.target.checked })}
              className="mt-0.5 h-5 w-5 shrink-0 accent-violet-500"
            />
            Vreau ca firma mea să apară în lista publică. E-mailul nu se afișează.
          </label>
          <button type="submit" disabled={saving} className={primaryButton}>
            {saving ? "Se salvează..." : "Salvează profilul"}
          </button>
        </form>
      )}
      {message && <p className="mt-3 text-sm text-slate-200">{message}</p>}
    </details>
  );
}
