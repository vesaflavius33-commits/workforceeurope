"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { supabase } from "./supabase";

export type Account = "worker" | "company" | null;

// Cine este conectat în acest browser; null = vizitator.
export function useAccount() {
  const [account, setAccount] = useState<Account>(null);

  useEffect(() => {
    // Se apelează și la pornire, cu sesiunea păstrată în browser.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccount(
        session ? (session.user.user_metadata.worker ? "worker" : "company") : null
      );
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return account;
}

// Partea de după # din adresă (ex. „personal”), actualizată când alegi din meniu.
function onHashChange(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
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
