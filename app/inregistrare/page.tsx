"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authMessage } from "../auth-message";
import { birthDateLimits } from "../availability";
import { MAX_WORKER_INDUSTRIES } from "../industries";
import { IndustryPicker } from "../industry-picker";
import {
  CERTIFICATES_BUCKET,
  FILE_EXTENSIONS,
  MAX_FILE_MB,
  MAX_FILES,
} from "../certificates";
import { useLanguage, useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { Dropdown } from "../dropdown";
import { capitalize, Field, PHONE_PATTERN, RequiredMark, TextInput } from "../field";
import { FilePicker } from "../file-picker";
import { shrinkImage } from "../shrink-image";
import { FIRST_PAGE } from "../account";
import { supabase } from "../supabase";
import { ConfirmationCard } from "../confirmation-card";
import { inputClass, PageShell } from "../ui";

// Încarcă fișierele și întoarce locul lor, sau null dacă nu a reușit.
async function uploadCertificates(files: File[]): Promise<string[] | null> {
  const res = await fetch("/api/certificates/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ types: files.map((f) => f.type) }),
  }).catch(() => null);
  if (!res?.ok) return null;
  const { uploads } = (await res.json()) as {
    uploads: { path: string; token: string }[];
  };
  const results = await Promise.all(
    uploads.map((u, i) =>
      supabase.storage
        .from(CERTIFICATES_BUCKET)
        .uploadToSignedUrl(u.path, u.token, files[i], {
          contentType: files[i].type,
        })
    )
  );
  return results.some((r) => r.error) ? null : uploads.map((u) => u.path);
}

