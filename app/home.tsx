"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FIRST_PAGE, useAccountInfo } from "./account";
import { companyPageCopy } from "./company-page-copy";
import { HOME_UI } from "./home-ui";
import { useLanguage, usePublicLink } from "./i18n";
import { LoginForm } from "./login-form";
import { HomeLaunchOffer } from "./plans";
import { Icon, PageShell } from "./ui";
import { workerPageCopy } from "./worker-page-copy";

export function Home() {
  const language = useLanguage();
  const copy = HOME_UI[language];
  const company = companyPageCopy[language];
  const worker = workerPageCopy[language];
  const link = usePublicLink();
  const { account, admin } = useAccountInfo();
  const router = useRouter();

  useEffect(() => {
    if (account) router.replace(admin ? "/admin" : FIRST_PAGE[account]);
  }, [account, admin, router]);

  if (account) return null;

  return (
    <PageShell width="max-w-4xl">
      <div className="home-presentation">
        <section className="home-hero">
          <h1>{copy.title} <span>{copy.accent}</span></h1>
          <p>{copy.intro}</p>
          <div className="home-actions">
            <Link href="/aziende?nou" className="home-join home-company">{copy.companyJoin}</Link>
            <Link href="/inregistrare" className="home-join home-worker">{copy.workerJoin}</Link>
          </div>
        </section>

        <HomeLaunchOffer />
        <h2 className="home-section-title">{copy.explore}</h2>
        <div className="home-cards">
          <section className="home-card">
            <div className="home-card-heading"><span className="home-icon home-icon-company"><Icon name="building" /></span>
            <h3>{copy.companies}</h3></div>
            <p>{company.intro}</p>
            <ul>
              <li>{company.peoplePoints[0]}</li>
              <li>{company.partnersBody}</li>
              <li>{company.nonEuTitle}</li>
            </ul>
            <div className="home-card-actions">
              <Link href="/aziende?nou" className="home-join home-company">{copy.companyJoin}</Link>
              <Link href={link("/companii")} className="home-more">{copy.learnMore} →</Link>
            </div>
          </section>
          <section className="home-card">
            <div className="home-card-heading"><span className="home-icon home-icon-worker"><Icon name="user" /></span>
            <h3>{copy.candidates}</h3></div>
            <p>{worker.benefits[0].body}</p>
            <ul>
              {worker.benefits.slice(1, 4).map((benefit) => <li key={benefit.title}>{benefit.title}</li>)}
            </ul>
            <div className="home-card-actions">
              <Link href="/inregistrare" className="home-join home-worker">{copy.workerJoin}</Link>
              <Link href={link("/pentru-muncitori")} className="home-more">{copy.learnMore} →</Link>
            </div>
          </section>
        </div>
        <section className="home-login">
          <h2>{copy.login}</h2>
          <p>{copy.loginIntro}</p>
          <LoginForm />
        </section>
      </div>
    </PageShell>
  );
}
