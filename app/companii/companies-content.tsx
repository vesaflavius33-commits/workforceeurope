"use client";

import Link from "next/link";
import { companyPageCopy } from "../company-page-copy";
import { useLanguage, usePublicLink, useTexts } from "../i18n";
import { PARTNERS } from "../i18n/partners";
import { PLANS } from "../i18n/plans";
import { gold, goldText, LaunchOffer, PlanCards } from "../plans";
import { CONTACT_PRICE_EUR, FOUNDERS } from "../prices";
import { Icon, PageShell } from "../ui";

const blue = "bg-gradient-to-br from-[#9fd0ff] via-[#4a90dc] to-[#1f4f84]";
const blueText = "bg-gradient-to-br from-[#d3eaff] via-[#7dbcff] to-[#3f86d6] bg-clip-text text-transparent";
const h2 = "text-balance text-center text-3xl font-bold leading-tight text-white sm:text-4xl";

// Fiecare domeniu are culoarea și desenul lui.
const INDUSTRIES = [
  { key: "constructii", color: "from-orange-400 to-rose-600", glow: "text-orange-500/40", icon: "M3 21h18M5 21V10l7-6 7 6v11M9.5 21v-6h5v6" },
  { key: "transport", color: "from-sky-300 to-blue-600", glow: "text-sky-500/40", icon: "M5 17H2.5V6h11v11H9M13.5 9.5h4l4 4V17h-2M15.5 17h-2M5 17.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15.5 17.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0" },
  { key: "productie", color: "from-lime-400 to-emerald-700", glow: "text-emerald-500/40", icon: "M3 21V10l5.5 3.5V10l5.5 3.5V4h6v17zM7 17.5h1.5M11.5 17.5H13M16 17.5h1.5" },
  { key: "servicii", color: "from-fuchsia-400 to-violet-600", glow: "text-fuchsia-500/40", icon: "M6 3v6a2.5 2.5 0 0 0 5 0V3M8.5 3v18M17 21v-7M17 14c-2 0-3-2-3-5.5S15.5 3 17 3z" },
] as const;

// Cartelele din ilustrații sunt desene: cititoarele de ecran le sar.
function WorkerCard({ className = "" }: { className?: string }) {
  const copy = companyPageCopy[useLanguage()];
  return (
    <div aria-hidden className={`rounded-2xl p-px shadow-2xl shadow-black/60 ${blue} ${className}`}>
      <div className="rounded-[calc(1rem-1px)] bg-[#0a1930] p-4 text-left">
        <div className="flex items-center gap-3">
          <span className={`grid size-11 shrink-0 place-items-center rounded-full text-white ${blue}`}>
            <Icon name="user" />
          </span>
          <div className="min-w-0">
            <p className="font-bold text-white">{copy.worker.trade}</p>
            <p className="text-xs text-sky-100/80">{copy.worker.place}</p>
          </div>
          <span className="ml-auto self-start text-xs text-sky-100/70">{copy.example}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
          <span className="rounded-full bg-sky-400/15 px-2.5 py-1 text-sky-100">{copy.worker.years}</span>
          <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-emerald-200">● {copy.worker.available}</span>
        </div>
        <p className="mt-3 rounded-full bg-gradient-to-r from-[#3470b4] to-[#1f4f84] py-2 text-center text-xs font-semibold text-white">{copy.worker.phone}</p>
      </div>
    </div>
  );
}

function AdCard({ offer = false, className = "" }: { offer?: boolean; className?: string }) {
  const language = useLanguage();
  const copy = companyPageCopy[language];
  const p = PARTNERS[language];
  const ad = copy.ads[offer ? 1 : 0];
  return (
    <div aria-hidden className={`rounded-2xl p-px shadow-2xl shadow-black/60 ${gold} ${className}`}>
      <div className="h-full rounded-[calc(1rem-1px)] bg-[#1b160c] p-4 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${offer ? "bg-emerald-400/20 text-emerald-200" : `text-[#1c1508] ${gold}`}`}>
            {offer ? p.offers : p.seeks}
          </span>
          <span className="text-xs text-[#ecdfbd]/70">{copy.example}</span>
        </div>
        <p className="mt-2.5 font-bold leading-snug text-white">{ad.title}</p>
        <p className="mt-1 text-xs text-[#ecdfbd]/85">{ad.place} · {ad.period}</p>
        <p className="mt-3 border-t border-[#d3bd88]/20 pt-2.5 text-xs font-semibold text-emerald-300">✓ {p.verified}</p>
      </div>
    </div>
  );
}

