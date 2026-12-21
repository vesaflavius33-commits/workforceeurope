"use client";

import { useLanguage } from "./i18n";
import { JOBS, type JobTexts } from "./i18n/jobs";
import { industryLook, SectorArt } from "./sectors";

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
export function PostCard({ industry, who, sub, at, verified = false, tag, fits = false, title, price, facts = [], text, children }: {
  industry: string;
  who?: string;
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
  return (
    <article className={`feed-post poster flex min-w-0 flex-col rounded-3xl p-5 ${look.bg}`}>
      <SectorArt art={look.art} />
      <div className="flex items-start justify-between gap-3 text-sm">
        <p className="flex min-w-0 flex-wrap gap-1.5">
          <span className="rounded-full bg-ink px-3 py-0.5 text-xs font-semibold text-white">{tag}</span>
          {fits && <span className="rounded-full bg-white/70 px-3 py-0.5 text-xs font-semibold">★ {j.fits}</span>}
        </p>
        <span className="shrink-0 text-xs">{ago(at)}</span>
      </div>
      <h3 className="mt-3 break-words text-2xl font-bold leading-tight sm:text-[1.7rem]">{title}</h3>
      {price && <p className="mt-1 break-words text-lg font-bold">{price}</p>}
      {who && (
        <p className="mt-2 break-words text-sm font-semibold">
          {who}
          {verified && (
            <span role="img" aria-label={j.verified} title={j.verified} className="ml-1.5 inline-grid size-4 place-items-center align-[-0.15em] rounded-full bg-ink text-[0.6rem] font-bold text-white">✓</span>
          )}
        </p>
      )}
      <p className={`break-words text-sm ${who ? "" : "mt-1"}`}>{sub}</p>
      {facts.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5 text-[0.8rem] font-medium">
          {facts.map((f) => <li key={f} className="max-w-full break-words rounded-full bg-white/55 px-3 py-1">{f}</li>)}
        </ul>
      )}
      {text && <p className="mt-3 whitespace-pre-line break-words text-sm">{text}</p>}
      {children && <div className="mt-auto grid gap-2.5 pt-4">{children}</div>}
    </article>
  );
}

// Filtrele de deasupra listei: pe telefon se trage cu degetul, pagina nu se lățește.
export function PostTabs<T extends string>({ value, onChange, tabs }: {
  value: T;
  onChange: (value: T) => void;
  tabs: readonly (readonly [value: T, label: string])[];
}) {
  return (
    <div className="feed-filters mt-4 flex gap-1.5 sm:gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
      {tabs.map(([key, label]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-2 sm:px-3.5 text-sm font-semibold transition ${value === key ? "border-ink bg-ink text-white" : "border-ink/30 bg-white text-ink hover:bg-mint/40"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