export default function Inregistrare() {
  const t = useTexts();
  const language = useLanguage();
  const [status, setStatus] = useState<Message | "">("");
  const [created, setCreated] = useState<"" | "ready" | "confirm">("");
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<string[]>([]);
  // Pagina rămâne în memorie după ce pleci: la întoarcere arată din nou formularul.
  useEffect(() => () => setCreated(""), []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const chosen = (form.getAll("certificate_files") as File[]).filter((f) => f.size > 0);
    if (chosen.length > MAX_FILES) {
      setStatus("filesInvalid");
      return;
    }
    setLoading(true);
    const files = await Promise.all(chosen.map(shrinkImage));
    setLoading(false);
    if (
      files.length > MAX_FILES ||
      files.some((f) => !FILE_EXTENSIONS[f.type] || f.size > MAX_FILE_MB * 1024 * 1024)
    ) {
      setStatus("filesInvalid");
      return;
    }

    const text = (name: string, caps: "words" | "first") =>
      capitalize(String(form.get(name) ?? "").trim(), caps);
    const certificates = text("certificates", "first");
    setStatus("");
    setLoading(true);
    const paths = files.length > 0 ? await uploadCertificates(files) : [];
    if (!paths) {
      setLoading(false);
      setStatus("uploadFailed");
      return;
    }
    // Profilul se creează din aceste date la prima intrare în cont.
    const worker = {
      full_name: `${text("first_name", "words")} ${text("last_name", "words")}`,
      birth_date: form.get("birth_date"),
      phone: form.get("phone"),
      city: text("city", "words"),
      non_eu: form.get("citizenship") === "non_eu",
      category: form.get("category"),
      field: text("field", "first"),
      experience_years: Number(form.get("experience_years")) || 0,
      certificates,
      certificate_paths: paths,
    };
    const { data, error } = await supabase.auth.signUp({
      email: String(form.get("email")),
      password: String(form.get("password")),
      options: {
        data: { worker, language },
        // Prima pagină a site-ului duce apoi contul la „Noutăți”; aici nu se poate pune # (vezi login-form.tsx).
        emailRedirectTo: `${window.location.origin}/`,
      },
    });
    if (error) {
      setStatus(authMessage(error));
    } else if (data.user?.identities?.length === 0) {
      // Așa răspunde Supabase când adresa are deja un cont.
      setStatus("accountExists");
    } else if (data.session) {
      const { error: profileError } = await supabase.rpc("open_my_worker");
      if (profileError) setStatus("registerFailed");
      else setCreated("ready");
    } else {
      setCreated("confirm");
    }
    setLoading(false);
  }

  if (created) {
    return (
      <ConfirmationCard
        title={t.profileCreated}
        notice={created === "confirm" ? t.confirmEmail : undefined}
        text={t.profileCreatedText}
        href={created === "ready" ? FIRST_PAGE.worker : "/"}
        linkText={created === "ready" ? t.goToMyPage : t.backHome}
      />
    );
  }

  return (
    <PageShell width="max-w-md">
      <div className="mb-8 text-center">
        <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-sm text-violet-200">
          {t.freeForWorkers}
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight">
          {t.registerTitle}{" "}
          <span className="inline-block bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
            {t.registerTitleAccent}
          </span>
        </h1>
        <p className="mt-3 text-slate-300">{t.registerIntro}</p>
        <Link href="/login" className="mt-3 inline-block text-sm text-violet-300 underline">
          {t.homeLoginTitle}
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur"
      >
        <p className="text-sm text-slate-300">
          <RequiredMark /> {t.requiredFields}
        </p>
        <Field label={t.lastName} required>
          <TextInput caps="words" name="last_name" required minLength={2} maxLength={49} pattern=".*\S.*\S.*" title={t.minTwoCharacters} autoComplete="family-name" />
        </Field>
        <Field label={t.firstName} required>
          <TextInput caps="words" name="first_name" required minLength={2} maxLength={49} pattern=".*\S.*\S.*" title={t.minTwoCharacters} autoComplete="given-name" />
        </Field>
        <Field label={t.birthDate} required>
          <input
            name="birth_date"
            type="date"
            required
            // Limitele depind de data de azi, deci se pun în browser, nu la construirea paginii.
            ref={(el) => {
              if (el) Object.assign(el, birthDateLimits());
            }}
            title={t.birthDateHint}
            className={`${inputClass} scheme-dark`}
          />
        </Field>
        <Field label={t.email} required>
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </Field>
        <Field label={t.phone} required>
          <input name="phone" type="tel" required pattern={PHONE_PATTERN} title={t.phoneHint} maxLength={40} autoComplete="tel" className={inputClass} />
        </Field>
        <Field label={t.password} required>
          <input name="password" type="password" required minLength={6} autoComplete="new-password" className={inputClass} />
        </Field>
        <Field label={t.city} required>
          <TextInput caps="words" name="city" required minLength={2} maxLength={100} pattern=".*\S.*\S.*" title={t.minTwoCharacters} />
        </Field>
        <Field label={t.citizenship} required group>
          <Dropdown
            name="citizenship"
            required
            label={t.citizenship}
            placeholder={t.chooseCitizenship}
            options={[
              { value: "eu", label: t.citizenEu },
              { value: "non_eu", label: t.citizenNonEu },
            ]}
          />
        </Field>
        <Field label={t.category} required group>
          <IndustryPicker
            max={MAX_WORKER_INDUSTRIES}
            name="category"
            required
            label={t.category}
            value={category}
            onChange={setCategory}
          />
        </Field>
        <Field label={t.trade} required>
          <TextInput caps="first" name="field" required minLength={2} maxLength={100} pattern=".*\S.*\S.*" title={t.minTwoCharacters} />
        </Field>
        <Field label={t.experienceYears}>
          <input name="experience_years" type="number" min="0" max="70" className={inputClass} />
        </Field>
        <fieldset className="grid min-w-0 grid-cols-1 gap-3 rounded-xl border border-white/10 p-4">
          <legend className="px-1 text-sm font-semibold">
            {t.certificatesTitle}
          </legend>
          <TextInput
            caps="first"
            name="certificates"
            maxLength={200}
            placeholder={t.certificatesPlaceholder}
            aria-label={t.certificatesWhich}
          />
          <FilePicker
            name="certificate_files"
            accept={Object.keys(FILE_EXTENSIONS).join(",")}
            label={t.certificatesUpload}
          />
          <p className="text-xs text-slate-300">
            {t.certificatesHelp(MAX_FILES, MAX_FILE_MB)}
          </p>
        </fieldset>
        <label className="flex items-start gap-3 text-sm text-slate-300">
          <input
            name="consent"
            type="checkbox"
            required
            className="mt-0.5 h-5 w-5 shrink-0 accent-violet-500"
          />
          <span>
            {t.consentBefore}
            <Link href="/privacy" target="_blank" className="text-violet-300 underline">
              {t.consentLink}
            </Link>
            .<RequiredMark />
          </span>
        </label>
        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary px-4 py-3"
        >
          {loading ? t.sending : t.register}
        </button>
        {status && (
          <p className="text-center text-rose-300">{t.messages[status]}</p>
        )}
      </form>
    </PageShell>
  );
}
