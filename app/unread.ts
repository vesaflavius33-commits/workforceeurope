"use client";

import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "./supabase";

// În câte discuții sunt mesaje necitite: numărul din meniu și din pagina contului.
let count = 0;
const listeners = new Set<() => void>();

export async function refreshUnread() {
  const { data } = await supabase.rpc("chat_unread");
  if (typeof data !== "number" || data === count) return;
  count = data;
  listeners.forEach((listener) => listener());
}

export function useUnread() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => count,
    () => 0
  );
}

// Întreabă o dată pe minut și când te întorci la pagină; cu pagina ascunsă, deloc.
export function useUnreadCheck(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const check = () => document.visibilityState === "visible" && void refreshUnread();
    check();
    const timer = setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [active]);
}
