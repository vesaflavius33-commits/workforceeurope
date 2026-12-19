"use client";

import Link from "next/link";
import { CONTACT_PRICE_RON, SUBSCRIPTION_PRICE_RON } from "../prices";
import { useLanguage, useTexts } from "../i18n";
import { companyPageCopy } from "../company-page-copy";
import { Icon, PageShell, type IconName } from "../ui";

const SERVICE_ICONS: IconName[] = ["user", "search", "key", "chat"];
const BENEFIT_ICONS: IconName[] = ["star", "calendar", "chat"];
const INDUSTRY_KEYS = ["constructii", "transport", "productie", "servicii"] as const;

export default function CompaniesPage() {
  const language = useLanguage();
  const t = useTexts();
  const copy = companyPageCopy[language];

  return (
    <PageShell width="max-w-4xl">
      <article className="space-y-12 pb-6">
        <section className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950/95 via-indigo-950/80 to-slate-950/90 p-6 shadow-2xl backdrop-blur sm:p-10">
          <span className="inline-flex rounded-full border border-sky-300/25 bg-sky-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-sky-200">
            {copy.eyebrow}
          </span>
          <h1 className="mt-5 max-w-3xl text-balance text-3xl font-bold leading-tight text-white sm:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-5 max-w-3xl text-pretty leading-relaxed text-slate-200 sm:text-lg">
            {copy.intro}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="#preturi" className="btn btn-primary px-6 py-3">
              {copy.plansCta}
            </Link>
            <Link href="/contact" className="btn btn-ghost px-6 py-3">
              {copy.contactCta}
            </Link>
          </div>
        </section>

        <section aria-labelledby="company-services-title">
          <div className="mb-5 max-w-2xl">
            <h2 id="company-services-title" className="text-2xl font-bold text-white sm:text-3xl">
              {copy.servicesTitle}
            </h2>
            <p className="mt-2 text-slate-300">{copy.servicesIntro}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {copy.services.map((service, index) => (
              <section key={service.title} className="rounded-2xl border border-white/10 bg-slate-950/65 p-5 shadow-lg backdrop-blur">
                <div className="mb-4 flex min-h-11 items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500/80 to-sky-500/80 text-white">
                  <Icon name={SERVICE_ICONS[index]} />
                </span>
                <h3 className="text-lg font-semibold text-white">{service.title}</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{service.body}</p>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="company-sectors-title" className="rounded-2xl border border-white/10 bg-slate-950/55 p-5 sm:p-7">
          <h2 id="company-sectors-title" className="text-center text-2xl font-bold text-white">{copy.sectorsTitle}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {INDUSTRY_KEYS.map((key) => (
              <div key={key} className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                <h3 className="font-semibold text-sky-100">{t.categories[key].label}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">{t.categories[key].examples}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="company-process-title">
          <h2 id="company-process-title" className="mb-5 text-2xl font-bold text-white sm:text-3xl">
            {copy.stepsTitle}
          </h2>
          <ol className="grid gap-4 sm:grid-cols-2">
            {copy.steps.map((step, index) => (
              <li key={step.title} className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-5 text-center">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sky-400/15 font-bold text-sky-200 ring-1 ring-sky-300/25">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-white">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="company-benefits-title">
          <h2 id="company-benefits-title" className="mb-5 text-2xl font-bold text-white sm:text-3xl">
            {copy.benefitsTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {copy.benefits.map((benefit, index) => (
              <section key={benefit.title} className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                <div className="mb-3 flex min-h-6 items-center gap-2">
                  <span className="inline-flex shrink-0 text-sky-200"><Icon name={BENEFIT_ICONS[index]} /></span>
                  <h3 className="font-semibold text-white">{benefit.title}</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{benefit.body}</p>
              </section>
            ))}
          </div>
        </section>

        <section id="preturi" aria-labelledby="company-pricing-title" className="scroll-mt-6 rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-xl backdrop-blur sm:p-8">
          <div className="mx-auto mb-6 max-w-2xl text-center">
            <h2 id="company-pricing-title" className="text-2xl font-bold text-white sm:text-3xl">
              {copy.pricingTitle}
            </h2>
            <p className="mt-2 text-slate-300">{copy.pricingIntro}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <section className="flex flex-col rounded-2xl border border-violet-300/20 bg-violet-950/30 p-5 sm:p-6">
              <h3 className="text-lg font-semibold text-white">{copy.individualTitle}</h3>
              <p className="mt-3 text-2xl font-bold text-violet-200">{copy.individualPrice(CONTACT_PRICE_RON)}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">{copy.individualBody}</p>
              <Link href="/aziende?nou" className="btn btn-worker mt-5 w-full px-5 py-3">
                {copy.createAccount}
              </Link>
            </section>
            <section className="flex flex-col rounded-2xl border border-sky-300/30 bg-sky-950/35 p-5 shadow-lg shadow-sky-950/20 sm:p-6">
              <h3 className="text-lg font-semibold text-white">{copy.subscriptionTitle}</h3>
              <p className="mt-3 text-2xl font-bold text-sky-200">{copy.subscriptionPrice(SUBSCRIPTION_PRICE_RON)}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">{copy.subscriptionBody}</p>
              <Link href="/aziende?nou" className="btn btn-company mt-5 w-full px-5 py-3">
                {copy.createAccount}
              </Link>
            </section>
          </div>
          <p className="mx-auto mt-5 max-w-3xl text-center text-sm leading-relaxed text-slate-400">
            {copy.pricingNote}
          </p>
        </section>

        <section aria-labelledby="company-faq-title">
          <h2 id="company-faq-title" className="mb-5 text-2xl font-bold text-white sm:text-3xl">
            {copy.faqTitle}
          </h2>
          <div className="space-y-3">
            {copy.faqs.map((faq) => (
              <details key={faq.question} className="group rounded-xl border border-white/10 bg-slate-950/60 p-4 open:bg-slate-950/80">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-white marker:hidden">
                  <span>{faq.question}</span>
                  <span aria-hidden className="shrink-0 text-xl leading-none text-sky-300 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-sky-300/20 bg-gradient-to-r from-violet-950/75 to-sky-950/75 p-6 text-center shadow-xl sm:p-9">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">{copy.finalTitle}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-200">{copy.finalIntro}</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/aziende?nou" className="btn btn-primary px-6 py-3">
              {copy.createAccount}
            </Link>
            <Link href="/contact" className="btn btn-ghost px-6 py-3">
              {copy.finalContact}
            </Link>
          </div>
        </section>
      </article>
    </PageShell>
  );
}
