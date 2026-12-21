"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { COMPANY, LEGAL_UPDATED } from "./company";
import { CONTACT_EMAIL } from "./contact";
import { useLanguage, usePublicLink, useTexts } from "./i18n";
import { CONTACT_PRICE_EUR, PLAN_PRICES } from "./prices";
import { Header } from "./ui";

const linkClass = "text-petrol underline";
const COMPANY_KEYS = ["name", "address", "register", "taxCode", "phone", "email"] as const;

export function LegalPage({ page }: { page: "privacy" | "termini" }) {
  const t = useTexts();
  const link = usePublicLink();
  const language = useLanguage();
  const { title, intro, sections } = t.legal[page];
  const updated = new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(new Date(LEGAL_UPDATED));

  function companyValue(key: (typeof COMPANY_KEYS)[number]) {
    const value = COMPANY[key];
    if (!value) return <span className="italic text-ink-soft">{t.legal.pending}</span>;
    if (key === "phone") return <a href={`tel:${value.replace(/^00/, "+")}`} className={linkClass}>{value}</a>;
    if (key === "email") return <a href={`mailto:${value}`} className={linkClass}>{value}</a>;
    return value;
  }

  // Înlocuiește {email}, {privacy} etc. din texte.
  function fill(text: string): ReactNode {
    return text.split(/(\{\w+\}|\*\*.+?\*\*)/).map((part, i): ReactNode => {
      if (part.startsWith("**")) {
        return <strong key={i} className="font-semibold text-ink">{fill(part.slice(2, -2))}</strong>;
      }
      switch (part) {
        case "{email}":
          return <a key={i} href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>{CONTACT_EMAIL}</a>;
        case "{privacy}":
        case "{termini}": {
          const target = part === "{privacy}" ? "privacy" : "termini";
          return (
            <Link key={i} href={link(`/${target}`)} className={linkClass}>
              {t.legal[target].title}
            </Link>
          );
        }
        case "{contact}":
          return CONTACT_PRICE_EUR;
        case "{basic}":
          return PLAN_PRICES.basic;
        case "{premium}":
          return PLAN_PRICES.premium;
        default:
          return part;
      }
    });
  }

  return (
    <main className="side-menu-space min-h-screen bg-cream px-4 py-8 text-ink">
      <Header />
      <div className="mx-auto max-w-2xl space-y-4 lg:max-w-none">
        <Link href={link("/")} className={linkClass}>← {t.back}</Link>
        <h1 className="text-3xl font-bold text-ink">{title}</h1>
        <p className="text-sm text-ink-soft">{t.legal.updated}: {updated}</p>
        {t.legalNotice && <p className="text-sm text-ink-soft">{t.legalNotice}</p>}
        <dl className="edge-card grid gap-x-6 gap-y-3 rounded-2xl border border-[#a8c6c0] bg-gradient-to-br from-[#f2f8f6] to-[#e1eeea] p-5 shadow-sm shadow-ink/10 sm:grid-cols-2 lg:grid-cols-3">
          {COMPANY_KEYS.map((key) => (
            <div key={key} className="min-w-0">
              <dt className="text-sm text-ink-soft">{t.legal.company[key]}</dt>
              <dd className="break-words text-ink">{companyValue(key)}</dd>
            </div>
          ))}
        </dl>
        <p className="leading-relaxed">{intro}</p>
        <nav aria-label={t.legal.contents} className="edge-card rounded-2xl border border-[#cbc1ab] bg-[#f7f1e3] p-5 shadow-sm shadow-ink/10">
          <h2 className="font-semibold text-ink">{t.legal.contents}</h2>
          <ol className="mt-3 grid list-inside list-decimal gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {sections.map((section, i) => (
              <li key={i}>
                <a href={`#s${i + 1}`} className="hover:text-ink hover:underline">{section.heading}</a>
              </li>
            ))}
          </ol>
        </nav>
        {sections.map((section, i) => (
          <section key={i} id={`s${i + 1}`} className="scroll-mt-6 border-t border-ink/15 pt-6 leading-relaxed lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-x-10">
            <h2 className="text-xl font-semibold text-ink">{i + 1}. {section.heading}</h2>
            {/* Pe ecrane late textul curge pe două coloane, ca rândurile să nu fie prea lungi. */}
            <div className="mt-3 lg:mt-0 lg:columns-[34rem] lg:gap-10 [&>*]:mb-3">
            {section.text.map((text, j) =>
              Array.isArray(text) ? (
                <ul key={j} className="list-disc space-y-1.5 pl-9 marker:text-ink-soft">
                  {text.map((item, k) => <li key={k}>{fill(item)}</li>)}
                </ul>
              ) : (
                <p key={j}>
                  {/* Listele nu au număr, deci nu se socotesc. */}
                  <span className="text-ink-soft">
                    {i + 1}.{section.text.slice(0, j + 1).filter((x) => !Array.isArray(x)).length}.
                  </span>{" "}
                  {fill(text)}
                </p>
              ),
            )}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
