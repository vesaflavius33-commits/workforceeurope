"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAccount } from "./account";
import { CompanyCount } from "./company-count";
import { useTexts } from "./i18n";
import { Offer } from "./offer";
import { StaffCount } from "./staff-count";
import { PageShell } from "./ui";

// Cele două butoane mari: același stil, culori diferite.
const heroButton =
  "btn px-5 py-3";

export default function Home() {
  const t = useTexts();
  const account = useAccount();
  const router = useRouter();

  // Cine e conectat nu mai vede pagina de prezentare: ajunge direct în contul lui.
  useEffect(() => {
    if (account) router.replace(account === "worker" ? "/muncitor" : "/aziende");
  }, [account, router]);

  return (
    <PageShell>
      <section className="mx-auto mb-4 max-w-2xl text-center sm:mb-10">
        <h1 className="text-[2rem] font-bold leading-tight sm:text-5xl">
          {t.homeTitle}{" "}
          <span className="inline-block bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
            {t.homeTitleAccent}
          </span>
        </h1>
        <p className="mt-3 whitespace-pre-line text-slate-200">{t.homeIntro}</p>
        <div className={`mt-5 grid gap-3 ${account ? "" : "sm:grid-cols-2"}`}>
          {account !== "company" && (
            <div className="grid gap-2">
              <Link
                href={account ? "/muncitor" : "/inregistrare"}
                className={`${heroButton} btn-worker`}
              >
                {account ? t.goToMyPage : t.findJob}
              </Link>
              {!account && (
                <Link href="/muncitor" className="text-sm text-violet-200 underline">
                  {t.haveWorkerAccount}
                </Link>
              )}
            </div>
          )}
          {account !== "worker" && (
            <div className="grid gap-2">
              <Link href={account ? "/aziende" : "/aziende?nou"} className={`${heroButton} btn-company`}>
                {account ? t.findWorkers : t.registerCompany}
              </Link>
              {!account && (
                <Link href="/aziende" className="text-sm text-sky-200 underline">
                  {t.haveCompanyAccount}
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      <Offer />

      <div className="grid gap-5 sm:grid-cols-2">
        <StaffCount />
        <CompanyCount />
      </div>
    </PageShell>
  );
}
