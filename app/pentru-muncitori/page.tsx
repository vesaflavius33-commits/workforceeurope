"use client";

import Link from "next/link";
import { useLanguage, useTexts } from "../i18n";
import { workerPageCopy } from "../worker-page-copy";
import { Icon, PageShell, type IconName } from "../ui";

const INDUSTRY_KEYS = ["constructii", "productie", "transport", "servicii"] as const;
const BENEFIT_ICONS: IconName[] = ["star", "building", "chat", "user"];
const REASON_ICONS: IconName[] = ["star", "calendar", "key"];

export default function WorkersPage() {
  const language = useLanguage();
  const t = useTexts();
  const copy = workerPageCopy[language];

  return (
    <PageShell width="max-w-4xl">
      <article className="space-y-12 pb-6">
        <section className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950/95 via-indigo-950/80 to-slate-950/90 p-6 shadow-2xl backdrop-blur sm:p-10">
          <span className="inline-flex rounded-full border border-sky-300/25 bg-sky-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-sky-200">{copy.eyebrow}</span>
          <h1 className="mt-5 max-w-3xl text-balance text-3xl font-bold leading-tight text-white sm:text-5xl">{copy.title}</h1>
          <p className="mt-5 max-w-3xl text-pretty leading-relaxed text-slate-200 sm:text-lg">{copy.intro}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/inregistrare" className="btn btn-primary px-6 py-3">{copy.signup}</Link>
            <Link href="#cum-functioneaza" className="btn btn-ghost px-6 py-3">{copy.howItWorks}</Link>
          </div>
        </section>

        <section aria-labelledby="worker-benefits-title">
          <h2 id="worker-benefits-title" className="mb-5 text-2xl font-bold text-white sm:text-3xl">{copy.benefitsTitle}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {copy.benefits.map((benefit, index) => (
              <section key={benefit.title} className="rounded-2xl border border-white/10 bg-slate-950/65 p-5 shadow-lg backdrop-blur">
                <div className="mb-4 flex min-h-11 items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500/80 to-sky-500/80 text-white"><Icon name={BENEFIT_ICONS[index]} /></span>
                  <h3 className="text-lg font-semibold text-white">{benefit.title}</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{benefit.body}</p>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="worker-sectors-title" className="rounded-2xl border border-white/10 bg-slate-950/55 p-5 sm:p-7">
          <h2 id="worker-sectors-title" className="text-center text-2xl font-bold text-white">{copy.sectorsTitle}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {INDUSTRY_KEYS.map((key) => (
              <div key={key} className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                <h3 className="font-semibold text-sky-100">{t.categories[key].label}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">{t.categories[key].examples}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="cum-functioneaza" aria-labelledby="worker-process-title" className="scroll-mt-6">
          <h2 id="worker-process-title" className="mb-5 text-2xl font-bold text-white sm:text-3xl">{copy.stepsTitle}</h2>
          <ol className="grid gap-4 sm:grid-cols-2">
            {copy.steps.map((step, index) => (
              <li key={step.title} className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-5 text-center">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sky-400/15 font-bold text-sky-200 ring-1 ring-sky-300/25">{index + 1}</span>
                <div><h3 className="font-semibold text-white">{step.title}</h3><p className="mt-1 text-sm leading-relaxed text-slate-300">{step.body}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="worker-reasons-title">
          <h2 id="worker-reasons-title" className="mb-5 text-2xl font-bold text-white sm:text-3xl">{copy.whyTitle}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {copy.reasons.map((reason, index) => (
              <section key={reason.title} className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                <div className="mb-3 flex min-h-6 items-center gap-2">
                  <span className="inline-flex shrink-0 text-sky-200"><Icon name={REASON_ICONS[index]} /></span>
                  <h3 className="font-semibold text-white">{reason.title}</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{reason.body}</p>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="worker-faq-title">
          <h2 id="worker-faq-title" className="mb-5 text-2xl font-bold text-white sm:text-3xl">{copy.faqTitle}</h2>
          <div className="space-y-3">
            {copy.faqs.map((faq) => (
              <details key={faq.question} className="group rounded-xl border border-white/10 bg-slate-950/60 p-4 open:bg-slate-950/80">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-white marker:hidden"><span>{faq.question}</span><span aria-hidden className="shrink-0 text-xl leading-none text-sky-300 transition group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-sky-300/20 bg-gradient-to-r from-violet-950/75 to-sky-950/75 p-6 text-center shadow-xl sm:p-9">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">{copy.finalTitle}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-200">{copy.finalIntro}</p>
          <Link href="/inregistrare" className="btn btn-primary mt-6 px-6 py-3">{copy.finalCta}</Link>
        </section>
      </article>
    </PageShell>
  );
}
