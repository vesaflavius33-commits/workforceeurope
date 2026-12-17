"use client";

import Link from "next/link";
import { CompanyCount } from "./company-count";
import { useTexts } from "./i18n";
import { PageShell } from "./ui";
import { WorkerCategories } from "./worker-categories";

// Cele două butoane mari: același stil, culori diferite.
const heroButton =
  "rounded-xl bg-gradient-to-r px-5 py-3 text-center font-semibold text-white shadow-lg transition hover:scale-[1.02] hover:brightness-110";

export default function Home() {
  const t = useTexts();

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
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href="/inregistrare" className={`${heroButton} from-violet-600 to-indigo-500`}>
            {t.findJob}
          </Link>
          <Link href="/aziende" className={`${heroButton} from-sky-600 to-teal-600`}>
            {t.findWorkers}
          </Link>
        </div>
        <Link href="/muncitor" className="mt-4 inline-block text-sm text-violet-200 underline">
          {t.haveWorkerAccount}
        </Link>
      </section>

      <div className="grid gap-5">
        <WorkerCategories />
        <CompanyCount />
      </div>
    </PageShell>
  );
}
