"use client";

import Link from "next/link";
import { CONTACT_EMAIL } from "./contact";
import { LanguageSwitcher, useTexts } from "./i18n";
import { CONTACT_PRICE_RON, SUBSCRIPTION_PRICE_RON } from "./prices";

const linkClass = "text-violet-300 underline";

export function LegalPage({ page }: { page: "privacy" | "termini" }) {
  const t = useTexts();
  const { title, sections } = t.legal[page];

  // Înlocuiește {email}, {privacy} etc. din texte.
  function fill(text: string) {
    return text.split(/(\{\w+\})/).map((part, i) => {
      switch (part) {
        case "{email}":
          return <a key={i} href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>{CONTACT_EMAIL}</a>;
        case "{privacy}":
        case "{termini}": {
          const target = part === "{privacy}" ? "privacy" : "termini";
          return (
            <Link key={i} href={`/${target}`} className={linkClass}>
              {t.legal[target].title}
            </Link>
          );
        }
        case "{contact}":
          return CONTACT_PRICE_RON;
        case "{sub}":
          return SUBSCRIPTION_PRICE_RON;
        default:
          return part;
      }
    });
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-200">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className={linkClass}>← {t.back}</Link>
          <LanguageSwitcher />
        </div>
        <h1 className="text-3xl font-bold text-white">{title}</h1>
        {t.legalNotice && <p className="text-sm text-slate-400">{t.legalNotice}</p>}
        {sections.map((section, i) => (
          <section key={i} className="space-y-4">
            {section.heading && (
              <h2 className="text-xl font-semibold text-white">{section.heading}</h2>
            )}
            {section.text.map((text, j) => (
              <p key={j}>{fill(text)}</p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
