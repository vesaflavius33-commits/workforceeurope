"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Butonul „înapoi” din orice secțiune duce direct în prima pagină a contului, nu prin toate
// secțiunile văzute. În istoric stă mereu cel mult o pagină peste cea a contului: o secțiune
// nouă îi ia locul celei vechi.
const HOMES = ["/aziende", "/muncitor", "/admin"];

// Ținem minte ce adresă stă chiar peste prima pagină a contului și care este aceea.
const KEY = "fidelis-over-home";
type Place = Pick<URL, "pathname" | "search" | "hash">;
const inAccount = (p: Place) => HOMES.includes(p.pathname);
const isHome = (p: Place) => inAccount(p) && p.hash.length < 2;
const name = (p: Place) => (inAccount(p) ? p.pathname + p.hash : p.pathname);
const full = (p: Place) => p.pathname + p.search + p.hash;

// Prima pagină aflată dedesubt, dacă adresa de acum stă chiar peste ea.
function homeBelow(): string | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    return saved?.at === name(window.location) ? saved.home : null;
  } catch {
    return null;
  }
}
function remember(at: Place, home: string) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ at: name(at), home }));
  } catch {}
}

// Ajuns în prima pagină, ce a stat peste ea nu mai contează.
function forgetAtHome() {
  try {
    if (isHome(window.location)) sessionStorage.removeItem(KEY);
  } catch {}
}

// pushState și replaceState nu anunță singure schimbarea de după #.
function announce() {
  window.scrollTo(0, 0);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

// O secțiune deschisă direct (din notificare sau e-mail) nu are contul dedesubt: îl punem acum.
// Se cheamă după o apăsare; altfel Chrome sare peste pagina adăugată.
function addHomeBelow() {
  const here = window.location;
  if (!inAccount(here) || isHome(here) || homeBelow()) return;
  const section = full(here);
  window.history.replaceState(null, "", here.pathname);
  window.history.pushState(null, "", section);
  remember(here, here.pathname);
}

// Întoarce true dacă s-a ocupat de deschidere; altfel merge legătura obișnuită.
function go(to: URL, replacePage: (href: string) => void): boolean {
  const here = window.location;
  if (name(to) === name(here) && to.hash === here.hash) return false;
  addHomeBelow();
  const samePath = to.pathname === here.pathname;

  if (isHome(here)) {
    if (samePath) {
      window.history.pushState(null, "", full(to));
      remember(to, here.pathname);
      announce();
      return true;
    }
    if (!inAccount(to)) remember(to, here.pathname);
    return false;
  }

  const home = homeBelow();
  if (!home) return false;
  if (isHome(to)) {
    if (to.pathname !== home) return false;
    window.history.back();
    return true;
  }
  if (inAccount(to) && to.pathname !== home) return false;
  remember(to, home);
  if (samePath && inAccount(to)) {
    window.history.replaceState(null, "", full(to));
    announce();
  } else if (samePath || inAccount(to)) {
    window.location.replace(full(to));
  } else {
    replacePage(full(to));
  }
  return true;
}

// Deschide din cod o secțiune a paginii de acum („” = prima pagină a contului).
export function openSection(section: string) {
  const { pathname, origin } = window.location;
  go(new URL(pathname + (section && `#${section}`), origin), () => {});
}

// Pentru cine este conectat: toate legăturile site-ului trec pe aici.
export function useBackToAccount(signedIn: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!signedIn) return;
    forgetAtHome();
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented) return;
      addHomeBelow();
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((link.target && link.target !== "_self") || link.hasAttribute("download") || link.origin !== window.location.origin) return;
      if (go(new URL(link.href), (href) => router.replace(href))) e.preventDefault();
    }
    // O notificare apăsată cu aplicația deschisă adaugă singură o secțiune peste cea de acum.
    function onHash(e: HashChangeEvent) {
      forgetAtHome();
      const here = window.location;
      // newURL diferit: anunțul întârziat al pasului înapoi făcut mai jos.
      if (!e.oldURL || e.newURL !== here.href || !inAccount(here) || isHome(here)) return;
      let saved: { at?: string; home?: string } | null = null;
      try {
        saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
      } catch {}
      const old = new URL(e.oldURL);
      if (saved?.home !== here.pathname || saved.at !== name(old)) {
        if (isHome(old) && old.pathname === here.pathname) remember(here, here.pathname);
        return;
      }
      const section = full(here);
      window.addEventListener("popstate", () => {
        window.history.replaceState(null, "", section);
        remember(window.location, window.location.pathname);
        announce();
      }, { once: true });
      window.history.back();
    }
    // Înaintea legăturilor din pagină, care altfel ar adăuga încă un pas în istoric.
    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", forgetAtHome);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", forgetAtHome);
    };
  }, [signedIn, router]);
}
