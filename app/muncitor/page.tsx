"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authMessage } from "../auth-message";
import { useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { supabase } from "../supabase";
import {
  cardClass,
  inputClass,
  PageShell,
  primaryButton,
  secondaryButton,
} from "../ui";
import { WorkerProfile, type MyWorker } from "./worker-profile";

// Ce vede adminul în contul de muncitor: un om inventat, nimic nu se salvează.
const SAMPLE_WORKER: MyWorker = {
  full_name: "Ion Popescu",
  phone: "+40 700 000 000",
  city: "București",
  category: "constructii",
  field: "Zidar",
  experience_years: 5,
  certificates: "",
  available: true,
  birth_date: "1990-05-10",
  employed: false,
  start_type: "now",
  notice_days: null,
  available_from: null,
};

export default function Muncitor() {
  const t = useTexts();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [worker, setWorker] = useState<MyWorker | null>(null);
  const [status, setStatus] = useState<Message | "">("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [preview, setPreview] = useState(false);

  async function openProfile() {
    const { data, error } = await supabase.rpc("open_my_worker");
    const { data: session } = await supabase.auth.getSession();
    const admin = session.session?.user.app_metadata?.admin === true;
    if (error) setStatus("profileLoadFailed");
    else if (data) setWorker(data as MyWorker);
    else if (admin) {
      // Adminul nu are profil de muncitor: vede pagina cu date de exemplu.
      setPreview(true);
      setWorker(SAMPLE_WORKER);
    } else {
      router.replace(`/aziende${window.location.hash}`); // este un cont de firmă; păstrează și secțiunea cerută
      return;
    }
    setChecking(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) openProfile();
      else setChecking(false);
    });
    // Se verifică o singură dată, la deschiderea paginii.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setSent(false);
    setStatus("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setStatus(authMessage(error));
    else await openProfile();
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
      redirectTo: `${window.location.origin}/muncitor`,
    });
    if (error) setStatus(authMessage(error));
    else setSent(true);
  }

  if (checking) {
    return (
      <PageShell width="max-w-md" homeLink>
        <p className="text-center text-slate-300">{t.loading}</p>
      </PageShell>
    );
  }

  if (worker) {
    return (
      <PageShell
        homeLink
        width="max-w-2xl"
      >
        <WorkerProfile initial={worker} preview={preview} />
      </PageShell>
    );
  }

  return (
    <PageShell width="max-w-md" homeLink>
      <h1 className="mb-8 text-center text-4xl font-bold">{t.workerAccount}</h1>
      <form onSubmit={signIn} className={`${cardClass} grid gap-4`}>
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
        <button type="submit" disabled={busy} className={primaryButton}>
          {t.signIn}
        </button>
        <button type="button" onClick={resetPassword} className="text-sm text-violet-300 underline">
          {t.forgotPassword}
        </button>
        {status && <p className="text-center text-sm text-rose-300">{t.messages[status]}</p>}
        {sent && <p className="text-center text-sm text-emerald-300">{t.resetSent}</p>}
      </form>
      <Link href="/inregistrare" className={`${secondaryButton} mt-4 block`}>
        {t.noWorkerAccount}
      </Link>
    </PageShell>
  );
}
