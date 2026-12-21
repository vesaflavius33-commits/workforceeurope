"use client";

import Link from "next/link";
import { companyPageCopy } from "../company-page-copy";
import { useLanguage, usePublicLink } from "../i18n";
import { PARTNERS } from "../i18n/partners";
import { PLANS } from "../i18n/plans";
import { LaunchOffer, PlanCards } from "../plans";
import { CONTACT_PRICE_EUR, FOUNDERS } from "../prices";
import { SectorArt, SectorTiles } from "../sectors";
import { Icon, PageShell } from "../ui";

const h2 = "text-balance text-center text-3xl font-bold leading-tight sm:text-4xl";

// Cartelele din ilustrații sunt desene: cititoarele de ecran le sar.
function WorkerCard({ className = "" }: { className?: string }) {
  const copy = companyPageCopy[useLanguage()];
  return (
    <div aria-hidden className={`rounded-2xl border border-ink/15 bg-white p-4 text-left text-ink shadow-xl shadow-ink/20 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mint">
          <Icon name="user" />
        </span>
        <div className="min-w-0">
          <p className="font-bold">{copy.worker.trade}</p>
          <p className="text-xs">{copy.worker.place}</p>
        </div>
        <span className="ml-auto self-start text-xs text-ink-soft">{copy.example}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-full bg-ink/10 px-2.5 py-1">{copy.worker.years}</span>
        <span className="rounded-full bg-mint px-2.5 py-1">● {copy.worker.available}</span>
      </div>
      <p className="mt-3 rounded-full bg-ink py-2 text-center text-xs font-semibold text-white">{copy.worker.phone}</p>
    </div>
  );
}

function AdCard({ offer = false, className = "" }: { offer?: boolean; className?: string }) {
  const language = useLanguage();
  const copy = companyPageCopy[language];
  const p = PARTNERS[language];
  const ad = copy.ads[offer ? 1 : 0];
  return (
    <div aria-hidden className={`poster rounded-2xl p-4 text-left shadow-xl shadow-ink/20 ${offer ? "bg-mint" : "bg-sun"} ${className}`}>
      <SectorArt art="crane" />
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-white">
          {offer ? p.offers : p.seeks}
        </span>
        <span className="text-xs">{copy.example}</span>
      </div>
      <p className="mt-2.5 font-bold leading-snug">{ad.title}</p>
      <p className="mt-1 text-xs">{ad.place} · {ad.period}</p>
      <p className="mt-3 border-t border-ink/20 pt-2.5 text-xs font-semibold">✓ {p.verified}</p>
    </div>
  );
}

function Firm({ name }: { name: string }) {
  return (
    <div className="flex w-24 shrink-0 flex-col items-center gap-2 sm:w-32">
      <span className="grid size-16 place-items-center rounded-2xl bg-ink text-white sm:size-20 [&_svg]:size-8 sm:[&_svg]:size-10">
        <Icon name="building" />
      </span>
      <span className="text-center text-sm font-semibold leading-tight">{name}</span>
    </div>
  );
}

// Două firme și puntea dintre ele.
function Bridge() {
  const copy = companyPageCopy[useLanguage()];
  return (
    <div aria-hidden className="mx-auto mt-8 flex max-w-xl items-start">
      <Firm name={copy.yourFirm} />
      <div className="relative mt-8 h-0.5 min-w-0 flex-1 bg-ink sm:mt-10">
        <span className="bridge-light absolute inset-x-0 -top-[3px]">
          <span className="block size-2 rounded-full bg-white ring-2 ring-ink" />
        </span>
        <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-white sm:size-14">
          <Icon name="partners" />
        </span>
      </div>
      <Firm name={copy.otherFirm} />
    </div>
  );
}

export function CompaniesContent() {
  const language = useLanguage();
  const link = usePublicLink();
  const copy = companyPageCopy[language];
  const p = PLANS[language];
  const signUp = (
    <Link href="/aziende?nou" className="btn btn-company w-full px-5 py-3">
      {copy.createAccount}
    </Link>
  );

  return (
    <PageShell width="max-w-4xl">
      <article className="space-y-12 pb-6 sm:space-y-16">
        {/* Deschiderea, pe verde petrol. */}
        <section className="edge-card relative overflow-hidden rounded-[2rem] bg-ink px-5 py-9 text-center text-white sm:px-10 sm:py-12">
          <div className="relative">
            <h1 className="text-balance text-4xl font-bold leading-[1.05] sm:text-6xl">
              <span className="block pb-1">{copy.titlePeople}</span>
              <span className="block pb-1 text-sun">{copy.titlePartners}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-balance leading-relaxed text-white/85 sm:text-lg">{copy.intro}</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/aziende?nou" className="btn btn-company px-7 py-3.5">{copy.createAccount}</Link>
              <Link href="#preturi" className="btn btn-ghost px-7 py-3.5">{copy.plansCta}</Link>
            </div>
            <div className="mx-auto mt-10 flex max-w-2xl flex-col items-center sm:flex-row sm:justify-center">
              <WorkerCard className="w-full max-w-72 -rotate-2 sm:-rotate-3" />
              <AdCard className="-mt-3 w-full max-w-72 rotate-2 sm:-ml-4 sm:mt-10 sm:rotate-3" />
            </div>
          </div>
        </section>

        <section aria-labelledby="company-people-title" className="edge-card relative overflow-hidden rounded-[2rem] bg-mint p-6 sm:p-10">
          <div className="grid items-center gap-8 sm:grid-cols-[1.25fr_1fr]">
            <div className="text-center sm:text-left">
              <p className="mx-auto flex w-fit items-center gap-2 rounded-full bg-ink px-3.5 py-1 text-sm font-bold text-white sm:mx-0">
                <Icon name="user" /> {copy.peopleName}
              </p>
              <h2 id="company-people-title" className="mt-4 text-balance text-3xl font-bold leading-tight sm:text-4xl">{copy.peopleTitle}</h2>
              <p className="mt-3 text-balance sm:text-lg">{copy.peopleBody}</p>
              <ul className="mt-5 space-y-2.5 text-left">
                {copy.peoplePoints.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white">✓</span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div aria-hidden className="relative mx-auto w-full max-w-72 pb-6">
              <div className="absolute inset-x-6 bottom-0 h-24 rounded-2xl border border-ink/15 bg-white/50" />
              <div className="absolute inset-x-3 bottom-3 h-24 rounded-2xl border border-ink/15 bg-white/75" />
              <WorkerCard className="relative" />
            </div>
          </div>
          <div className="mt-7 flex flex-col items-center gap-x-5 gap-y-3 rounded-2xl bg-white/55 p-5 text-center sm:flex-row sm:text-left">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-white">
              <svg aria-hidden viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3.5 9h17M3.5 15h17M12 3c-5 5.5-5 12.5 0 18M12 3c5 5.5 5 12.5 0 18" />
              </svg>
            </span>
            <div className="min-w-0">
              <h3 className="text-lg font-bold">{copy.nonEuTitle}</h3>
              <p className="mt-1 text-sm leading-relaxed">{copy.nonEuBody}</p>
            </div>
          </div>
        </section>

        <section id="parteneriate" aria-labelledby="company-partners-title" className="edge-card relative scroll-mt-6 overflow-hidden rounded-[2rem] bg-lilac p-6 text-center sm:p-10">
          <div className="relative">
            <p className="mx-auto flex w-fit items-center gap-2 rounded-full bg-ink px-3.5 py-1 text-sm font-bold text-white">
              <Icon name="partners" /> {copy.partnersName}
            </p>
            <h2 id="company-partners-title" className={`mt-4 ${h2}`}>{copy.partnersTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-balance sm:text-lg">{copy.partnersBody}</p>

            <Bridge />

            <div className="mx-auto mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">
              <AdCard />
              <AdCard offer />
            </div>

            <ol className="mt-9 grid gap-6 sm:grid-cols-3 sm:gap-4">
              {copy.partnerSteps.map((step, i) => (
                <li key={step.title} className="flex flex-col items-center">
                  <span aria-hidden className="pb-1 text-5xl font-bold leading-none">{i + 1}</span>
                  <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
                  <p className="mt-1 max-w-64 text-balance text-sm leading-relaxed ">{step.body}</p>
                </li>
              ))}
            </ol>

            <p className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-3 rounded-2xl bg-white/55 px-4 py-3 text-left text-sm leading-relaxed">
              <Icon name="key" />
              <span>{copy.privacy}</span>
            </p>
            <Link href="/aziende?nou" className="btn btn-company mt-6 w-full px-8 py-3.5 sm:w-auto">{copy.partnersCta}</Link>
            <p className="mb-4 mt-3 text-balance text-sm ">{copy.partnersIncluded}</p>
            <LaunchOffer short />
          </div>
        </section>

        <section aria-labelledby="company-sectors-title">
          <h2 id="company-sectors-title" className={h2}>{copy.sectorsTitle}</h2>
          <div className="mt-7"><SectorTiles /></div>
        </section>

        <section aria-labelledby="company-process-title" className="edge-card rounded-[2rem] border border-ink/15 bg-white px-5 py-9 sm:px-10">
          <h2 id="company-process-title" className={h2}>{copy.stepsTitle}</h2>
          <ol className="mt-8 grid gap-7 sm:grid-cols-3 sm:gap-4">
            {copy.steps.map((step, i) => (
              <li key={step.title} className="relative flex flex-col items-center text-center">
                {i > 0 && <span aria-hidden className="absolute right-[calc(50%+2.75rem)] top-8 hidden h-0.5 w-[calc(100%-4.5rem)] rounded-full bg-ink/30 sm:block" />}
                <span aria-hidden className={`grid size-16 place-items-center rounded-full text-2xl font-bold ${["bg-mint", "bg-clay", "bg-sun"][i]}`}>
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                <p className="mt-1 max-w-64 text-balance text-sm leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="preturi" aria-labelledby="company-pricing-title" className="edge-card scroll-mt-6 rounded-[2rem] border border-ink/15 bg-white p-5 sm:p-8">
          <div className="mx-auto mb-6 max-w-2xl text-center">
            <h2 id="company-pricing-title" className={h2}>{copy.pricingTitle}</h2>
            <p className="mt-2 text-balance text-ink-soft">{copy.pricingIntro}</p>
          </div>
          <LaunchOffer />
          <PlanCards free={signUp} action={() => signUp} />
          <p className="mt-4 rounded-2xl bg-sun px-5 py-4 text-center text-sm font-medium sm:text-base">{p.founders(FOUNDERS)}</p>
          <section className="mt-4 flex flex-col gap-x-6 gap-y-3 rounded-2xl bg-mint p-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold">{copy.individualTitle}</h3>
              <p className="mt-1 text-sm leading-relaxed">{copy.individualBody}</p>
            </div>
            <p className="shrink-0 text-2xl font-bold">{copy.individualPrice(CONTACT_PRICE_EUR)}</p>
          </section>
          <p className="mx-auto mt-5 max-w-3xl text-center text-sm leading-relaxed text-ink-soft">
            {p.renewNote} {p.nonEuNote}
          </p>
        </section>

        <section aria-labelledby="company-faq-title">
          <h2 id="company-faq-title" className={`mb-6 ${h2}`}>{copy.faqTitle}</h2>
          <div className="space-y-3">
            {copy.faqs.map((faq) => (
              <details key={faq.question} className="edge-card group rounded-2xl border border-ink/15 bg-white p-4 open:border-ink/50 sm:px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:hidden">
                  <span>{faq.question}</span>
                  <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-sun text-lg leading-none transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="edge-card rounded-[2rem] bg-ink p-7 text-center text-white sm:p-12">
          <h2 className={h2}>{copy.finalTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-balance text-white/85">{copy.finalIntro}</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/aziende?nou" className="btn btn-company px-7 py-3.5">{copy.createAccount}</Link>
            <Link href={link("/contact")} className="btn btn-ghost px-7 py-3.5">{copy.contactCta}</Link>
          </div>
        </section>
      </article>
    </PageShell>
  );
}
