"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { setAdminView, useAccount, useAccountInfo, useHash, type Account } from "./account";
import { supabase } from "./supabase";
import { LanguageSwitcher, useLanguage, usePublicLink, useTexts } from "./i18n";
import { HOME_UI } from "./home-ui";
import { PARTNERS } from "./i18n/partners";
import { PLANS } from "./i18n/plans";
import { TEAM } from "./i18n/team";
import { JOBS } from "./i18n/jobs";
import { MESSAGES } from "./i18n/messages";
import { PUSH } from "./i18n/push";
import { useBackToAccount } from "./back";
import { pausePush, syncPush } from "./push-client";
import { PushPrompt } from "./push-prompt";
import { useUnread, useUnreadCheck } from "./unread";

export const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-400 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/40";

export const primaryButton =
  "btn btn-primary px-5 py-3";

export const secondaryButton =
  "btn btn-ghost px-5 py-3";

export const cardClass =
  "mobile-surface rounded-2xl border border-white/10 bg-slate-950/70 p-5 shadow-xl backdrop-blur";

export function Logo() {
  const link = usePublicLink();
  return (
    // Bannerul firmei: globul cu numele pe el. Marginile imaginii sunt transparente și se
    // pierd în fundalul paginii, de aceea imaginea iese puțin din locul ei.
    <Link href={link("/")} className="relative isolate block size-[9.25rem] lg:size-[7.75rem]" aria-label="Fidelis WorkForce">
      <Image
        src="/banner-fidelis-workforce.webp"
        alt=""
        width={960}
        height={750}
        sizes="320px"
        priority
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[133%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2"
      />
    </Link>
  );
}

// Numele fără glob, pe un singur rând: chiar literele din banner, decupate din imagine.
function Wordmark() {
  const link = usePublicLink();
  return (
    <Link href={link("/")} aria-label="Fidelis WorkForce" className="block max-w-64">
      <Image src="/nume-fidelis-workforce.webp" alt="" width={960} height={108} sizes="256px" loading="eager" className="h-auto w-full" />
    </Link>
  );
}

export function Footer() {
  const t = useTexts();
  const link = usePublicLink();
  return (
    <footer className="mt-10 text-center text-sm text-slate-400">
      © Fidelis WorkForce ·{" "}
      <Link href={link("/privacy")} className="underline">{t.privacyShort}</Link> ·{" "}
      <Link href={link("/termini")} className="underline">{t.termsShort}</Link> ·{" "}
      <Link href={link("/contact")} className="underline">{t.contactShort}</Link>
    </footer>
  );
}

// Aceeași mărime pentru orice buton din antet, ca să nu se mute de la o pagină la alta.
// Desenele mici din meniu (linii simple, ca în aplicațiile de mail).
const ICONS = {
  home: "m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25",
  user: "M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z",
  building: "M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21",
  mail: "M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75",
  search: "m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z",
  star: "M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z",
  team: "M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z",
  key: "M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z",
  calendar: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5",
  panel: "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z",
  partners: "M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5",
  chat: "M2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 0 1 1.037-.443 48.282 48.282 0 0 0 5.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z",
  news: "M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z",
  bell: "M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0",
  trash: "m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0",
  install: "M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3",
  logout: "M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75",
} as const;

export type IconName = keyof typeof ICONS;

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function subscribeDisplayMode(callback: () => void) {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function installedDisplayMode() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
function subscribeDevice() {
  return () => {};
}
function appleMobileDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
function falseOnServer() {
  return false;
}

export function Icon({ name }: { name: IconName }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

const mobileQuery = "(max-width: 1023.98px)";
function subscribeMobile(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function isMobile() {
  return window.matchMedia(mobileQuery).matches;
}
export function MobileOnly({ children }: { children: React.ReactNode }) {
  const mobile = useSyncExternalStore(subscribeMobile, isMobile, () => false);
  return mobile ? <>{children}</> : null;
}

type MenuItem = { href: string; icon: IconName; label: string };

// Câte discuții au mesaje necitite, lângă „Mesaje”.
function UnreadBadge() {
  const m = MESSAGES[useLanguage()];
  const unread = useUnread();
  if (!unread) return null;
  return (
    <span aria-label={m.unread(unread)} className="shrink-0 rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold leading-none text-white">{unread}</span>
  );
}

// Prima pagină a contului: îi spune omului că e contul lui și ce poate face de aici.
export function AccountWelcome({
  title,
  intro,
  tiles,
}: {
  title: string;
  intro: string;
  tiles: (MenuItem & { text: string })[];
}) {
  return (
    <section className="mb-6">
      {/* Bun venit: fără fundal propriu, se vede fundalul paginii prin spate. */}
      <div className="relative mb-6 px-2 pt-2 text-center [text-shadow:0_2px_8px_rgba(2,6,23,0.85)]">
        <h1 className="relative text-balance text-2xl font-bold leading-tight sm:text-3xl">{title}</h1>
        <p className="relative mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-100 sm:text-base">{intro}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {tiles.map((tile) => (
          <a
            key={tile.href}
            href={tile.href}
            className="group flex min-h-[5.5rem] items-center gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 transition hover:border-sky-400/40 hover:bg-white/10"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl silver shadow-md shadow-black/40 [&_svg]:size-6">
              <Icon name={tile.icon} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-snug text-white">{tile.label}</span>
              <span className="mt-0.5 block text-sm leading-snug text-slate-300">{tile.text}</span>
            </span>
            {tile.href === "#mesaje" && <UnreadBadge />}
            <span aria-hidden className="text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-sky-300">›</span>
          </a>
        ))}
      </div>
    </section>
  );
}

// Meniul lateral: pe telefon se deschide cu ☰ din stânga, pe calculator stă mereu
// în stânga și se poate strânge doar la iconițe. Fiecare cont vede doar ce îl privește.
export function Header() {
  const { account, admin, member } = useAccountInfo();
  return <SideMenu account={account} admin={admin} member={member} />;
}

export function SideMenu({ account, admin = false, member = false }: { account: Account; admin?: boolean; member?: boolean }) {
  const t = useTexts();
  const language = useLanguage();
  const pathname = usePathname();
  const link = usePublicLink();
  const hash = useHash();
  const unread = useUnread();
  // Adminul care se uită la contul de muncitor vede un om de exemplu, fără mesaje.
  useUnreadCheck(account === "company" || (account === "worker" && !admin));
  // E-mailurile pleacă în limba folosită pe site.
  useEffect(() => {
    if (!account || admin) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session && data.session.user.user_metadata.language !== language) void supabase.auth.updateUser({ data: { language } });
    });
  }, [account, admin, language]);
  useBackToAccount(!!account || admin);
  useEffect(() => {
    if (account || admin) void syncPush(language);
  }, [account, admin, language]);
  const [open, setOpen] = useState(false);
  // Pe calculator meniul stă strâns la iconițe și se deschide singur cât ții mouse-ul pe el.
  const [wide, setWide] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installHelp, setInstallHelp] = useState(false);
  const [installedDuringSession, setInstalledDuringSession] = useState(false);
  const standalone = useSyncExternalStore(subscribeDisplayMode, installedDisplayMode, falseOnServer);
  const installed = standalone || installedDuringSession;
  const isIOS = useSyncExternalStore(subscribeDevice, appleMobileDevice, falseOnServer);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalledDuringSession(true);
      setInstallPrompt(null);
      setInstallHelp(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // Conținutul paginii lasă loc doar pentru meniul strâns; cel deschis trece peste pagină.
  useEffect(() => {
    document.documentElement.style.setProperty("--side-w", "5rem");
  }, []);

  // Escape închide meniul de pe telefon.
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  const items: MenuItem[] =
    account === "company"
      ? [
          { href: "/aziende", icon: "home", label: t.accountHome },
          { href: "/aziende#noutati", icon: "news", label: JOBS[language].menu },
          { href: "/aziende#personal", icon: "search", label: t.findStaffSection },
          { href: "/aziende#mesaje", icon: "chat", label: MESSAGES[language].menu },
          { href: "/aziende#parteneriate", icon: "partners", label: PARTNERS[language].menu },
          // Plata, echipa și datele firmei sunt doar ale contului principal.
          ...(member
            ? [{ href: "/aziende#datele-firmei", icon: "user", label: TEAM[language].account } as const]
            : ([
                { href: "/aziende#echipa", icon: "team", label: TEAM[language].menu },
                { href: "/aziende#abonament", icon: "key", label: PLANS[language].menu },
                { href: "/aziende#datele-firmei", icon: "building", label: t.companyProfile },
              ] as const)),
          { href: "/aziende#notificari", icon: "bell", label: PUSH[language].menu },
          { href: "/aziende#contact-firma", icon: "mail", label: t.contactSection },
        ]
      : account === "worker"
        ? [
            { href: "/muncitor", icon: "home", label: t.accountHome },
            { href: "/muncitor#noutati", icon: "news", label: JOBS[language].menu },
            { href: "/muncitor#mesaje", icon: "chat", label: MESSAGES[language].menu },
            { href: "/muncitor#notificari", icon: "bell", label: PUSH[language].menu },
            { href: "/muncitor#disponibilitate", icon: "calendar", label: t.availability },
            { href: "/muncitor#datele-mele", icon: "user", label: t.myDetails },
            { href: "/muncitor#parola", icon: "key", label: t.changePassword },
            { href: link("/contact"), icon: "mail", label: t.contactShort },
          ]
        : [
            { href: link("/"), icon: "home", label: t.homeShort },
            { href: link("/companii"), icon: "building", label: HOME_UI[language].companies },
            { href: link("/pentru-muncitori"), icon: "user", label: HOME_UI[language].candidates },
            { href: link("/contact"), icon: "mail", label: t.contactShort },
            { href: link("/login"), icon: "key", label: t.signIn },
          ];

  const adminPanel = admin && pathname === "/admin";
  const adminItems: MenuItem[] = [
    { href: "/admin", icon: "home", label: "Acasă" },
    { href: "/admin#verificari", icon: "panel", label: "Verificări" },
    { href: "/admin#cereri", icon: "chat", label: "Cereri" },
    { href: "/admin#firme", icon: "building", label: "Firme" },
    { href: "/admin#muncitori", icon: "user", label: "Muncitori" },
    { href: "/admin#siguranta", icon: "key", label: "Siguranță" },
  ];
  if (adminPanel) items.splice(0, items.length, ...adminItems);
  else if (admin) items.unshift({ href: "/admin", icon: "panel", label: "Panou admin" });

  async function signOut() {
    // Notificările contului nu mai vin pe acest dispozitiv; fără internet, ieșirea nu așteaptă după ele.
    await Promise.race([pausePush(), new Promise((done) => setTimeout(done, 3_000))]);
    // Doar pe acest dispozitiv; altfel s-ar închide contul și pe telefon, și pe calculator.
    await supabase.auth.signOut({ scope: "local" });
    // Pagina se reîncarcă, ca să nu rămână date din cont pe ecran.
    window.location.replace(window.location.origin);
  }

  async function handleInstall(compact: boolean) {
    if (compact) setWide(true);
    if (installed) {
      setInstallHelp(true);
      return;
    }
    if (installPrompt) {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (outcome === "accepted") setInstalledDuringSession(true);
      else setInstallHelp(true);
      return;
    }
    setInstallHelp((value) => !value);
  }

  // Logoul stă pe mijloc, sus pe pagină. În aplicația de pe telefon imaginea apare doar aici,
  // foarte mică, lângă scrisul „Meniu”; pe pagină e numele scris.
  function panel(compact: boolean, drawer: boolean) {
    const itemClass = `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${compact ? "justify-center" : ""}`;
    return (
      <div className="flex h-full flex-col gap-4 p-4">
        {drawer && (
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            <Image src="/aplicatie/glob-192.png" alt="" width={28} height={28} className="size-7" />
            {t.menuOpen}
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t.menuClose}
            className="rounded-full p-2 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        )}

        {account && (
          // Ieșirea din cont stă lângă „Conectat”; în meniul strâns rămâne doar iconița ei.
          <div className={`flex h-9 shrink-0 items-center gap-2 ${compact ? "justify-center" : "justify-between"}`}>
            {!compact && (
              <span className="flex items-center gap-2 whitespace-nowrap rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                <span aria-hidden className="size-2 rounded-full bg-emerald-400" />
                {t.signedIn}
              </span>
            )}
            <button
              type="button"
              onClick={signOut}
              title={compact ? t.signOut : undefined}
              aria-label={t.signOut}
              className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl text-sm font-medium text-rose-300 transition hover:bg-white/10 ${compact ? "px-3" : "px-2"}`}
            >
              <Icon name="logout" />
              {!compact && <span>{t.signOut}</span>}
            </button>
          </div>
        )}

        {admin && !compact && (
          // Doar contul de admin: trece de la contul de firmă la cel de muncitor fără deconectare.
          <div className="grid gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">{t.adminViewAs}</span>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-amber-400/30 bg-amber-500/10 p-1">
              {(["company", "worker"] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => {
                    setAdminView(view);
                    const page = view === "worker" ? "/muncitor" : "/aziende";
                    // Dintr-o secțiune, „înapoi” nu se mai întoarce la ea.
                    if (hash) window.location.replace(page);
                    else window.location.assign(page);
                  }}
                  className={`rounded-lg px-2 py-1.5 text-sm font-semibold transition ${account === view && pathname !== "/admin" ? "bg-amber-400 text-slate-950" : "text-amber-100 hover:bg-white/10"}`}
                >
                  {view === "worker" ? t.adminWorker : t.adminCompany}
                </button>
              ))}
            </div>
          </div>
        )}

        <nav className="flex flex-col gap-1">
          {items.map((item) => {
            const [path, itemHash] = item.href.split("#");
            const active = pathname === path && (path === "/admin" || (itemHash ?? "") === hash);
            const cls = `${itemClass} ${active ? "silver font-semibold" : "text-slate-200 hover:bg-white/10"}`;
            const inner = (
              <>
                <span className="relative">
                  <Icon name={item.icon} />
                  {compact && unread > 0 && itemHash === "mesaje" && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-rose-500" />}
                </span>
                {!compact && <span className="min-w-0 flex-1">{item.label}</span>}
                {!compact && itemHash === "mesaje" && <UnreadBadge />}
              </>
            );
            // Legăturile cu # schimbă doar secțiunea pe aceeași pagină.
            return item.href.includes("#") ? (
              <a key={item.href} href={item.href} title={compact ? item.label : undefined} onClick={() => setOpen(false)} className={cls}>
                {inner}
              </a>
            ) : (
              <Link key={item.href} href={item.href} title={compact ? item.label : undefined} onClick={() => setOpen(false)} className={cls}>
                {inner}
              </Link>
            );
          })}
        </nav>

        {!installed && (
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => void handleInstall(compact)}
            title={compact ? t.installApp : undefined}
            aria-expanded={!compact && installHelp}
            className={`${itemClass} text-sky-200 hover:bg-sky-400/10`}
          >
            <Icon name="install" />
            {!compact && <span>{t.installApp}</span>}
          </button>
          {!compact && installHelp && (
            <p className="mx-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs leading-relaxed text-slate-300">
              {installed ? t.installAlready : isIOS ? t.installIOSHelp : t.installBrowserHelp}
            </p>
          )}
        </div>
        )}

        {!compact && (
          <div className="mt-auto border-t border-white/10 pt-4">
            <LanguageSwitcher up />
          </div>
        )}
      </div>
    );
  }

  const mobileMenuButton = (
    <button type="button" onClick={() => setOpen(true)} aria-label={t.menuOpen} aria-expanded={open} aria-haspopup="dialog"
      className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-center text-[0.65rem] font-semibold leading-tight text-slate-300">
      <Icon name="panel" />
      <span>{t.menuOpen}</span>
    </button>
  );

  return (
    <>
      {/* Antetul public afișează marca pe mijloc. */}
      <header className={`-mt-4 mb-3 grid lg:-mt-6 grid-cols-[3rem_1fr_3rem] items-center text-white ${account && !admin ? "workspace-desktop-header" : "workspace-public-header"}`}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t.menuOpen}
          aria-expanded={open}
          className="relative rounded-xl border border-white/15 bg-slate-900/80 p-2.5 text-white transition hover:bg-slate-800 lg:invisible"
        >
          {unread > 0 && <span className="absolute -right-1 -top-1 size-3 rounded-full bg-rose-500"><span className="sr-only">{MESSAGES[language].unread(unread)}</span></span>}
          <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        {/* În aplicația instalată pe telefon, lângă cele trei liniuțe stă doar numele scris, nu logoul. */}
        <div className="flex justify-center [@media(display-mode:standalone)_and_(max-width:1023.98px)]:hidden">
          <Logo />
        </div>
        <div className="col-span-2 hidden pl-3 [@media(display-mode:standalone)_and_(max-width:1023.98px)]:block">
          <Wordmark />
        </div>
      </header>

      {account && !admin && (
        <header className="workspace-mobile-header">
          <div className="workspace-brand"><span aria-hidden>F</span><strong>Fidelis <small>WorkForce</small></strong></div>
          <a className="workspace-menu-button" href={account === "company" ? "/aziende#notificari" : "/muncitor#notificari"} aria-label={PUSH[language].menu}>
            <Icon name="bell" />
          </a>
        </header>
      )}

      {!account && !admin && (
        <nav aria-label={t.menuOpen} className="workspace-mobile-nav fixed inset-x-0 top-0 z-40 grid grid-cols-5 border-b px-1 lg:hidden">
          {[...items.slice(0, 3), ...items.slice(4, 5)].map((item) => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-center text-[0.65rem] font-semibold leading-tight">
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
          {mobileMenuButton}
        </nav>
      )}

      {account && !adminPanel && (
        <nav
          aria-label={t.menuOpen}
          className="workspace-mobile-nav fixed inset-x-0 top-0 z-40 grid grid-cols-5 border-b px-1 lg:hidden"
        >
          {(account === "company"
            ? ["/aziende", "/aziende#personal", "/aziende#parteneriate", "/aziende#mesaje"]
            : ["/muncitor", "/muncitor#disponibilitate", "/muncitor#mesaje", "/muncitor#notificari"]
          ).map((href) => {
            const item = items.find((entry) => entry.href === href);
            if (!item) return null;
            const [path, fragment] = href.split("#");
            const active = pathname === path && ((fragment ?? "") === hash || (!fragment && hash === "noutati"));
            return (
              <a
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                title={item.label}
                className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-center text-[0.65rem] font-semibold leading-tight ${active ? "bg-sky-400/15 text-sky-200" : "text-slate-300"}`}
              >
                <Icon name={!fragment ? "news" : item.icon} />
                <span className="max-w-full truncate">{!fragment ? JOBS[language].menu : item.label}</span>
              </a>
            );
          })}
          {mobileMenuButton}
        </nav>
      )}

      {adminPanel && (
        <nav aria-label={t.menuOpen} className="workspace-mobile-nav fixed inset-x-0 top-0 z-40 grid grid-cols-5 border-b px-1 lg:hidden">
          {adminItems.slice(0, 4).map((item) => {
            const fragment = item.href.split("#")[1] ?? "";
            const active = fragment === hash || (!fragment && (hash === "acasa" || hash === ""));
            return (
              <a key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-center text-[0.65rem] font-semibold leading-tight">
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </a>
            );
          })}
          {mobileMenuButton}
        </nav>
      )}

      {/* Telefon: meniul complet se deschide din bara de sus. */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          role="dialog" aria-modal={open ? true : undefined} aria-label={t.menuOpen}
          className={`mobile-menu-sheet absolute inset-x-0 top-0 overflow-y-auto rounded-b-2xl border border-white/10 bg-slate-950 text-white shadow-2xl transition-transform duration-300 ${open ? "translate-y-0" : "-translate-y-full"}`}
        >
          {panel(false, true)}
        </aside>
      </div>

      {/* Calculator: meniul stă mereu în stânga. */}
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden border-r border-white/10 bg-slate-950/85 text-white shadow-2xl backdrop-blur transition-[width] duration-300 lg:block"
        style={{ width: wide ? "16rem" : "5rem" }}
        onMouseEnter={() => setWide(true)}
        onMouseLeave={() => setWide(false)}
        onFocus={() => setWide(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setWide(false);
        }}
      >
        {panel(!wide, false)}
      </aside>
      {(account || admin) && <PushPrompt admin={admin} />}
    </>
  );
}

