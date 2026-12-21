"use client";

import { useState } from "react";
import { FIRST_PAGE } from "./account";
import { authMessage } from "./auth-message";
import { useTexts } from "./i18n";
import type { Message } from "./i18n/ro";
import { supabase } from "./supabase";
import { inputClass } from "./ui";

export function LoginForm({ styled = false }: { styled?: boolean }) {
  const t = useTexts();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Message | "">("");
  // „Am uitat parola” schimbă conținutul chenarului: cere doar e-mailul contului.
  const [resetting, setResetting] = useState(false);
  const [sent, setSent] = useState(false);

  function showReset(show: boolean) {
    setResetting(show);
    setStatus("");
    setSent(false);
  }

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setStatus(authMessage(error));
      setBusy(false);
      return;
    }
    const page = data.user.app_metadata.admin === true ? "/admin" : FIRST_PAGE[data.user.user_metadata.worker ? "worker" : "company"];
    if (window.location.pathname !== page.split("#")[0]) return window.location.replace(page);
    // Pe aceeași pagină, schimbarea de după # nu reîncarcă singură.
    // Din e-mailul despre un mesaj nou se ajunge direct la „Mesaje”.
    if (window.location.hash !== "#mesaje") window.history.replaceState(null, "", page);
    window.location.reload();
  }

  async function resetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      // Fără #: Supabase adaugă el după # datele de intrare, iar cu două # sesiunea nu se mai citește.
      // /muncitor duce apoi fiecare cont la formularul de parolă.
      redirectTo: `${window.location.origin}/muncitor?parola`,
    });
    setBusy(false);
    if (error) setStatus(authMessage(error));
    else setSent(true);
  }

  const boxClass = "wide-form grid gap-3 app-low:gap-2 app-low:p-3 app-tiny:gap-1.5 app-tiny:p-2.5 rounded-2xl border border-[#a8c6c0] bg-gradient-to-br from-[#eef6f4] to-[#dcebe7] p-4 text-left shadow-xl";

  if (resetting) {
    return (
      <form key="reset" onSubmit={resetPassword} className={styled ? "login-styled-form" : boxClass}>
        <h2 className="text-center text-base font-semibold text-ink">{t.forgotPassword}</h2>
        {sent ? (
          <p role="status" className="text-center text-sm text-emerald-800">
            <span className="block break-all font-semibold">{email}</span>
            {t.resetSent}
          </p>
        ) : (
          <>
            <p className="text-center text-sm text-ink-soft app-tiny:text-xs">{t.resetHelp}</p>
            <input type="email" required autoFocus autoComplete="email" placeholder={t.email} aria-label={t.email} value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} app-low:py-2`} />
            <button type="submit" disabled={busy} className="btn btn-primary w-full py-2.5 disabled:opacity-60">{t.resetSend}</button>
            {status && <p role="alert" className="text-center text-sm text-rose-800">{t.messages[status]}</p>}
          </>
        )}
        <button type="button" onClick={() => showReset(false)} className="text-center text-sm text-petrol underline">← {t.backToLogin}</button>
      </form>
    );
  }

  return (
    <form key="login" onSubmit={signIn} className={styled ? "login-styled-form" : boxClass}>
      <h2 className={styled ? "sr-only" : "text-center text-base font-semibold text-ink app-tiny:sr-only"}>{t.homeLoginTitle}</h2>
      <label className={styled ? "login-field" : undefined}>{styled && <span>{t.email}</span>}<input type="email" required autoComplete="email" placeholder={t.email} aria-label={t.email} value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} app-low:py-2`} /></label>
      <label className={styled ? "login-field" : undefined}>{styled && <span>{t.passwordShort}</span>}<input type="password" required autoComplete="current-password" placeholder={t.passwordShort} aria-label={t.passwordShort} value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} app-low:py-2`} /></label>
      <button type="submit" disabled={busy} className={styled ? "btn btn-primary login-submit" : "btn btn-ghost w-full border border-ink/15 py-2.5 app-low:py-2 font-semibold"}>{t.signIn}</button>
      <button type="button" onClick={() => showReset(true)} className="text-center text-sm text-petrol underline">{t.forgotPassword}</button>
      {status && <p className="text-center text-sm text-rose-800">{t.messages[status]}</p>}
    </form>
  );
}
