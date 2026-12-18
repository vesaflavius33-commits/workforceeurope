"use client";

import Link from "next/link";
import { useAccount } from "./account";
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

// Aceeași mărime pentru orice buton din antet, ca să nu se mute de la o pagină la alta.
const headerButtonSize =
  "block w-40 whitespace-nowrap rounded-full border px-3 py-2 text-center text-sm font-semibold transition";
// Aceleași culori ca butoanele mari de pe prima pagină: mov = muncitor, verzui = firmă.
const headerButton = `${headerButtonSize} border-transparent bg-gradient-to-r shadow-lg hover:brightness-110`;
export const headerButtonOutline = `${headerButtonSize} border-white/20 bg-black/30 hover:bg-white/10`;

// Antetul comun. Vizitatorul vede ambele conturi, cine este conectat doar contul lui.
export function Header({ action }: { action?: React.ReactNode }) {
  const t = useTexts();
  const account = useAccount();
  return (
    <header className="mx-auto mb-10 flex max-w-4xl flex-wrap items-center justify-between gap-3 text-white sm:justify-end">
      <div className="sm:mr-auto"><Logo /></div>
      <LanguageSwitcher />
      <div className="flex w-full justify-end gap-3 sm:w-auto">
        {action ?? (
          <>
            {account && (
              // Semn clar că ești conectat: punct verde și „Conectat”.
              <span className="flex items-center gap-2 whitespace-nowrap rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-200">
                <span aria-hidden className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
                </span>
                {t.signedIn}
              </span>
            )}
            {account !== "company" && (
              <Link href="/muncitor" className={`${headerButton} from-violet-600 to-indigo-500`}>
                {account ? t.myAccount : t.navWorker}
              </Link>
            )}
            {account !== "worker" && (
              <Link href="/aziende" className={`${headerButton} from-sky-600 to-teal-600`}>
                {account ? t.myAccount : t.navAccount}
              </Link>
            )}
          </>
        )}
      </div>
    </header>
  );
}

// Fundalul, antetul și subsolul comune paginilor.
export function PageShell({
  children,
  width = "max-w-4xl",
  action,
  homeLink = false,
}: {
  children: React.ReactNode;
  width?: "max-w-md" | "max-w-2xl" | "max-w-4xl";
  action?: React.ReactNode;
  // Butonul de întoarcere pe pagina principală, pe paginile de cont.
  homeLink?: boolean;
}) {
  const t = useTexts();
  return (
    <main
      className="min-h-screen bg-cover bg-fixed bg-center px-4 py-8 text-white"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url('/sfondo.webp')",
      }}
    >
      <Header action={action} />
      <div className={`mx-auto ${width}`}>
        {homeLink && (
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
          >
            <span aria-hidden>←</span> {t.backHome}
          </Link>
        )}
        {children}
        <Footer />
      </div>
    </main>
  );
}
