"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAccountInfo } from "./account";
import { LoginForm } from "./login-form";
import { useTexts } from "./i18n";
import { Offer } from "./offer";
import { LaunchOffer } from "./plans";
import { PageShell } from "./ui";

// Cele două butoane mari: același stil, culori diferite.
const heroButton =
  "btn w-full px-5 py-3 app-low:py-2.5 app-tiny:py-2 sm:h-20";

export default function Home() {
  const t = useTexts();
  const { account, admin } = useAccountInfo();
  const router = useRouter();

  // Cine e conectat nu mai vede pagina de prezentare: ajunge direct în contul lui.
  useEffect(() => {
    if (account) router.replace(admin ? "/admin" : account === "worker" ? "/muncitor" : "/aziende");
  }, [account, admin, router]);

  return (
    <PageShell fit>
      <section className="mx-auto mb-4 max-w-2xl text-center sm:mb-10 lg:mb-5 lg:max-w-4xl app:my-auto app:w-full">
        {!account && <LaunchOffer short />}
        <h1 className="text-[2rem] font-bold leading-tight app:text-2xl app:leading-tight app-tiny:text-xl sm:text-5xl lg:text-[2.5rem]">
          {t.homeTitle}{" "}
          <span className="inline-block bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
            {t.homeTitleAccent}
          </span>
        </h1>
        <p className="mt-3 whitespace-pre-line text-slate-200 app:mt-1.5 app:text-sm app-tiny:hidden">{t.homeIntro}</p>
        {/* Pe calculator: conectarea în stânga, înregistrarea în dreapta, totul într-un ecran. */}
        <div className={account ? "" : "mt-5 grid gap-3 app:mt-3 app-tiny:mt-2 app-low:gap-2 lg:grid-cols-2 lg:gap-5"}>
        {!account && <LoginForm />}
        <div className={`grid gap-3 app-low:gap-2 ${account ? "" : "sm:grid-cols-2 lg:grid-cols-1 lg:content-center lg:gap-5"}`}>
          {account !== "company" && (
            <div className="grid content-start gap-3">
              <Link
                href={account ? "/muncitor" : "/inregistrare"}
                className={`${heroButton} btn-worker`}
              >
                {account ? t.goToMyPage : t.findJob}
              </Link>
            </div>
          )}
          {account !== "worker" && (
            <div className="grid content-start gap-3">
              <Link href={account ? "/aziende" : "/aziende?nou"} className={`${heroButton} btn-company`}>
                {account ? t.findWorkers : t.registerCompany}
              </Link>
            </div>
          )}
        </div>
        </div>
      </section>

      <Offer />
    </PageShell>
  );
}
