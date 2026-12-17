"use client";

import { useState } from "react";
import Link from "next/link";
import { CATEGORIES } from "../categories";
import {
  CERTIFICATES_BUCKET,
  FILE_EXTENSIONS,
  MAX_FILE_MB,
  MAX_FILES,
} from "../certificates";
import { useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { supabase } from "../supabase";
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
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const files = (form.getAll("certificate_files") as File[]).filter(
      (f) => f.size > 0
    );
    if (
      files.length > MAX_FILES ||
      files.some((f) => !FILE_EXTENSIONS[f.type] || f.size > MAX_FILE_MB * 1024 * 1024)
    ) {
      setOk(false);
      setStatus("filesInvalid");
      return;
    }

    const certificates = String(form.get("certificates")).trim();
    setStatus("");
    setLoading(true);
    const paths = files.length > 0 ? await uploadCertificates(files) : [];
    if (!paths) {
      setLoading(false);
      setOk(false);
      setStatus("uploadFailed");
      return;
    }
    const { error } = await supabase.from("workers").insert({
      full_name: form.get("full_name"),
      phone: form.get("phone"),
      city: form.get("city"),
      non_eu: form.get("citizenship") === "non_eu",
      category: form.get("category"),
      field: form.get("field"),
      experience_years: Number(form.get("experience_years")) || 0,
      // Atestatele sunt opționale: le trimitem doar dacă există.
      ...(certificates && { certificates }),
      ...(paths.length > 0 && { certificate_paths: paths }),
      consent_at: form.get("consent") ? new Date().toISOString() : null,
    });
    setLoading(false);
    if (error) {
      setOk(false);
      setStatus("registerFailed");
    } else {
      setOk(true);
      setStatus("registered");
      formEl.reset();
    }
  }

  return (
    <PageShell narrow>
      <div className="mb-8 text-center">
        <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-sm text-violet-200">
          {t.freeForWorkers}
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight">
          {t.registerTitle}{" "}
          <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
            {t.registerTitleAccent}
          </span>
        </h1>
        <p className="mt-3 text-slate-300">{t.registerIntro}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur"
      >
        <input name="full_name" placeholder={t.fullName} required className={inputClass} />
        <input name="phone" placeholder={t.phone} required className={inputClass} />
        <input name="city" placeholder={t.city} required className={inputClass} />
        <select name="citizenship" aria-label={t.citizenship} required defaultValue="" className={inputClass}>
          <option value="" disabled className="text-black">{t.chooseCitizenship}</option>
          <option value="eu" className="text-black">{t.citizenEu}</option>
          <option value="non_eu" className="text-black">{t.citizenNonEu}</option>
        </select>
        <select name="category" aria-label={t.category} required defaultValue="" className={inputClass}>
          <option value="" disabled className="text-black">{t.chooseCategory}</option>
          {CATEGORIES.map((key) => (
            <option key={key} value={key} className="text-black">{t.categories[key].label}</option>
          ))}
        </select>
        <input name="field" placeholder={t.trade} required className={inputClass} />
        <input
          name="experience_years"
          type="number"
          min="0"
          placeholder={t.experienceYears}
          className={inputClass}
        />
        <fieldset className="grid gap-3 rounded-xl border border-white/10 p-4">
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
          <input
            name="certificate_files"
            type="file"
            multiple
            accept={Object.keys(FILE_EXTENSIONS).join(",")}
            aria-label={t.certificatesUpload}
            className="w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-500 file:px-4 file:py-2 file:font-semibold file:text-white"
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
          <p className={ok ? "text-center text-emerald-300" : "text-center text-rose-300"}>
            {t.messages[status]}
          </p>
        )}
      </form>
    </PageShell>
  );
}
