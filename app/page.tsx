"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-400 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/40";

export default function Home() {
  const [status, setStatus] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setLoading(true);
    const { error } = await supabase.from("workers").insert({
      full_name: form.get("full_name"),
      phone: form.get("phone"),
      city: form.get("city"),
      field: form.get("field"),
      experience_years: Number(form.get("experience_years")) || 0,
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
    <main
      className="min-h-screen bg-cover bg-center px-4 py-8 text-white"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('/sfondo.jpg')",
      }}
    >
      <div className="mx-auto max-w-md">
        <header className="mb-10 flex items-center justify-between">
          <div className="text-xl font-bold tracking-tight">
            WorkForce
            <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
              Europe
            </span>
          </div>
          <a
            href="/aziende"
            className="rounded-full bg-gradient-to-r from-violet-500 to-sky-500 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.03]"
          >
            Pentru firme
          </a>
        </header>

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
          <input name="field" placeholder="Domeniu (ex: construcții, șofer)" required className={inputClass} />
          <input
            name="experience_years"
            type="number"
            min="0"
            placeholder="Ani de experiență"
            className={inputClass}
          />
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

        <p className="mt-8 text-center text-sm text-slate-400">
          © WorkForceEurope ·{" "}
          <Link href="/privacy" className="underline">Confidențialitate</Link> ·{" "}
          <Link href="/termini" className="underline">Termeni</Link>
        </p>
      </div>
    </main>
  );
}