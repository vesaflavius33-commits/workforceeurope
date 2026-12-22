"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Post } from "../change-request";
import { useLanguage, useTexts } from "../i18n";
import { JOBS } from "../i18n/jobs";
import { industryName } from "../industries";
import type { ChatStart } from "../messages";
import { jobFacts, PostCard, PostTabs, type Job } from "../post-card";
import { supabase } from "../supabase";
import { cardClass } from "../ui";
import { PUBLIC_PROFILE } from "../i18n/public-profile";
import { publicProfileHref } from "../public-profile";

// „Noutăți” la muncitor. Ce se vede și cine poate răspunde hotărăște baza de date (supabase/locuri-de-munca.sql).
type FeedJob = Job & { company: string; website?: string | null; company_profile_id?: string | null; fits: boolean; interested: boolean; reported: boolean; chat: string | null };
type Feed = { visible: boolean; non_eu: boolean; jobs: FeedJob[] };
type Tab = "fits" | "all" | "picked";
const PAGE = 20;

export function JobFeed({ post, onWrite, preview = false }: {
  post: Post;
  onWrite: (start: ChatStart) => void;
  preview?: boolean; // adminul vede anunțurile, dar nu răspunde la ele
}) {
  const t = useTexts();
  const language = useLanguage();
  const j = JOBS[language];
  const profileCopy = PUBLIC_PROFILE[language];
  const [feed, setFeed] = useState<Feed | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Tab>("all");
  const [shown, setShown] = useState(PAGE);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState<{ id: string; key: keyof typeof j.errors } | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.rpc("job_feed");
    setFailed(!data);
    if (data) setFeed(data as Feed);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- anunțurile se cer la deschidere
    load();
  }, [load]);

  async function act(id: string, step: () => Promise<string | undefined>) {
    setBusy(id);
    setError(null);
    const result = await step().catch(() => undefined);
    if (result === "ok" || result === "already") await load();
    else setError({ id, key: result && result in j.errors ? (result as keyof typeof j.errors) : "failed" });
    setBusy("");
  }
  const server = (action: string, id: string) => async () =>
    (await (await post("/api/jobs", { action, id }))?.json())?.result as string | undefined;

  const jobs = feed?.jobs ?? [];
  const list = jobs.filter((x) => (tab === "fits" ? x.fits : tab === "picked" ? x.interested : true));

  return (
    <section id="noutati" className={`${cardClass} scroll-mt-4 max-sm:p-4`}>
      <h2 className="sr-only">{j.menu}</h2>
      <div className="feed-controls">
        <PostTabs
          groupLabel={j.menu}
          value={tab}
          onChange={(next) => {
            setTab(next);
            setShown(PAGE);
          }}
          tabs={[["all", j.all], ["fits", j.forYou], ["picked", j.picked]]}
        />
      </div>
      {feed?.non_eu && <p className="mt-4 rounded-xl border border-amber-600/40 bg-sun/25 px-4 py-3 text-sm text-amber-950">{j.nonEu}</p>}
      {feed && !feed.visible && (
        <div className="mt-4 rounded-xl border border-amber-600/40 bg-sun/25 px-4 py-3 text-sm text-amber-950">
          <p>{j.hidden}</p>
          <a href="#disponibilitate" className="btn btn-primary mt-3 px-4 py-2">{j.toAvailability}</a>
        </div>
      )}
      {!feed && !failed && <p role="status" className="mt-4 text-ink-soft">{t.loading}</p>}
      {failed && (
        <div role="alert" className="mt-4 text-sm text-rose-800">
          <p>{j.errors.failed}</p>
          <button type="button" onClick={load} className="btn btn-ghost mt-3 px-4 py-2">↻</button>
        </div>
      )}
      {feed && list.length === 0 && (
        <p className="mt-4 text-ink-soft">{!jobs.length ? j.emptyJobs : tab === "picked" ? j.emptyPicked : j.emptyFits}</p>
      )}
      <div className="wide-list mt-3 grid grid-cols-1 gap-3">
        {list.slice(0, shown).map((x) => (
          <PostCard
            key={x.id}
            industry={x.industry}
            who={x.company}
            companyWebsite={x.website}
            sub={[x.city, industryName(x.industry, language)].join(" · ")}
            at={x.at}
            verified
            tag={j.job}
            fits={x.fits}
            title={x.title}
            price={x.salary}
            facts={jobFacts(x, j)}
            text={x.details}
          >
            {x.company_profile_id && (
              <Link href={publicProfileHref("firma", x.company_profile_id)} className="btn btn-ghost w-full px-2 py-2.5 text-sm">
                {profileCopy.companyLink}
              </Link>
            )}
            {x.interested && (
              <p role="status" className="flex flex-wrap items-center justify-center gap-x-3 rounded-xl border border-emerald-700/30 bg-emerald-600/10 px-3 py-2 text-center text-sm font-medium text-emerald-800">
                ✓ {j.interestedDone}
                <button
                  type="button"
                  disabled={busy === x.id}
                  onClick={() => act(x.id, async () => (await supabase.rpc("job_interest", { p_job: x.id, p_on: false })).data as string)}
                  className="text-xs text-ink underline underline-offset-2 hover:text-ink"
                >
                  {j.undo}
                </button>
              </p>
            )}
            {!feed!.non_eu && (
              <div className={`grid gap-2 ${x.interested ? "" : "min-[360px]:grid-cols-2"}`}>
                {!x.interested && (
                  <button type="button" disabled={busy === x.id || preview || !feed!.visible} onClick={() => act(x.id, server("interest", x.id))} className="btn btn-primary min-h-11 min-w-0 px-2 py-2.5 text-sm leading-tight [overflow-wrap:anywhere]">
                    {j.interested}
                  </button>
                )}
                <button
                  type="button"
                  disabled={preview || (!feed!.visible && !x.chat)}
                  onClick={() => onWrite({ job: x.id, chat: x.chat ?? undefined, name: x.company, about: x.title })}
                  className="btn btn-ghost min-h-11 min-w-0 px-2 py-2.5 text-sm leading-tight [overflow-wrap:anywhere]"
                >
                  {j.write}
                </button>
              </div>
            )}
            {error?.id === x.id && <p role="alert" className="text-center text-sm text-rose-800">{j.errors[error.key]}</p>}
            {x.reported ? (
              <p role="status" className="text-center text-xs text-ink-soft">{j.reported}</p>
            ) : (
              <button type="button" disabled={busy === x.id || preview} onClick={() => act(x.id, server("report", x.id))} className="justify-self-center text-xs text-ink-soft underline underline-offset-2 hover:text-ink">
                {j.report}
              </button>
            )}
          </PostCard>
        ))}
      </div>
      {list.length > shown && (
        <button type="button" onClick={() => setShown(shown + PAGE)} className="btn btn-ghost mx-auto mt-4 block px-5 py-2.5 text-sm">{j.more}</button>
      )}
    </section>
  );
}
