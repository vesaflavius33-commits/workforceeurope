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
    <div aria-hidden className={`rounded-2xl border border-sand bg-white p-4 text-left text-ink shadow-md shadow-ink/10 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#0f6a68]/25 bg-[#a9d8c8]/40 text-ink">
          <Icon name="user" />
        </span>
        <div className="min-w-0">
          <p className="font-bold leading-snug text-ink">{copy.worker.trade}</p>
          <p className="text-xs text-ink-soft">{copy.worker.place}</p>
        </div>
        <span className="ml-auto self-start text-[0.7rem] text-ink-soft">{copy.example}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-medium">
        <span className="rounded-lg border border-sand bg-cream/70 px-2.5 py-1 text-ink">{copy.worker.years}</span>
        <span className="rounded-lg border border-[#0f6a68]/25 bg-[#a9d8c8]/30 px-2.5 py-1 text-ink">● {copy.worker.available}</span>
      </div>
      <p className="mt-3 rounded-xl bg-ink py-2 text-center text-xs font-semibold text-white">{copy.worker.phone}</p>
    </div>
  );
}

function AdCard({ offer = false, className = "" }: { offer?: boolean; className?: string }) {
  const language = useLanguage();
  const copy = companyPageCopy[language];
  const p = PARTNERS[language];
  const ad = copy.ads[offer ? 1 : 0];
  return (
    <div aria-hidden className={`rounded-2xl border border-sand bg-white p-4 text-left text-ink shadow-md shadow-ink/10 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`grid size-8 shrink-0 place-items-center rounded-lg border ${
              offer
                ? "border-[#0f6a68]/25 bg-[#a9d8c8]/40 text-ink"
                : "border-[#e0ab16]/45 bg-[#ffc629]/25 text-ink"
            }`}
          >
            <SectorArt art="crane" className="size-4" />
          </span>
          <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-white">
            {offer ? p.offers : p.seeks}
          </span>
        </div>
        <span className="text-[0.7rem] text-ink-soft">{copy.example}</span>
      </div>
      <p className="mt-3 font-bold leading-snug text-ink">{ad.title}</p>
      <p className="mt-1 text-xs text-ink-soft">{ad.place} · {ad.period}</p>
      <p className="mt-3 border-t border-sand pt-2.5 text-xs font-semibold text-petrol">✓ {p.verified}</p>
    </div>
  );
}

function Firm({ name }: { name: string }) {
  return (
    <div className="flex w-24 shrink-0 flex-col items-center gap-2 sm:w-32">
      <span className="grid size-14 place-items-center rounded-2xl bg-ink text-white shadow-sm sm:size-16 [&_svg]:size-7 sm:[&_svg]:size-8">
        <Icon name="building" />
      </span>
      <span className="text-center text-sm font-semibold leading-tight text-ink">{name}</span>
    </div>
  );
}

