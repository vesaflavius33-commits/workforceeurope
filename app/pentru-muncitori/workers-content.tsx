"use client";

import Link from "next/link";
import { useLanguage } from "../i18n";
import { workerPageCopy } from "../worker-page-copy";
import { Icon, PageShell, type IconName } from "../ui";

const BENEFIT_ICONS: IconName[] = ["star", "building", "chat", "user"];
const REASON_ICONS: IconName[] = ["star", "calendar", "key"];

export function WorkersContent() {
  const language = useLanguage();
  const copy = workerPageCopy[language];

  return (
    <PageShell width="max-w-4xl">
      <article className="workers-page space-y-7 pb-5 sm:space-y-9">
        <section className="worker-edge-panel edge-card overflow-hidden rounded-3xl bg-ink p-5 text-center text-white shadow-lg shadow-ink/15 sm:p-8">
          <h1 className="mx-auto max-w-3xl text-center text-balance text-3xl font-bold leading-[1.06] sm:text-4xl">{copy.title}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-pretty leading-relaxed text-white/85 sm:text-lg">{copy.intro}</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/inregistrare" className="btn btn-worker px-6 py-3">{copy.signup}</Link>
            <Link href="#cum-functioneaza" className="btn btn-ghost px-6 py-3">{copy.howItWorks}</Link>
          </div>
        </section>

        <section aria-labelledby="worker-benefits-title">
          <h2 id="worker-benefits-title" className="mb-3 text-center text-2xl font-bold text-ink sm:text-[1.7rem]">{copy.benefitsTitle}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {copy.benefits.map((benefit, index) => (
              <article key={benefit.title} className="edge-card flex items-start gap-3 rounded-2xl border border-[#82baa5] bg-gradient-to-br from-[#e7f6f0] to-[#cce8dd] p-4 shadow-sm shadow-ink/10 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-ink/12">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#0f6a68] text-white shadow-xs">
                  <Icon name={BENEFIT_ICONS[index]} />
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold leading-snug text-ink">{benefit.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80">{benefit.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="cum-functioneaza" aria-labelledby="worker-process-title" className="scroll-mt-6">
          <h2 id="worker-process-title" className="mb-3 text-center text-2xl font-bold text-ink sm:text-[1.7rem]">{copy.stepsTitle}</h2>
          <ol aria-labelledby="worker-process-title" className="grid gap-3 sm:grid-cols-2">
            {copy.steps.map((step, index) => (
              <li key={step.title} className="edge-card flex items-start gap-3 rounded-2xl border border-[#e2be68] bg-gradient-to-br from-[#fff7e0] to-[#fae6ae] p-4 shadow-sm shadow-ink/10">
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#0d3b3e] text-sm font-bold text-[#ffc629] shadow-xs">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold leading-snug text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="worker-reasons-title">
          <h2 id="worker-reasons-title" className="mb-3 text-center text-2xl font-bold text-ink sm:text-[1.7rem]">{copy.whyTitle}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {copy.reasons.map((reason, index) => (
              <section key={reason.title} className="edge-card flex items-start gap-3 rounded-2xl border border-[#9cbab5] bg-gradient-to-br from-[#eaf3f2] to-[#d5e6e3] p-4 shadow-sm shadow-ink/10">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-sun shadow-xs [&_svg]:size-4.5"><Icon name={REASON_ICONS[index]} /></span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold leading-snug text-ink">{reason.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/80">{reason.body}</p>
                </div>
              </section>
            ))}
          </div>
        </section>

        <section className="worker-edge-panel edge-card rounded-3xl bg-ink p-5 text-center text-white shadow-lg shadow-ink/15 sm:p-8">
          <h2 className="text-2xl font-bold sm:text-[1.7rem]">{copy.finalTitle}</h2>
          <p className="mx-auto mt-2 max-w-2xl text-white/85">{copy.finalIntro}</p>
          <Link href="/inregistrare" className="btn btn-worker mt-4 px-6 py-3">{copy.finalCta}</Link>
        </section>
      </article>
    </PageShell>
  );
}
