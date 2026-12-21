"use client";

import Link from "next/link";
import { useLanguage } from "../i18n";
import { SectorTiles } from "../sectors";
import { workerPageCopy } from "../worker-page-copy";
import { Icon, PageShell, type IconName } from "../ui";

const BENEFIT_ICONS: IconName[] = ["star", "building", "chat", "user"];
const REASON_ICONS: IconName[] = ["star", "calendar", "key"];

export function WorkersContent() {
  const language = useLanguage();
  const copy = workerPageCopy[language];

  return (
    <PageShell width="max-w-4xl">
      <article className="space-y-10 pb-6 sm:space-y-12">
        <section className="edge-card overflow-hidden rounded-3xl bg-ink p-6 text-center text-white shadow-lg shadow-ink/15 sm:p-10">
          <h1 className="mx-auto max-w-3xl text-center text-balance text-3xl font-bold leading-[1.06] sm:text-5xl">{copy.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty leading-relaxed text-white/85 sm:text-lg">{copy.intro}</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/inregistrare" className="btn btn-worker px-6 py-3">{copy.signup}</Link>
            <Link href="#cum-functioneaza" className="btn btn-ghost px-6 py-3">{copy.howItWorks}</Link>
          </div>
        </section>

        <section aria-labelledby="worker-benefits-title">
          <h2 id="worker-benefits-title" className="mb-5 text-center text-2xl font-bold text-ink sm:text-3xl">{copy.benefitsTitle}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {copy.benefits.map((benefit, index) => (
              <section key={benefit.title} className="edge-card flex items-start gap-3.5 rounded-2xl border border-[#82baa5] bg-gradient-to-br from-[#e7f6f0] to-[#cce8dd] p-5 shadow-sm shadow-ink/10 transition hover:border-petrol hover:shadow-md hover:shadow-ink/15">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-petrol text-white shadow-xs"><Icon name={BENEFIT_ICONS[index]} /></span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold leading-snug text-ink sm:text-lg">{benefit.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{benefit.body}</p>
                </div>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="worker-sectors-title">
          <h2 id="worker-sectors-title" className="mb-5 text-center text-2xl font-bold text-ink sm:text-3xl">{copy.sectorsTitle}</h2>
          <SectorTiles />
        </section>

        <section id="cum-functioneaza" aria-labelledby="worker-process-title" className="scroll-mt-6">
          <h2 id="worker-process-title" className="mb-5 text-center text-2xl font-bold text-ink sm:text-3xl">{copy.stepsTitle}</h2>
          <ol className="grid gap-4 sm:grid-cols-2">
            {copy.steps.map((step, index) => (
              <li key={step.title} className="edge-card flex items-start gap-3.5 rounded-2xl border border-[#e2be68] bg-gradient-to-br from-[#fff7e0] to-[#fae6ae] p-5 text-left shadow-sm shadow-ink/10">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-base font-bold tabular-nums text-sun shadow-xs">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold leading-snug text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="worker-reasons-title">
          <h2 id="worker-reasons-title" className="mb-5 text-center text-2xl font-bold text-ink sm:text-3xl">{copy.whyTitle}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {copy.reasons.map((reason, index) => (
              <section key={reason.title} className="edge-card flex items-start gap-3 rounded-2xl border border-[#9cbab5] bg-gradient-to-br from-[#eaf3f2] to-[#d5e6e3] p-5 shadow-sm shadow-ink/10">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-sun shadow-xs [&_svg]:size-4.5"><Icon name={REASON_ICONS[index]} /></span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold leading-snug text-ink">{reason.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80">{reason.body}</p>
                </div>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="worker-faq-title">
          <h2 id="worker-faq-title" className="mb-5 text-center text-2xl font-bold text-ink sm:text-3xl">{copy.faqTitle}</h2>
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

        <section className="edge-card rounded-3xl bg-ink p-7 text-center text-white shadow-lg shadow-ink/15 sm:p-10">
          <h2 className="text-2xl font-bold sm:text-3xl">{copy.finalTitle}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-white/85">{copy.finalIntro}</p>
          <Link href="/inregistrare" className="btn btn-worker mt-6 px-6 py-3">{copy.finalCta}</Link>
        </section>
      </article>
    </PageShell>
  );
}
