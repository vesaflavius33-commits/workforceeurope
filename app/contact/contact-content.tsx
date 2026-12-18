"use client";

import { CONTACT_EMAIL } from "../contact";
import { useTexts } from "../i18n";
import { cardClass, PageShell } from "../ui";

function mailto(subject: string) {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Fidelis Workforce – ${subject}`)}`;
}

const writeButton =
  "mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r px-5 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.02]";

export function ContactContent() {
  const t = useTexts();
  return (
    <PageShell width="max-w-2xl" homeLink>
      <div className="mb-8 text-center">
        <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-sm text-violet-200">
          {t.contactBadge}
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight">{t.contactTitle}</h1>
        <p className="mt-3 text-slate-300">{t.contactIntro}</p>
      </div>

      {/* Adresa mare, la vedere, pe care se poate apăsa. */}
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        className={`${cardClass} flex items-center justify-center gap-3 text-lg font-semibold transition hover:bg-white/10 sm:text-xl`}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0 text-sky-300">
          <path
            d="M4 6h16v12H4z M4 7l8 6 8-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        <span className="break-all">{CONTACT_EMAIL}</span>
      </a>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <section className={`${cardClass} flex flex-col`}>
          <h2 className="text-xl font-semibold">{t.contactCompanies}</h2>
          <p className="mt-2 flex-1 text-slate-300">{t.contactCompaniesText}</p>
          <a href={mailto(t.contactSubjectCompany)} className={`${writeButton} from-sky-600 to-teal-600`}>
            {t.contactWrite}
          </a>
        </section>
        <section className={`${cardClass} flex flex-col`}>
          <h2 className="text-xl font-semibold">{t.contactWorkers}</h2>
          <p className="mt-2 flex-1 text-slate-300">{t.contactWorkersText}</p>
          <a href={mailto(t.contactSubjectWorker)} className={`${writeButton} from-violet-600 to-indigo-500`}>
            {t.contactWrite}
          </a>
        </section>
      </div>

      <p className="mt-5 text-center text-sm text-slate-400">{t.contactReply}</p>
    </PageShell>
  );
}
