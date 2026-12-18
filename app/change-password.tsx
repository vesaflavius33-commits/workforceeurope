"use client";

import { useState } from "react";
import { authMessage } from "./auth-message";
import { useTexts } from "./i18n";
import type { Message } from "./i18n/ro";
import { supabase } from "./supabase";
import { cardClass, inputClass, secondaryButton } from "./ui";

// Schimbarea parolei, în contul personal și în contul firmei.
// `nested`: în interiorul altui chenar (la firmă, în „Profilul firmei”), fără chenar propriu.
export function ChangePassword({ nested = false }: { nested?: boolean }) {
  const t = useTexts();
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Message | "ok" | "">("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    setStatus(error ? authMessage(error) : "ok");
    if (!error) setPassword("");
  }

  return (
    <details
      id="parola"
      className={nested ? "scroll-mt-4 border-t border-white/10 pt-4" : `${cardClass} mt-4 scroll-mt-4`}
    >
      <summary className="cursor-pointer font-semibold">{t.changePassword}</summary>
      <form onSubmit={save} className="mt-4 grid gap-3">
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder={t.password}
          aria-label={t.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
        <button type="submit" className={secondaryButton}>{t.changePassword}</button>
        {status && (
          <p className={`text-center text-sm ${status === "ok" ? "text-emerald-300" : "text-rose-300"}`}>
            {status === "ok" ? t.passwordChanged : t.messages[status]}
          </p>
        )}
      </form>
    </details>
  );
}
