"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAccount, type Account } from "./account";
import { supabase } from "./supabase";
import { LanguageSwitcher, useTexts } from "./i18n";

export const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-400 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/40";

export const primaryButton =
  "btn btn-primary px-5 py-3";

export const secondaryButton =
  "btn btn-ghost px-5 py-3";

export const cardClass =
  "rounded-2xl border border-white/10 bg-slate-950/70 p-5 shadow-xl backdrop-blur";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="Fidelis Workforce">
      <Image src="/fidelis-scudo.png" alt="" width={64} height={64} priority className="h-14 w-14" />
      <span className="leading-none">
        <span className="block font-logo text-[1.95rem] font-bold tracking-tight">Fidelis</span>
        <span className="mt-1 block text-[0.74rem] font-semibold tracking-[0.42em] bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
          WORKFORCE
        </span>
      </span>
    </Link>
  );
}

export function Footer() {
  const t = useTexts();
  return (
    <p className="mt-10 text-center text-sm text-slate-400">
      © Fidelis Workforce ·{" "}
      <Link href="/privacy" className="underline">{t.privacyShort}</Link> ·{" "}
      <Link href="/termini" className="underline">{t.termsShort}</Link> ·{" "}
      <Link href="/contact" className="underline">{t.contactShort}</Link>
    </p>
  );
}

// Aceeași mărime pentru orice buton din antet, ca să nu se mute de la o pagină la alta.
const headerButtonSize =
  "btn w-36 whitespace-nowrap px-3 py-1.5 text-xs";
// Aceleași culori ca butoanele mari de pe prima pagină: mov = muncitor, verzui = firmă.
const headerButton = headerButtonSize;
export const headerButtonOutline = `${headerButtonSize} btn-ghost`;

// Antetul comun. Vizitatorul vede ambele conturi, cine este conectat doar contul lui.
export function Header({ action }: { action?: React.ReactNode }) {
  const t = useTexts();
  const account = useAccount();
  return (
    <header className="mx-auto mb-6 flex sm:mb-10 max-w-4xl items-center justify-between gap-3 text-white">
      <Logo />
      {/* Limba sus, iar dedesubt butoanele conturilor, unul sub altul. */}
      <div className="flex flex-col items-end gap-1.5">
        <LanguageSwitcher />
        {account ? (
          <AccountMenu account={account} />
        ) : (
          action ?? (
            <>
              <Link href="/muncitor" className={`${headerButton} btn-worker`}>
                {t.navWorker}
              </Link>
              <Link href="/aziende" className={`${headerButton} btn-company`}>
                {t.navAccount}
              </Link>
            </>
          )
        )}
        <Link href="/contact" className={headerButtonOutline}>
          {t.contactShort}
        </Link>
      </div>
    </header>
  );
}

// Butonul verde „Conectat”, pe orice pagină; la apăsare arată ce poți face în cont.
function AccountMenu({ account }: { account: NonNullable<Account> }) {
  const t = useTexts();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const page = account === "worker" ? "/muncitor" : "/aziende";
  const items =
    account === "worker"
      ? [
          [page, t.myAccountDetails],
          [`${page}#parola`, t.changePassword],
        ]
      : [
          [`${page}#personal`, t.availableWorkers],
          [`${page}#datele-firmei`, t.companyProfile],
          [`${page}#parola`, t.changePassword],
        ];

  // Se închide la un clic în afară sau cu Escape.
  useEffect(() => {
    if (!open) return;
    function closeOutside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    function closeOnEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  async function signOut() {
    await supabase.auth.signOut();
    // Pagina se reîncarcă, ca să nu rămână date din cont pe ecran.
    window.location.replace(window.location.origin);
  }

  const itemClass =
    "block w-full rounded-xl px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-white/10 focus:bg-white/10 focus:outline-none";
  return (
    <div ref={root} className="relative z-40">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-36 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
      >
        <span aria-hidden className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
        </span>
        {t.signedIn}
        <svg aria-hidden viewBox="0 0 12 12" className={`size-3 transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-60 space-y-1 rounded-2xl border border-white/15 bg-slate-900 p-1.5 shadow-2xl"
        >
          {items.map(([href, label]) => (
            // Legătură simplă: schimbă doar partea de după # pe aceeași pagină.
            <a key={href} role="menuitem" href={href} onClick={() => setOpen(false)} className={itemClass}>
              {label}
            </a>
          ))}
          <div className="my-1 border-t border-white/10" />
          <button type="button" role="menuitem" onClick={signOut} className={`${itemClass} text-rose-300`}>
            {t.signOut}
          </button>
        </div>
      )}
    </div>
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
  const account = useAccount();
  const pathname = usePathname();
  // Cine e conectat se întoarce în contul lui, nu pe pagina principală.
  const accountPage = account === "worker" ? "/muncitor" : account === "company" ? "/aziende" : null;
  const backHref = accountPage ?? "/";
  const showBack = homeLink && pathname !== accountPage;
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
        {children}
        {/* Butonul de întoarcere stă jos, sub conținut, ca să nu strice partea de sus. */}
        {showBack && (
          <div className="mt-8 flex justify-center">
            <Link href={backHref} className="btn btn-ghost px-5 py-2.5 text-sm">
              <span aria-hidden>←</span> {accountPage ? t.backToAccount : t.backHome}
            </Link>
          </div>
        )}
        <Footer />
      </div>
    </main>
  );
}
