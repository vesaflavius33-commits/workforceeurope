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

function WelcomeIllustration() {
  return (
    <svg className="welcome-illustration" viewBox="0 0 280 230" fill="none" aria-hidden>
      <circle cx="142" cy="114" r="95" stroke="#a9d0ef" strokeOpacity=".16" />
      <circle cx="142" cy="114" r="72" stroke="#a9d0ef" strokeOpacity=".18" />
      <path d="M75 132 140 70 210 137 75 132" stroke="#b6d5ed" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="4 5" />
      <rect x="106" y="33" width="68" height="68" rx="18" fill="#264e71" stroke="#e4c78c" />
      <path d="M125 81V53h20v28m0-19h12v19m-36 0h40m-29-21h5m-5 7h5m-5 7h5m13-3h4m-4 7h4" stroke="#f3d9a1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="40" y="105" width="65" height="65" rx="18" fill="#1e405f" stroke="#80b5dc" />
      <circle cx="72.5" cy="127" r="9" stroke="#c5e2f9" strokeWidth="2" />
      <path d="M55 155c2-10 9-15 17.5-15S88 145 90 155" stroke="#c5e2f9" strokeWidth="2" strokeLinecap="round" />
      <rect x="180" y="108" width="65" height="65" rx="18" fill="#1e405f" stroke="#80b5dc" />
      <path d="M197 128h30v17h-16l-8 7v-7h-6z" stroke="#c5e2f9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="142" cy="197" r="3" fill="#e4c78c" />
    </svg>
  );
}

export function Home({ offerOpen }: { offerOpen: boolean }) {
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
      <div className="home-presentation welcome-page">
        <section className="home-hero welcome-hero">
          <div className="welcome-hero-copy">
            <h1>{copy.title} <span>{copy.accent}</span></h1>
            <p>{copy.intro}</p>
            <div className="home-actions">
              <Link href="/aziende?nou" className="home-join home-company">{copy.companyJoin}</Link>
              <Link href="/inregistrare" className="home-join home-worker">{copy.workerJoin}</Link>
            </div>
          </div>
          <WelcomeIllustration />
        </section>

        <HomeLaunchOffer initial={offerOpen} />

        <section className="welcome-explore" aria-labelledby="welcome-explore-title">
          <h2 id="welcome-explore-title" className="home-section-title">{copy.explore}</h2>
          <div className="home-cards">
            <section className="home-card">
              <div className="home-card-heading">
                <span className="home-icon home-icon-company"><Icon name="building" /></span>
                <h3>{copy.companies}</h3>
              </div>
              <p>{company.intro}</p>
              <ul>
                <li>{company.peoplePoints[0]}</li>
                <li>{company.peoplePoints[3]}</li>
                <li>{company.partnersBody}</li>
                <li>{company.nonEuTitle}</li>
              </ul>
              <div className="home-card-actions">
                <Link href="/aziende?nou" className="home-join home-company">{copy.companyJoin}</Link>
                <Link href={link("/companii")} className="home-more">{copy.learnMore} →</Link>
              </div>
            </section>
            <section className="home-card">
              <div className="home-card-heading">
                <span className="home-icon home-icon-worker"><Icon name="user" /></span>
                <h3>{copy.candidates}</h3>
              </div>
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
        </section>

        <section className="home-login welcome-login">
          <div>
            <h2>{copy.login}</h2>
            <p>{copy.loginIntro}</p>
          </div>
          <LoginForm styled />
        </section>
      </div>
    </PageShell>
  );
}