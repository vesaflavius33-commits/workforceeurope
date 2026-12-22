"use client";

import { useLanguage } from "./i18n";
import { JOBS, type JobTexts } from "./i18n/jobs";
import { industryLook, SectorArt } from "./sectors";
import { CompanyLogo } from "./company-logo";
import { companyLogoUrl } from "./company-website";

// Cartela din „Noutăți”, aceeași la firmă și la muncitor.
export type Job = {
  id: string; title: string; industry: string; city: string; people: number; starts: string; salary: string;
  housing: keyof JobTexts["housing"]; transport: keyof JobTexts["transport"]; details: string; at: string;
};

// „acum 2 ore”, „ieri”: în limba aleasă.
export function useAgo() {
  const language = useLanguage();
  return (iso: string) => {
    const minutes = Math.min(0, Math.round((new Date(iso).getTime() - Date.now()) / 60_000));
    const format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
    if (minutes > -60) return format.format(minutes, "minute");
    if (minutes > -24 * 60) return format.format(Math.round(minutes / 60), "hour");
    if (minutes > -30 * 24 * 60) return format.format(Math.round(minutes / (24 * 60)), "day");
    return new Date(iso).toLocaleDateString(language, { day: "numeric", month: "short", year: "numeric" });
  };
}

export function jobFacts(job: Job, j: JobTexts) {
  return [j.positions(job.people), job.starts, j.housing[job.housing], j.transport[job.transport]].filter(Boolean);
}

// Afișul: culoarea și desenul vin de la domeniu, meseria și salariul se citesc de departe.
export function PostCard({ industry, who, companyWebsite, sub, at, verified = false, tag, fits = false, title, price, facts = [], text, children }: {
  industry: string;
  who?: string;
  companyWebsite?: string | null;
  sub: string;
  at: string;
  verified?: boolean;
  tag: string;
  fits?: boolean;
  title: string;
  price?: string;
  facts?: string[];
  text?: string;
  children?: React.ReactNode;
}) {
  const j = JOBS[useLanguage()];
  const ago = useAgo();
  const look = industryLook(industry);
  const logo = companyLogoUrl(companyWebsite);
  return (
    <article className={`feed-post flex min-w-0 flex-col rounded-2xl border p-5 text-ink shadow-sm shadow-ink/10 transition hover:shadow-md hover:shadow-ink/15 ${look.cardBg}`}>
      <div className="flex items-start justify-between gap-3 text-sm">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl border shadow-xs ${look.iconBg}`}>
            <CompanyLogo
              key={logo ?? "fallback"}
              src={logo}
              fallback={<SectorArt art={look.art} className="size-4.5" />}
            />
          </span>
          <p className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-white">{tag}</span>
            {fits && <span className="rounded-full border border-[#d4a32c] bg-[#ffc629]/85 px-2.5 py-0.5 text-xs font-semibold text-ink">★ {j.fits}</span>}
          </p>
        </div>
        <span className="shrink-0 pt-1 text-xs font-medium text-ink/70">{ago(at)}</span>
      </div>
      <h3 className="mt-3.5 break-words text-xl font-bold leading-snug text-ink sm:text-2xl">{title}</h3>
      {price && <p className="mt-1 break-words text-lg font-bold text-petrol">{price}</p>}
      {who && (
        <p className="mt-2 break-words text-sm font-semibold text-ink">
          {who}
          {verified && (
            <span role="img" aria-label={j.verified} title={j.verified} className="ml-1.5 inline-grid size-4 place-items-center align-[-0.15em] rounded-full bg-petrol text-[0.6rem] font-bold text-white">✓</span>
          )}
        </p>
      )}
      <p className={`break-words text-sm text-ink/75 ${who ? "" : "mt-1"}`}>{sub}</p>
      {facts.length > 0 && (
        <ul className="mt-3.5 flex flex-wrap gap-1.5 text-[0.8rem] font-medium text-ink">
          {facts.map((f) => <li key={f} className="max-w-full break-words rounded-lg border border-ink/12 bg-white/80 px-2.5 py-1">{f}</li>)}
        </ul>
      )}
      {text && <p className="mt-3.5 whitespace-pre-line break-words text-sm leading-relaxed text-ink/80">{text}</p>}
      {children && <div className="mt-auto grid gap-2.5 pt-4">{children}</div>}
    </article>
  );
}

// Filtrele se întind exact pe lățimea ecranului pe mobil și stau ca pastile naturale pe ecran mare.
export function PostTabs<T extends string>({ groupLabel, value, onChange, tabs, className = "" }: {
  groupLabel: string;
  value: T;
  onChange: (value: T) => void;
  tabs: readonly (readonly [value: T, label: string])[];
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={groupLabel}
      className={`feed-filters overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-sm:mx-[calc(50%-50vw)] max-sm:w-screen max-sm:max-w-none sm:w-auto sm:overflow-visible sm:pb-0 ${className}`}
    >
      <div className="flex w-full min-w-max items-center gap-1.5 px-1 sm:w-auto sm:min-w-0 sm:flex-wrap sm:justify-center sm:gap-2 sm:px-0">
        {tabs.map(([key, filterLabel]) => (
          <button
            key={key}
            type="button"
            aria-pressed={value === key}
            onClick={() => onChange(key)}
            className={`inline-flex min-h-9 flex-auto shrink-0 items-center justify-center rounded-full border px-3 py-1.5 text-center text-[13px] font-semibold leading-snug whitespace-nowrap transition sm:flex-none sm:px-4 sm:text-sm ${
              value === key
                ? "border-[#d9a632] bg-[#ffc629] text-ink shadow-sm"
                : "border-ink/25 bg-white text-ink hover:border-ink/55 hover:bg-mint/40"
            }`}
          >
            {filterLabel}
          </button>
        ))}
      </div>
    </div>
  );
}
