"use client";

import Link from "next/link";
import { LanguageSwitcher, useTexts } from "./i18n";

export const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-400 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/40";

export const primaryButton =
  "rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 px-5 py-3 text-center font-semibold text-white shadow-lg transition hover:scale-[1.02] disabled:opacity-60";

export const secondaryButton =
  "rounded-xl border border-white/20 bg-black/20 px-5 py-3 text-center font-semibold text-white transition hover:bg-white/10";

export const cardClass =
  "rounded-2xl border border-white/10 bg-slate-950/50 p-5 shadow-xl backdrop-blur";

export function Logo() {
  return (
    <Link href="/" className="text-xl font-bold tracking-tight">
      WorkForce
      <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
        Europe
      </span>
    </Link>
  );
}

export function Footer() {
  const t = useTexts();
  return (
    <p className="mt-10 text-center text-sm text-slate-400">
      © WorkForceEurope ·{" "}
      <Link href="/privacy" className="underline">{t.privacyShort}</Link> ·{" "}
      <Link href="/termini" className="underline">{t.termsShort}</Link>
    </p>
  );
}

// Fundalul, antetul și subsolul comune paginilor publice.
export function PageShell({
  children,
  narrow = false,
}: {
  children: React.ReactNode;
  narrow?: boolean;
}) {
  const t = useTexts();
  return (
    <main
      className="min-h-screen bg-cover bg-fixed bg-center px-4 py-8 text-white"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url('/sfondo.jpg')",
      }}
    >
      <div className={`mx-auto ${narrow ? "max-w-md" : "max-w-4xl"}`}>
        <header className="mb-10 flex flex-wrap items-center justify-between sm:justify-end gap-3">
          <div className="sm:mr-auto"><Logo /></div>
          <LanguageSwitcher />
          <nav className="flex w-full items-center justify-between gap-3 text-sm sm:w-auto">
            <Link href="/firme" className="text-slate-200 hover:underline">{t.navCompanies}</Link>
            <Link
              href="/aziende"
              className="rounded-full bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-2 font-semibold shadow-lg"
            >
              {t.navAccount}
            </Link>
          </nav>
        </header>
        {children}
        <Footer />
      </div>
    </main>
  );
}
