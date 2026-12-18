"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authMessage } from "../auth-message";
import { birthDateLimits } from "../availability";
import { CATEGORIES } from "../categories";
import {
  CERTIFICATES_BUCKET,
  FILE_EXTENSIONS,
  MAX_FILE_MB,
  MAX_FILES,
} from "../certificates";
import { useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { Dropdown } from "../dropdown";
import { FilePicker } from "../file-picker";
import { shrinkImage } from "../shrink-image";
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
  const [status, setStatus] = useState<Message | "">("");
  const [created, setCreated] = useState<"" | "ready" | "confirm">("");
  const [loading, setLoading] = useState(false);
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

    const certificates = String(form.get("certificates")).trim();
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
      full_name: form.get("full_name"),
      birth_date: form.get("birth_date"),
      phone: form.get("phone"),
      city: form.get("city"),
      non_eu: form.get("citizenship") === "non_eu",
      category: form.get("category"),
      field: form.get("field"),
      experience_years: Number(form.get("experience_years")) || 0,
      certificates,
      certificate_paths: paths,
    };
    const { data, error } = await supabase.auth.signUp({
      email: String(form.get("email")),
      password: String(form.get("password")),
      options: {
        data: { worker },
        emailRedirectTo: `${window.location.origin}/muncitor`,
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
        href={created === "ready" ? "/muncitor" : "/"}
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
        <Link href="/muncitor" className="mt-3 inline-block text-sm text-violet-300 underline">
          {t.haveWorkerAccount}
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur"
      >
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={t.email}
          aria-label={t.email}
          className={inputClass}
        />
        <input
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder={t.password}
          aria-label={t.password}
          className={inputClass}
        />
        <input name="full_name" placeholder={t.fullName} required className={inputClass} />
        <label className="grid gap-1 text-sm text-slate-300">
          {t.birthDate}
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
        </label>
        <input name="phone" placeholder={t.phone} required className={inputClass} />
        <input name="city" placeholder={t.city} required className={inputClass} />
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
        <Dropdown
          name="category"
          required
          label={t.category}
          placeholder={t.chooseCategory}
          options={CATEGORIES.map((key) => ({ value: key, label: t.categories[key].label }))}
        />
        <input name="field" placeholder={t.trade} required className={inputClass} />
        <input
          name="experience_years"
          type="number"
          min="0"
          placeholder={t.experienceYears}
          className={inputClass}
        />
        <fieldset className="grid min-w-0 grid-cols-1 gap-3 rounded-xl border border-white/10 p-4">
          <legend className="px-1 text-sm font-semibold">
            {t.certificatesTitle}
          </legend>
          <input
            name="certificates"
            maxLength={200}
            placeholder={t.certificatesPlaceholder}
            aria-label={t.certificatesWhich}
            className={inputClass}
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
            .
          </span>
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.02] hover:shadow-violet-500/30 disabled:opacity-60"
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
