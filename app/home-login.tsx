"use client";

import { useState } from "react";
import { authMessage } from "./auth-message";
import { useTexts } from "./i18n";
import type { Message } from "./i18n/ro";
import { supabase } from "./supabase";
import { inputClass } from "./ui";

// Un singur formular pentru ambele tipuri de cont; pagina principală redirecționează după login.
export function HomeLogin() {
  const t = useTexts();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Message | "">("");
  const [sent, setSent] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    setSent(false);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setStatus(authMessage(error));
    setBusy(false);
  }

  async function resetPassword() {
    setStatus("");
    setSent(false);
    if (!email) {
      setStatus("emailNeeded");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/muncitor#parola`,
    });
    if (error) setStatus(authMessage(error));
    else setSent(true);
  }

  return (
    <form
      onSubmit={signIn}
      className="grid gap-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-left shadow-xl backdrop-blur"
    >
      <h2 className="text-center text-base font-semibold text-slate-100">{t.homeLoginTitle}</h2>
      <input
        type="email"
        required
        autoComplete="email"
        placeholder={t.email}
        aria-label={t.email}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={inputClass}
      />
      <input
        type="password"
        required
        autoComplete="current-password"
        placeholder={t.passwordShort}
        aria-label={t.passwordShort}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={inputClass}
      />
      <button
        type="submit"
        disabled={busy}
        className="btn btn-ghost w-full border border-white/20 py-2.5 font-semibold"
      >
        {t.signIn}
      </button>
      <button type="button" onClick={resetPassword} className="text-center text-sm text-sky-200 underline">
        {t.forgotPassword}
      </button>
      {status && <p className="text-center text-sm text-rose-300">{t.messages[status]}</p>}
      {sent && <p className="text-center text-sm text-emerald-300">{t.resetSent}</p>}
    </form>
  );
}
