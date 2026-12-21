"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { supabase } from "./supabase";

export type Account = "worker" | "company" | null;

// Prima pagină după conectare, pentru ambele tipuri de cont: „Noutăți”.
export const FIRST_PAGE = { worker: "/muncitor#noutati", company: "/aziende#noutati" } as const;

// Contul de admin (app_metadata.admin, pus doar din Supabase) vede ambele părți:
// în meniu alege „Firmă” sau „Muncitor”, iar alegerea se ține minte în browser.
const VIEW_KEY = "fidelis-admin-view";
export function adminView(): "worker" | "company" {
  return localStorage.getItem(VIEW_KEY) === "worker" ? "worker" : "company";
}
export function setAdminView(view: "worker" | "company") {
  localStorage.setItem(VIEW_KEY, view);
}

// Cine este conectat în acest browser; null = vizitator.
export function useAccount() {
  return useAccountInfo().account;
}

export function useAccountInfo() {
  const [info, setInfo] = useState<{ account: Account; admin: boolean; member: boolean }>({ account: null, admin: false, member: false });

  useEffect(() => {
    // Se apelează și la pornire, cu sesiunea păstrată în browser.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const admin = session?.user.app_metadata?.admin === true;
      setInfo({
        admin,
        member: session?.user.app_metadata?.company_member === true, // coleg invitat de o firmă
        account: !session
          ? null
          : admin
            ? adminView()
            : session.user.user_metadata.worker
              ? "worker"
              : "company",
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return info;
}

// Partea de după # din adresă (ex. „personal”), actualizată când alegi din meniu.
function onHashChange(callback: () => void) {
  window.addEventListener("hashchange", callback);
  // „Înapoi” către o adresă cu alt „?” nu dă hashchange.
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
  };
}
export function useHash() {
  return useSyncExternalStore(
    onHashChange,
    () => decodeURIComponent(window.location.hash.slice(1)),
    () => ""
  );
}

// Meniul „Conectat” duce la o parte a paginii contului (#disponibilitate, #parola...).
// Pagina contului se încarcă după sesiune, deci derularea se face când e gata.
export function useHashTarget(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    function go() {
      const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!el) return;
      const details = el instanceof HTMLDetailsElement ? el : el.querySelector(":scope > details");
      if (details instanceof HTMLDetailsElement) details.open = true;
      // Și chenarele în care stă (ex. „Schimbă parola” din „Profilul firmei”).
      for (let p = el.parentElement?.closest("details"); p; p = p.parentElement?.closest("details")) {
        p.open = true;
      }
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [ready]);
}
