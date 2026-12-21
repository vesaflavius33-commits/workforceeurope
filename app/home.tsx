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
import { SectorTiles } from "./sectors";
import { Icon, PageShell } from "./ui";
import { workerPageCopy } from "./worker-page-copy";

// Trei meserii, pe un soare galben: constructor, femeie la birou, bucătar.
function WelcomeIllustration() {
  const smile = { fill: "none", strokeWidth: 2.4, strokeLinecap: "round" } as const;
  return (
    <svg className="welcome-illustration" viewBox="20 10 300 210" aria-hidden>
      <circle cx="170" cy="128" r="106" fill="#ffc629" />
      <path d="M44 220V46M30 60H150M44 46 30 60M44 46l70 14M136 60v22" stroke="#fa9468" strokeWidth="5" fill="none" />
      <rect x="125" y="82" width="22" height="11" rx="2" fill="#a9d8c8" />
      <path d="M208 220v-44q0-34 38-34t38 34v44z" fill="#fff" />
      <rect x="237" y="124" width="18" height="24" fill="#dba079" />
      <path d="M230 142l16 12 16-12" stroke="#fa9468" strokeWidth="6" fill="none" strokeLinejoin="round" />
      <circle cx="246" cy="108" r="23" fill="#f0c09c" />
      <path d="M223 98v-8q-11-3-8-14 3-10 14-8 6-11 18-8 12-5 19 5 12-2 14 9 1 11-10 15v9q-23-7-47 0z" fill="#fff" />
      <path d="M223 91q23-7 47 0" stroke="#d9d3c4" strokeWidth="2" fill="none" />
      <circle cx="238" cy="107" r="2" fill="#3a2418" /><circle cx="254" cy="107" r="2" fill="#3a2418" />
      <path d="M239 116q7 7 14 0" stroke="#7a4427" {...smile} />
      <circle cx="246" cy="172" r="3" fill="#0d3b3e" /><circle cx="246" cy="190" r="3" fill="#0d3b3e" />
      <path d="M134 220v-52q0-34 38-34t38 34v52z" fill="#0f6a68" />
      <path d="M144 112q-8-46 28-46t28 46l4 22q-32 14-64 0z" fill="#2c1a12" />
      <rect x="163" y="114" width="18" height="24" fill="#a96f4a" />
      <path d="M160 135l12 27 12-27z" fill="#fff" />
      <circle cx="172" cy="99" r="22" fill="#c18660" />
      <path d="M150 97q2-24 24-22 20 1 20 22-15-3-24-13-7 10-20 13z" fill="#2c1a12" />
      <circle cx="164" cy="101" r="2" fill="#2c1a12" /><circle cx="180" cy="101" r="2" fill="#2c1a12" />
      <path d="M165 109q7 7 14 0" stroke="#5a2e19" {...smile} />
      <path d="M60 220v-46q0-34 38-34t38 34v46z" fill="#fa9468" />
      <path d="M78 143v77M118 143v77M61 190h74" stroke="#fff3cf" strokeWidth="8" />
      <rect x="89" y="122" width="18" height="24" fill="#cf9069" />
      <circle cx="98" cy="106" r="23" fill="#e9b48c" />
      <path d="M72 102q0-29 26-29t26 29z" fill="#fff" />
      <path d="M94 74h8v18h-8z" fill="#e6dfcd" />
      <rect x="66" y="99" width="64" height="7" rx="3.5" fill="#e6dfcd" />
      <circle cx="90" cy="111" r="2" fill="#3a2418" /><circle cx="106" cy="111" r="2" fill="#3a2418" />
      <path d="M91 118q7 6 14 0" stroke="#7a4427" {...smile} />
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
            <h1>{copy.titleTop} <span>{copy.titleAccent}</span></h1>
            <p>{copy.intro}</p>
            <div className="home-actions">
              <Link href="/inregistrare" className="home-join home-worker">{copy.workerJoin}</Link>
              <Link href="/aziende?nou" className="home-join home-company">{copy.companyJoin}</Link>
            </div>
          </div>
          <WelcomeIllustration />
        </section>

        <SectorTiles />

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