// Două firme și puntea dintre ele.
function Bridge() {
  const copy = companyPageCopy[useLanguage()];
  return (
    <div aria-hidden className="mx-auto mt-8 flex max-w-xl items-start">
      <Firm name={copy.yourFirm} />
      <div className="relative mt-7 h-0.5 min-w-0 flex-1 bg-ink/25 sm:mt-8">
        <span className="bridge-light absolute inset-x-0 -top-[3px]">
          <span className="block size-2 rounded-full bg-white ring-2 ring-ink" />
        </span>
        <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-sand bg-white text-petrol shadow-xs sm:size-12">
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
      <article className="space-y-10 pb-6 sm:space-y-12">
        {/* Deschiderea, pe verde petrol. */}
        <section className="edge-card relative overflow-hidden rounded-3xl bg-ink px-5 py-9 text-center text-white shadow-lg shadow-ink/15 sm:px-10 sm:py-12">
          <div className="relative">
            <h1 className="text-balance text-3xl font-bold leading-[1.06] sm:text-5xl">
              <span className="block pb-1">{copy.titlePeople}</span>
              <span className="block pb-1 text-sun">{copy.titlePartners}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-balance leading-relaxed text-white/85 sm:text-lg">{copy.intro}</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/aziende?nou" className="btn btn-company px-7 py-3">{copy.createAccount}</Link>
              <Link href="#preturi" className="btn btn-ghost px-7 py-3">{copy.plansCta}</Link>
            </div>
            <div className="mx-auto mt-9 grid max-w-xl gap-4 sm:grid-cols-2">
              <WorkerCard className="w-full" />
              <AdCard className="w-full" />
            </div>
          </div>
        </section>

        <section aria-labelledby="company-people-title" className="edge-card relative overflow-hidden rounded-2xl border border-[#82baa5] bg-gradient-to-br from-[#eaf6f1] to-[#d0e9de] p-6 shadow-sm shadow-ink/10 sm:p-10">
          <div className="grid items-center gap-8 sm:grid-cols-[1.25fr_1fr]">
            <div className="text-center sm:text-left">
              <p className="mx-auto flex w-fit items-center gap-2 rounded-full bg-ink px-3.5 py-1 text-sm font-semibold text-sun sm:mx-0">
                <Icon name="user" /> {copy.peopleName}
              </p>
              <h2 id="company-people-title" className="mt-4 text-balance text-2xl font-bold leading-tight text-ink sm:text-3xl">{copy.peopleTitle}</h2>
              <p className="mt-3 text-balance text-ink-soft sm:text-base">{copy.peopleBody}</p>
              <ul className="mt-5 space-y-2.5 text-left text-sm text-ink sm:text-base">
                {copy.peoplePoints.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-petrol/15 text-xs font-bold text-petrol">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div aria-hidden className="relative mx-auto w-full max-w-72 pb-4">
              <div className="absolute inset-x-4 bottom-0 h-20 rounded-2xl border border-sand bg-cream/80" />
              <WorkerCard className="relative" />
            </div>
          </div>
          <div className="mt-7 flex items-start gap-4 rounded-2xl border border-[#6ca694] bg-white/75 p-5 text-left shadow-xs">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-sun">
              <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3.5 9h17M3.5 15h17M12 3c-5 5.5-5 12.5 0 18M12 3c5 5.5 5 12.5 0 18" />
              </svg>
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-ink">{copy.nonEuTitle}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{copy.nonEuBody}</p>
            </div>
          </div>
        </section>

        <section id="parteneriate" aria-labelledby="company-partners-title" className="edge-card relative scroll-mt-6 overflow-hidden rounded-2xl border border-[#e2be68] bg-gradient-to-br from-[#fff7e0] to-[#fae7b3] p-6 text-center shadow-sm shadow-ink/10 sm:p-10">
          <div className="relative">
            <p className="mx-auto flex w-fit items-center gap-2 rounded-full bg-ink px-3.5 py-1 text-sm font-semibold text-sun">
              <Icon name="partners" /> {copy.partnersName}
            </p>
            <h2 id="company-partners-title" className={`mt-4 ${h2}`}>{copy.partnersTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-balance text-ink-soft sm:text-base">{copy.partnersBody}</p>

            <Bridge />

            <div className="mx-auto mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">
              <AdCard />
              <AdCard offer />
            </div>

            <ol className="mt-9 grid gap-5 text-left sm:grid-cols-3">
              {copy.partnerSteps.map((step, i) => (
                <li key={step.title} className="flex items-start gap-3">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-base font-bold tabular-nums text-sun shadow-xs">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold leading-snug text-ink">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink/80">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <p className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-3 rounded-xl border border-ink/15 bg-white/80 px-4 py-3 text-left text-sm leading-relaxed text-ink">
              <span className="shrink-0 text-petrol"><Icon name="key" /></span>
              <span>{copy.privacy}</span>
            </p>
            <Link href="/aziende?nou" className="btn btn-company mt-6 w-full px-8 py-3 sm:w-auto">{copy.partnersCta}</Link>
            <p className="mb-4 mt-3 text-balance text-sm text-ink-soft">{copy.partnersIncluded}</p>
            <LaunchOffer short />
          </div>
        </section>

        <section aria-labelledby="company-sectors-title">
          <h2 id="company-sectors-title" className={h2}>{copy.sectorsTitle}</h2>
          <div className="mt-6"><SectorTiles /></div>
        </section>

        <section aria-labelledby="company-process-title" className="edge-card rounded-2xl border border-[#9cbab5] bg-gradient-to-br from-[#eaf3f2] to-[#d4e5e2] px-5 py-9 shadow-sm shadow-ink/10 sm:px-10">
          <h2 id="company-process-title" className={h2}>{copy.stepsTitle}</h2>
          <ol className="mt-8 grid gap-5 text-left sm:grid-cols-3">
            {copy.steps.map((step, i) => (
              <li key={step.title} className="flex items-start gap-3.5">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-base font-bold tabular-nums text-sun shadow-xs">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold leading-snug text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="preturi" aria-labelledby="company-pricing-title" className="edge-card scroll-mt-6 rounded-2xl border border-[#cbc1ab] bg-[#f7f1e3] p-5 shadow-sm shadow-ink/10 sm:p-8">
          <div className="mx-auto mb-6 max-w-2xl text-center">
            <h2 id="company-pricing-title" className={h2}>{copy.pricingTitle}</h2>
            <p className="mt-2 text-balance text-ink/75">{copy.pricingIntro}</p>
          </div>
          <LaunchOffer />
          <PlanCards free={signUp} action={() => signUp} />
          <p className="mt-4 rounded-xl border border-[#d9a632]/70 bg-[#ffefc2] px-5 py-4 text-center text-sm font-semibold text-ink sm:text-base">{p.founders(FOUNDERS)}</p>
          <section className="mt-4 flex flex-col gap-x-6 gap-y-3 rounded-xl border border-[#82baa5] bg-[#dff1ea] p-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-ink">{copy.individualTitle}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/80">{copy.individualBody}</p>
            </div>
            <p className="shrink-0 text-2xl font-bold tabular-nums text-ink">{copy.individualPrice(CONTACT_PRICE_EUR)}</p>
          </section>
          <p className="mx-auto mt-5 max-w-3xl text-center text-sm leading-relaxed text-ink/75">
            {p.renewNote} {p.nonEuNote}
          </p>
        </section>

        <section aria-labelledby="company-faq-title">
          <h2 id="company-faq-title" className={`mb-5 ${h2}`}>{copy.faqTitle}</h2>
          <div className="space-y-3">
            {copy.faqs.map((faq) => (
              <details key={faq.question} className="edge-card group rounded-2xl border border-[#c8beaa] bg-[#fbf7ed] p-4 shadow-xs transition open:border-petrol open:bg-[#eaf4f1] open:shadow-sm sm:px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink marker:hidden">
                  <span>{faq.question}</span>
                  <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg bg-ink/10 text-lg leading-none text-ink transition group-open:rotate-45 group-open:bg-ink group-open:text-sun">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink/80">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="edge-card rounded-3xl bg-ink p-7 text-center text-white shadow-lg shadow-ink/15 sm:p-11">
          <h2 className="text-balance text-2xl font-bold leading-tight text-white sm:text-3xl">{copy.finalTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-balance text-white/85">{copy.finalIntro}</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/aziende?nou" className="btn btn-company px-7 py-3">{copy.createAccount}</Link>
            <Link href={link("/contact")} className="btn btn-ghost px-7 py-3">{copy.contactCta}</Link>
          </div>
        </section>
      </article>
    </PageShell>
  );
}
