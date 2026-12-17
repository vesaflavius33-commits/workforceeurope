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
  const [status, setStatus] = useState("");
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
      setStatus(
        `Poți încărca maximum ${MAX_FILES} fișiere PDF, JPG sau PNG, de cel mult ${MAX_FILE_MB} MB fiecare.`
      );
      return;
    }

    const certificates = String(form.get("certificates")).trim();
    setStatus("");
    setLoading(true);
    const paths = files.length > 0 ? await uploadCertificates(files) : [];
    if (!paths) {
      setLoading(false);
      setOk(false);
      setStatus("Atestatele nu s-au putut încărca. Încearcă din nou.");
      return;
    }
    const { error } = await supabase.from("workers").insert({
      full_name: form.get("full_name"),
      phone: form.get("phone"),
      city: form.get("city"),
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
      setStatus("Eroare, încearcă din nou.");
    } else {
      setOk(true);
      setStatus("Te-ai înregistrat cu succes! Firmele te vor contacta.");
      formEl.reset();
    }
  }

  return (
    <PageShell narrow>
      <div className="mb-8 text-center">
        <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-sm text-violet-200">
          100% gratuit pentru muncitori
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight">
          Găsește un loc de muncă{" "}
          <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
            în 3 minute
          </span>
        </h1>
        <p className="mt-3 text-slate-300">
          Completează formularul și firmele care caută oameni ca tine te vor
          contacta direct.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur"
      >
        <input name="full_name" placeholder="Nume complet" required className={inputClass} />
        <input name="phone" placeholder="Telefon" required className={inputClass} />
        <input name="city" placeholder="Oraș" required className={inputClass} />
        <select name="category" aria-label="Categorie" required defaultValue="" className={inputClass}>
          <option value="" disabled className="text-black">Alege categoria</option>
          {CATEGORIES.map((c) => (
            <option key={c.key} value={c.key} className="text-black">{c.label}</option>
          ))}
        </select>
        <input name="field" placeholder="Meserie (ex: zidar, șofer)" required className={inputClass} />
        <input
          name="experience_years"
          type="number"
          min="0"
          placeholder="Ani de experiență"
          className={inputClass}
        />
        <fieldset className="grid gap-3 rounded-xl border border-white/10 p-4">
          <legend className="px-1 text-sm font-semibold">
            Atestate și certificate (opțional)
          </legend>
          <input
            name="certificates"
            maxLength={200}
            placeholder="Ex: sudor, transport marfă, transport persoane"
            aria-label="Ce atestate ai"
            className={inputClass}
          />
          <input
            name="certificate_files"
            type="file"
            multiple
            accept={Object.keys(FILE_EXTENSIONS).join(",")}
            aria-label="Încarcă atestatele"
            className="w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-500 file:px-4 file:py-2 file:font-semibold file:text-white"
          />
          <p className="text-xs text-slate-300">
            Maximum {MAX_FILES} fișiere PDF, JPG sau PNG, de cel mult {MAX_FILE_MB} MB
            fiecare. Acoperă CNP-ul și seria actului de identitate, dacă apar. Le
            pot deschide doar firmele care au acces la contactul tău.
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
            Sunt de acord ca datele mele să fie folosite pentru a fi contactat
            de firme, conform{" "}
            <Link href="/privacy" target="_blank" className="text-violet-300 underline">
              Politicii de confidențialitate
            </Link>
            .
          </span>
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.02] hover:shadow-violet-500/30 disabled:opacity-60"
        >
          {loading ? "Se trimite..." : "Înregistrează-mă"}
        </button>
        {status && (
          <p className={ok ? "text-center text-emerald-300" : "text-center text-rose-300"}>
            {status}
          </p>
        )}
      </form>
    </PageShell>
  );
}