function Firm({ name }: { name: string }) {
  return (
    <div className="flex w-24 shrink-0 flex-col items-center gap-2 sm:w-32">
      <span className={`grid size-16 place-items-center rounded-2xl text-[#1c1508] shadow-lg shadow-black/50 sm:size-20 [&_svg]:size-8 sm:[&_svg]:size-10 ${gold}`}>
        <Icon name="building" />
      </span>
      <span className="text-center text-sm font-semibold leading-tight text-white">{name}</span>
    </div>
  );
}

// Două firme și puntea dintre ele.
function Bridge() {
  const copy = companyPageCopy[useLanguage()];
  return (
    <div aria-hidden className="mx-auto mt-8 flex max-w-xl items-start">
      <Firm name={copy.yourFirm} />
      <div className="relative mt-8 h-0.5 min-w-0 flex-1 bg-gradient-to-r from-[#d3bd88] via-sky-300 to-[#d3bd88] sm:mt-10">
        <span className="bridge-light absolute inset-x-0 -top-[3px]">
          <span className="block size-2 rounded-full bg-white shadow-[0_0_14px_4px_rgb(125_211_252/0.9)]" />
        </span>
        <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-sky-300/60 bg-[#0b1a33] text-sky-200 shadow-[0_0_28px_rgb(56_189_248/0.45)] sm:size-14">
          <Icon name="partners" />
        </span>
      </div>
      <Firm name={copy.otherFirm} />
    </div>
  );
}

export function CompaniesContent() {
  const language = useLanguage();
  const t = useTexts();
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
        {/* Cele două lumi: albastru pentru oameni, auriu pentru firme. */}
        <section className="edge-card relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#070d1c] px-5 py-9 text-center shadow-2xl shadow-black/60 sm:px-10 sm:py-12">
          <div aria-hidden className="pointer-events-none glow absolute -left-44 -top-44 size-[30rem] text-sky-500/45" />
          <div aria-hidden className="pointer-events-none glow absolute -bottom-44 -right-44 size-[30rem] text-amber-400/40" />
          <div className="relative">
            <h1 className="text-balance text-4xl font-bold leading-[1.15] sm:text-5xl">
              <span className={`block pb-1 ${blueText}`}>{copy.titlePeople}</span>
              <span className={`block pb-1 ${goldText}`}>{copy.titlePartners}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-balance leading-relaxed text-slate-100 sm:text-lg">{copy.intro}</p>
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

        <section aria-labelledby="company-people-title" className="edge-card relative overflow-hidden rounded-[2rem] border border-sky-300/30 bg-gradient-to-br from-[#174a86] via-[#0b1f40] to-[#07101f] p-6 shadow-2xl shadow-black/50 sm:p-10">
          <div className="grid items-center gap-8 sm:grid-cols-[1.25fr_1fr]">
            <div className="text-center sm:text-left">
              <p className={`mx-auto flex w-fit items-center gap-2 rounded-full px-3.5 py-1 text-sm font-bold text-slate-950 sm:mx-0 ${blue}`}>
                <Icon name="user" /> {copy.peopleName}
              </p>
              <h2 id="company-people-title" className="mt-4 text-balance text-3xl font-bold leading-tight text-white sm:text-4xl">{copy.peopleTitle}</h2>
              <p className="mt-3 text-balance text-sky-50/90 sm:text-lg">{copy.peopleBody}</p>
              <ul className="mt-5 space-y-2.5 text-left">
                {copy.peoplePoints.map((point) => (
                  <li key={point} className="flex gap-3 text-sky-50">
                    <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-sky-300 text-xs font-bold text-slate-950">✓</span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div aria-hidden className="relative mx-auto w-full max-w-72 pb-6">
              <div className="absolute inset-x-6 bottom-0 h-24 rounded-2xl border border-sky-300/25 bg-[#0d2748]" />
              <div className="absolute inset-x-3 bottom-3 h-24 rounded-2xl border border-sky-300/35 bg-[#0c2342]" />
              <WorkerCard className="relative" />
            </div>
          </div>
          <div className="mt-7 flex flex-col items-center gap-x-5 gap-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 text-center sm:flex-row sm:text-left">
            <span className={`grid size-12 shrink-0 place-items-center rounded-full text-white ${blue}`}>
              <svg aria-hidden viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3.5 9h17M3.5 15h17M12 3c-5 5.5-5 12.5 0 18M12 3c5 5.5 5 12.5 0 18" />
              </svg>
            </span>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-white">{copy.nonEuTitle}</h3>
              <p className="mt-1 text-sm leading-relaxed text-sky-50/90">{copy.nonEuBody}</p>
            </div>
          </div>
        </section>

        <section id="parteneriate" aria-labelledby="company-partners-title" className="edge-card relative scroll-mt-6 overflow-hidden rounded-[2rem] border border-[#d3bd88]/50 bg-gradient-to-br from-[#5c471c] via-[#241b0c] to-[#0d0b0a] p-6 text-center shadow-2xl shadow-black/50 sm:p-10">
          <div aria-hidden className="pointer-events-none glow absolute -top-56 left-1/2 h-[26rem] w-[44rem] max-w-full -translate-x-1/2 text-[#f6d68a]/30" />
          <div className="relative">
            <p className={`mx-auto flex w-fit items-center gap-2 rounded-full px-3.5 py-1 text-sm font-bold text-[#1c1508] ${gold}`}>
              <Icon name="partners" /> {copy.partnersName}
            </p>
            <h2 id="company-partners-title" className={`mt-4 ${h2}`}>{copy.partnersTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-balance text-[#f6ebcd] sm:text-lg">{copy.partnersBody}</p>

            <Bridge />

            <div className="mx-auto mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">
              <AdCard />
              <AdCard offer />
            </div>

            <ol className="mt-9 grid gap-6 sm:grid-cols-3 sm:gap-4">
              {copy.partnerSteps.map((step, i) => (
                <li key={step.title} className="flex flex-col items-center">
                  <span aria-hidden className={`pb-1 text-5xl font-bold leading-none ${goldText}`}>{i + 1}</span>
                  <h3 className="mt-2 text-lg font-bold text-white">{step.title}</h3>
                  <p className="mt-1 max-w-64 text-balance text-sm leading-relaxed text-[#f1e6cb]/90">{step.body}</p>
                </li>
              ))}
            </ol>

            <p className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-3 rounded-2xl border border-[#d3bd88]/30 bg-black/30 px-4 py-3 text-left text-sm leading-relaxed text-[#f6ebcd]">
              <Icon name="key" />
              <span>{copy.privacy}</span>
            </p>
            <Link href="/aziende?nou" className="btn btn-company mt-6 w-full px-8 py-3.5 sm:w-auto">{copy.partnersCta}</Link>
            <p className="mb-4 mt-3 text-balance text-sm text-[#f1e6cb]/90">{copy.partnersIncluded}</p>
            <LaunchOffer short />
          </div>
        </section>

        <section aria-labelledby="company-sectors-title">
          <h2 id="company-sectors-title" className={h2}>{copy.sectorsTitle}</h2>
          <div className="mt-7 grid gap-4 min-[420px]:grid-cols-2">
            {INDUSTRIES.map(({ key, color, glow, icon }) => (
              <div key={key} className="edge-card relative overflow-hidden rounded-3xl border border-white/15 bg-[#0a1020] p-5 text-center sm:p-6">
                <div aria-hidden className={`pointer-events-none glow absolute -right-20 -top-20 size-60 ${glow}`} />
                <span className={`relative mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg shadow-black/40 ${color}`}>
                  <svg aria-hidden viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d={icon} />
                  </svg>
                </span>
                <h3 className="relative mt-4 text-balance text-lg font-bold leading-snug text-white">{t.categories[key].label}</h3>
                <p className="relative mt-1 text-balance text-sm leading-relaxed text-slate-200">{t.categories[key].examples}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="company-process-title" className="edge-card rounded-[2rem] border border-white/15 bg-[#070d1c]/90 px-5 py-9 sm:px-10">
          <h2 id="company-process-title" className={h2}>{copy.stepsTitle}</h2>
          <ol className="mt-8 grid gap-7 sm:grid-cols-3 sm:gap-4">
            {copy.steps.map((step, i) => (
              <li key={step.title} className="relative flex flex-col items-center text-center">
                {i > 0 && <span aria-hidden className="absolute right-[calc(50%+2.75rem)] top-8 hidden h-0.5 w-[calc(100%-4.5rem)] rounded-full bg-gradient-to-r from-sky-400 to-[#d3bd88] sm:block" />}
                <span aria-hidden className={`grid size-16 place-items-center rounded-full text-2xl font-bold shadow-lg shadow-black/50 ${[`text-white ${blue}`, "silver", `text-[#1c1508] ${gold}`][i]}`}>
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">{step.title}</h3>
                <p className="mt-1 max-w-64 text-balance text-sm leading-relaxed text-slate-200">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="preturi" aria-labelledby="company-pricing-title" className="edge-card scroll-mt-6 rounded-[2rem] border border-white/15 bg-[#070d1c]/90 p-5 shadow-xl sm:p-8">
          <div className="mx-auto mb-6 max-w-2xl text-center">
            <h2 id="company-pricing-title" className={h2}>{copy.pricingTitle}</h2>
            <p className="mt-2 text-balance text-slate-200">{copy.pricingIntro}</p>
          </div>
          <LaunchOffer />
          <PlanCards free={signUp} action={() => signUp} />
          <p className="mt-4 rounded-2xl border border-[#d3bd88]/40 bg-[#d3bd88]/10 px-5 py-4 text-center text-sm font-medium text-[#f6ebcd] sm:text-base">{p.founders(FOUNDERS)}</p>
          <section className="mt-4 flex flex-col gap-x-6 gap-y-3 rounded-2xl border border-sky-300/30 bg-gradient-to-r from-[#12386b]/80 to-[#0b1f40]/80 p-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold text-white">{copy.individualTitle}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-200">{copy.individualBody}</p>
            </div>
            <p className={`shrink-0 text-2xl font-bold ${blueText}`}>{copy.individualPrice(CONTACT_PRICE_EUR)}</p>
          </section>
          <p className="mx-auto mt-5 max-w-3xl text-center text-sm leading-relaxed text-slate-300">
            {p.renewNote} {p.nonEuNote}
          </p>
        </section>

        <section aria-labelledby="company-faq-title">
          <h2 id="company-faq-title" className={`mb-6 ${h2}`}>{copy.faqTitle}</h2>
          <div className="space-y-3">
            {copy.faqs.map((faq) => (
              <details key={faq.question} className="edge-card group rounded-2xl border border-white/15 bg-[#0a1020]/90 p-4 open:border-[#d3bd88]/50 sm:px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white marker:hidden">
                  <span>{faq.question}</span>
                  <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full text-lg leading-none text-[#1c1508] transition group-open:rotate-45 ${gold}`}>+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-200">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="edge-card rounded-[2rem] border border-white/20 bg-gradient-to-r from-[#174a86] via-[#14203a] to-[#6b5321] p-7 text-center shadow-2xl shadow-black/50 sm:p-12">
          <h2 className={h2}>{copy.finalTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-balance text-slate-100">{copy.finalIntro}</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/aziende?nou" className="btn btn-company px-7 py-3.5">{copy.createAccount}</Link>
            <Link href={link("/contact")} className="btn btn-ghost px-7 py-3.5">{copy.contactCta}</Link>
          </div>
        </section>
      </article>
    </PageShell>
  );
}
