"use client";

import { useEffect, useState } from "react";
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
