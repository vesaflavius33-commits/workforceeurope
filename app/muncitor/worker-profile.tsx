"use client";

import { useEffect, useState } from "react";
import { authMessage } from "../auth-message";
import { availabilityText, today, type Availability } from "../availability";
import { CATEGORIES } from "../categories";
import { CONTACT_EMAIL } from "../contact";
import { useLanguage, useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { Dropdown } from "../dropdown";
import { supabase } from "../supabase";
import { cardClass, inputClass, primaryButton, secondaryButton } from "../ui";

export type MyWorker = Availability & {
  full_name: string;
  phone: string;
  city: string;
  category: string;
  field: string;
  experience_years: number;
  certificates: string;
  available: boolean;
};

const labelClass = "grid gap-1 text-sm text-slate-300";

export function WorkerProfile({ initial }: { initial: MyWorker }) {
  const t = useTexts();
  const language = useLanguage();
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<"" | "ok" | "failed">("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? ""));
  }, []);

  function change(changes: Partial<MyWorker>) {
    setForm({ ...form, ...changes });
    setResult("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { data, error } = await supabase.rpc("save_my_worker", {
      p_full_name: saved.full_name, // numele nu se mai schimbă (vezi supabase/nume-fix.sql)
      p_phone: form.phone,
      p_city: form.city,
      p_category: form.category,
      p_field: form.field,
      p_experience_years: form.experience_years,
      p_certificates: form.certificates,
      p_available: form.available,
      p_employed: form.employed,
      p_start_type: form.start_type,
      p_notice_days: form.start_type === "notice" ? form.notice_days : null,
      p_available_from: form.start_type === "date" ? form.available_from : null,
    });
    setSaving(false);
    const ok = !error && data === true;
    setResult(ok ? "ok" : "failed");
    if (ok) setSaved(form);
  }

  return (
    <>
      <h1 className="text-3xl font-bold">{t.hello(saved.full_name)}</h1>
      <p className={`mb-6 mt-2 font-semibold ${saved.available ? "text-emerald-300" : "text-amber-300"}`}>
        {saved.available
          ? availabilityText(t, language, saved) ?? t.chooseAvailability
          : t.profileHidden}
      </p>

      <form onSubmit={save} className="grid gap-6">
        <section className={`${cardClass} grid gap-4`}>
          <h2 className="text-xl font-semibold">{t.availability}</h2>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => change({ available: e.target.checked })}
              className="mt-0.5 size-5 shrink-0 accent-violet-500"
            />
            <span>
              {t.lookingForWork}
              <span className="block text-sm text-slate-300">{t.lookingForWorkHelp}</span>
            </span>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.employed}
              onChange={(e) => change({ employed: e.target.checked })}
              className="size-5 shrink-0 accent-violet-500"
            />
            {t.employedNow}
          </label>

          <fieldset className="grid gap-3">
            <legend className="mb-3 font-semibold">{t.whenCanYouStart}</legend>
            {(
              [
                ["now", t.startNow],
                ["notice", t.startAfterNotice],
                ["date", t.startFromDate],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="start_type"
                  required
                  checked={form.start_type === key}
                  onChange={() => change({ start_type: key })}
                  className="size-5 shrink-0 accent-violet-500"
                />
                {label}
              </label>
            ))}
            {form.start_type === "notice" && (
              <label className={labelClass}>
                {t.noticeDays}
                <input
                  type="number"
                  required
                  min={1}
                  max={180}
                  value={form.notice_days ?? ""}
                  onChange={(e) =>
                    change({ notice_days: e.target.value ? Number(e.target.value) : null })
                  }
                  className={inputClass}
                />
              </label>
            )}
            {form.start_type === "date" && (
              <label className={labelClass}>
                {t.startDate}
                <input
                  type="date"
                  required
                  min={today()}
                  value={form.available_from ?? ""}
                  onChange={(e) => change({ available_from: e.target.value || null })}
                  className={`${inputClass} scheme-dark`}
                />
              </label>
            )}
          </fieldset>
        </section>

        <section className={`${cardClass} grid gap-4`}>
          <h2 className="text-xl font-semibold">{t.myDetails}</h2>
          <div className="rounded-xl border border-white/10 bg-black/20 p-4 text-sm">
            <dl className="grid gap-2">
              {(
                [
                  [t.fullName, saved.full_name],
                  [t.email, email],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-x-4">
                  <dt className="text-slate-400">{label}</dt>
                  <dd className="break-all font-semibold">{value || "—"}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-slate-300">{t.workerFixedNote(CONTACT_EMAIL)}</p>
          </div>
          {(
            [
              ["phone", t.phone, 40],
              ["city", t.city, 100],
              ["field", t.trade, 100],
            ] as const
          ).map(([key, label, max]) => (
            <label key={key} className={labelClass}>
              {label}
              <input
                required
                minLength={2}
                maxLength={max}
                pattern=".*\S.*\S.*"
                title={t.minTwoCharacters}
                value={form[key]}
                onChange={(e) => change({ [key]: e.target.value })}
                className={inputClass}
              />
            </label>
          ))}
          <div className={labelClass}>
            {t.category}
            <Dropdown
              label={t.category}
              value={form.category}
              onChange={(category) => change({ category })}
              options={CATEGORIES.map((key) => ({ value: key, label: t.categories[key].label }))}
            />
          </div>
          <label className={labelClass}>
            {t.experienceYears}
            <input
              type="number"
              min={0}
              max={70}
              value={form.experience_years}
              onChange={(e) => change({ experience_years: Number(e.target.value) })}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            {t.certificatesTitle}
            <input
              maxLength={200}
              placeholder={t.certificatesPlaceholder}
              value={form.certificates}
              onChange={(e) => change({ certificates: e.target.value })}
              className={inputClass}
            />
          </label>
        </section>

        <div>
          <button type="submit" disabled={saving} className={`${primaryButton} w-full`}>
            {saving ? t.saving : t.saveChanges}
          </button>
          <p role="status" className="mt-3 min-h-6 text-center">
            {result === "ok" && <span className="text-emerald-300">✓ {t.changesSaved}</span>}
            {result === "failed" && (
              <span className="text-rose-300">{t.messages.profileSaveFailed}</span>
            )}
          </p>
        </div>
      </form>

      <ChangePassword />
    </>
  );
}

function ChangePassword() {
  const t = useTexts();
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Message | "ok" | "">("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    setStatus(error ? authMessage(error) : "ok");
    if (!error) setPassword("");
  }

  return (
    <details className={`${cardClass} mt-4`}>
      <summary className="cursor-pointer font-semibold">{t.changePassword}</summary>
      <form onSubmit={save} className="mt-4 grid gap-3">
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder={t.password}
          aria-label={t.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
        <button type="submit" className={secondaryButton}>{t.changePassword}</button>
        {status && (
          <p className={`text-center text-sm ${status === "ok" ? "text-emerald-300" : "text-rose-300"}`}>
            {status === "ok" ? t.passwordChanged : t.messages[status]}
          </p>
        )}
      </form>
    </details>
  );
}