// Fundalul, antetul și subsolul comune paginilor.
export function PageShell({
  children,
  width = "max-w-4xl",
  homeLink = false,
  fit = false,
}: {
  children: React.ReactNode;
  // În aplicație, pagina încape într-un ecran: conținutul pe mijloc, subsolul jos.
  fit?: boolean;
  width?: "max-w-md" | "max-w-2xl" | "max-w-4xl";
  // Butonul de întoarcere pe pagina principală, pe paginile de cont.
  homeLink?: boolean;
}) {
  const t = useTexts();
  const account = useAccount();
  const link = usePublicLink();
  const pathname = usePathname();
  // Cine e conectat se întoarce în contul lui, nu pe pagina principală.
  const accountPage = account === "worker" ? "/muncitor" : account === "company" ? "/aziende" : null;
  const backHref = accountPage ?? link("/");
  const showBack = homeLink && pathname !== accountPage;
  return (
    <main
      className={`side-menu-space mobile-workspace isolate min-h-screen px-4 py-8 text-white ${account ? "mobile-account max-lg:pb-24" : ""} ${
        fit ? "app:flex app:min-h-dvh app:flex-col app:pb-3 app:[&_footer]:mt-3 app-tiny:[&_footer]:mt-1 app-tiny:[&_footer]:text-xs" : ""
      }`}
    >
      {/* Fundalul stă pe loc, pe stratul lui: cu „bg-fixed”, telefonul îl redesena la fiecare derulare. */}
      <div
        aria-hidden
        className="workspace-background fixed inset-x-0 top-0 -z-10 h-lvh bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url('/sfondo.webp')",
        }}
      />
      <Header />
      <div className={`workspace-content mx-auto ${width} ${fit ? "app:flex app:w-full app:flex-1 app:flex-col" : ""}`}>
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
