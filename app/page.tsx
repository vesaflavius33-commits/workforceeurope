"use client";

import Link from "next/link";
import { CompanyCount } from "./company-count";
import { useTexts } from "./i18n";
import { NonEuWorkers } from "./non-eu-workers";
import { PageShell, primaryButton, secondaryButton } from "./ui";
import { WorkerCategories } from "./worker-categories";

export default function Home() {
  const t = useTexts();

  return (
    <PageShell>
      <section className="mx-auto mb-14 max-w-2xl text-center">
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
          {t.homeTitle}{" "}
          <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
            {t.homeTitleAccent}
          </span>
        </h1>
        <p className="mt-4 text-slate-200">{t.homeIntro}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href="/inregistrare" className={primaryButton}>
            {t.findJob}
          </Link>
          <Link href="/aziende" className={secondaryButton}>
            {t.findWorkers}
          </Link>
        </div>
        <Link href="/muncitor" className="mt-4 inline-block text-sm text-violet-200 underline">
          {t.haveWorkerAccount}
        </Link>
      </section>

      <div className="grid gap-5">
        <WorkerCategories />
        <NonEuWorkers />
        <CompanyCount />
      </div>
    </PageShell>
  );
}
