"use client";

import Link from "next/link";
import { useAccount } from "./account";
import { CompanyCount } from "./company-count";
import { useTexts } from "./i18n";
import { Offer } from "./offer";
import { StaffCount } from "./staff-count";
import { PageShell } from "./ui";

// Cele două butoane mari: același stil, culori diferite.
const heroButton =
  "rounded-xl bg-gradient-to-r px-5 py-3 text-center font-semibold text-white shadow-lg transition hover:scale-[1.02] hover:brightness-110";

export default function Home() {
  const t = useTexts();
  const account = useAccount();

  return (
    <PageShell>
      <section className="mx-auto mb-14 max-w-2xl text-center">
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
          {t.homeTitle}{" "}
          <span className="inline-block bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
            {t.homeTitleAccent}
          </span>
        </h1>
        <p className="mt-4 whitespace-pre-line text-slate-200">{t.homeIntro}</p>
        <div className={`mt-6 grid gap-3 ${account ? "" : "sm:grid-cols-2"}`}>
          {account !== "company" && (
            <div className="grid gap-2">
              <Link
                href={account ? "/muncitor" : "/inregistrare"}
                className={`${heroButton} from-violet-600 to-indigo-500`}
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
              <Link href={account ? "/aziende" : "/aziende?nou"} className={`${heroButton} from-sky-600 to-teal-600`}>
                {t.findWorkers}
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
