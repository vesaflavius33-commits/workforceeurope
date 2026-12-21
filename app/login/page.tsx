"use client";

import { LoginForm } from "../login-form";
import { FIRST_PAGE, useAccountInfo } from "../account";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLanguage } from "../i18n";
import type { Language } from "../languages";
import { PageShell } from "../ui";

const copy: Record<Language, { title: string; intro: string }> = {
  ro: { title: "Bine ai revenit", intro: "Autentifică-te pentru a continua în rețeaua Fidelis WorkForce." },
  en: { title: "Welcome back", intro: "Sign in to continue to the Fidelis WorkForce network." },
  it: { title: "Bentornato", intro: "Accedi per continuare nella rete Fidelis WorkForce." },
  de: { title: "Willkommen zurück", intro: "Melden Sie sich an, um im Fidelis WorkForce Netzwerk fortzufahren." },
};

export default function LoginPage() {
  const { account, admin } = useAccountInfo();
  const router = useRouter();
  const text = copy[useLanguage()];

  useEffect(() => {
    if (account) router.replace(admin ? "/admin" : FIRST_PAGE[account]);
  }, [account, admin, router]);

  return (
    <PageShell width="max-w-md" wide homeLink>
      <section className="login-presentation">
        <header className="login-presentation-header">
          <div className="login-presentation-brand"><span>Fidelis</span> <span>WorkForce</span></div>
          <h1>{text.title}</h1>
          <p>{text.intro}</p>
        </header>
        <div className="login-presentation-form"><LoginForm styled /></div>
      </section>
    </PageShell>
  );
}