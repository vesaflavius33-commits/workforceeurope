"use client";

import Link from "next/link";
import { useState } from "react";
import { authMessage } from "./auth-message";
import { useTexts } from "./i18n";
import type { Message } from "./i18n/ro";
import { supabase } from "./supabase";
import { inputClass } from "./ui";

// Conectarea direct de pe pagina principală, deasupra butonului mare de înregistrare.
// După conectare, pagina principală trimite singură omul în contul lui.
export function HomeLogin({ kind }: { kind: "worker" | "company" }) {
  const t = useTexts();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Message | "">("");
  const worker = kind === "worker";

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setStatus(authMessage(error));
    setBusy(false);
  }

  return (
    <form
      onSubmit={signIn}
      className={`grid gap-3 rounded-2xl border p-4 text-left shadow-xl backdrop-blur ${
        worker ? "border-violet-400/30 bg-violet-950/40" : "border-sky-400/30 bg-sky-950/40"
      }`}
    >
      <h2 className={`text-center text-base font-semibold ${worker ? "text-violet-100" : "text-sky-100"}`}>
        {worker ? t.loginWorkerTitle : t.loginCompanyTitle}
      </h2>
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
      <Link
        href={worker ? "/muncitor" : "/aziende"}
        className={`text-center text-sm underline ${worker ? "text-violet-200" : "text-sky-200"}`}
      >
        {t.forgotPassword}
      </Link>
      {status && <p className="text-center text-sm text-rose-300">{t.messages[status]}</p>}
    </form>
  );
}
