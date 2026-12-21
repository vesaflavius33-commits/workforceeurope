"use client";

import { useLanguage } from "./i18n";
import { JOBS, type JobTexts } from "./i18n/jobs";
import { Icon, type IconName } from "./ui";

// Cartela din „Noutăți”, aceeași la firmă și la muncitor.
export type Job = {
  id: string; title: string; industry: string; city: string; people: number; starts: string; salary: string;
  housing: keyof JobTexts["housing"]; transport: keyof JobTexts["transport"]; details: string; at: string;
};

const TONES = {
  job: { tag: "border-sky-300/40 bg-sky-500/15 text-sky-100", avatar: "from-sky-500 to-blue-800", icon: "building" },
  work: { tag: "border-amber-200/40 bg-amber-200/10 text-amber-100", avatar: "from-amber-500 to-orange-800", icon: "building" },
  person: { tag: "border-emerald-300/40 bg-emerald-500/15 text-emerald-100", avatar: "from-emerald-500 to-teal-800", icon: "user" },
} as const satisfies Record<string, { tag: string; avatar: string; icon: IconName }>;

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
  return [j.positions(job.people), job.starts, job.salary, j.housing[job.housing], j.transport[job.transport]].filter(Boolean);
}

export function PostCard({ tone, who, sub, at, verified = false, tag, fits = false, title, facts = [], text, children }: {
  tone: keyof typeof TONES;
  who: string;
  sub: string;
  at: string;
  verified?: boolean;
  tag: string;
  fits?: boolean;
  title?: string;
  facts?: string[];
  text?: string;
  children?: React.ReactNode;
}) {
  const j = JOBS[useLanguage()];
  const ago = useAgo();
  const look = TONES[tone];
  const initials = who.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toLocaleUpperCase();
  return (
    <article className="feed-post flex min-w-0 flex-col rounded-2xl border border-sky-200/20 bg-[#14263e] p-4 shadow-md shadow-black/25 sm:p-5">
      <div className="flex items-center gap-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-sm shadow-black/30 ${look.avatar}`}>
          <span className="feed-avatar-icon"><Icon name={look.icon} /></span>
          <span className="feed-avatar-initials" aria-hidden>{initials}</span>
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="break-words font-semibold text-white">
            {who}
            {verified && (
              <span role="img" aria-label={j.verified} title={j.verified} className="ml-1.5 inline-grid size-4 place-items-center align-[-0.15em] rounded-full bg-sky-500 text-[0.6rem] font-bold text-white">✓</span>
            )}
          </p>
          <p className="mt-0.5 break-words text-xs text-slate-300">{sub}</p>
        </div>
        <span className="shrink-0 self-start text-xs text-slate-300">{ago(at)}</span>
      </div>
      <p className="mt-4 flex flex-wrap gap-1.5">
        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${look.tag}`}>{tag}</span>
        {fits && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white">★ {j.fits}</span>}
      </p>
      {title && <h3 className="mt-2.5 break-words text-lg font-bold leading-snug text-white">{title}</h3>}
      {facts.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-1.5 text-[0.8rem] text-slate-100">
          {facts.map((f) => <li key={f} className="max-w-full break-words rounded-lg border border-sky-100/10 bg-[#203650] px-2.5 py-1">{f}</li>)}
        </ul>
      )}
      {text && <p className="mt-2.5 whitespace-pre-line break-words text-sm text-slate-200">{text}</p>}
      {children && <div className="mt-3.5 grid gap-2.5 border-t border-sky-100/10 pt-3.5">{children}</div>}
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
    <div className="feed-filters mt-4 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
      {tabs.map(([key, label]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-semibold transition ${value === key ? "border-sky-400 bg-[#185493] text-white" : "border-sky-100/20 bg-[#14263e] text-slate-200 hover:bg-[#203650]"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
