"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTexts } from "../i18n";
import type { Message } from "../i18n/ro";
import { LoginForm } from "../login-form";
import { supabase } from "../supabase";
import {
  PageShell,
  secondaryButton,
} from "../ui";
import { loadSample, WorkerProfile, type MyWorker } from "./worker-profile";

// Ce vede adminul în contul de muncitor: un om inventat, nimic nu se salvează.
const SAMPLE_WORKER: MyWorker = {
  full_name: "Ion Popescu",
  phone: "+40 700 000 000",
  city: "București",
  category: "zidarie",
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
      setWorker(loadSample(SAMPLE_WORKER));
    } else {
      router.replace(`/aziende${window.location.hash}`); // este un cont de firmă; păstrează și secțiunea cerută
      return;
    }
    setChecking(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      // Din e-mailul „Am uitat parola”.
      const fromReset = new URLSearchParams(window.location.search).has("parola");
      if (data.session && fromReset) {
        const admin = data.session.user.app_metadata?.admin === true;
        // Adminul trece prin codul de pe telefon: fără el, Supabase nu schimbă parola.
        window.location.replace(admin ? "/admin#parola" : "/muncitor#parola");
      } else if (data.session) openProfile();
      else {
        if (fromReset) setStatus("resetLinkExpired");
        setChecking(false);
      }
    });
    // Se verifică o singură dată, la deschiderea paginii.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (checking) {
    return (
      <PageShell width="max-w-md" wide homeLink>
        <p className="text-center text-slate-300">{t.loading}</p>
      </PageShell>
    );
  }

  if (worker) {
    return (
      <PageShell
        homeLink
        width="max-w-4xl"
      >
        <WorkerProfile initial={worker} preview={preview} />
      </PageShell>
    );
  }

  return (
    <PageShell width="max-w-md" wide homeLink>
      {status && (
        <p role="alert" className="mb-4 rounded-xl border border-amber-200/40 bg-slate-950/80 px-4 py-3 text-center text-sm text-amber-50">
          {t.messages[status]}
        </p>
      )}
      <LoginForm />
      <Link href="/inregistrare" className={`${secondaryButton} mt-4 block lg:mx-auto lg:max-w-md`}>
        {t.noWorkerAccount}
      </Link>
    </PageShell>
  );
}
