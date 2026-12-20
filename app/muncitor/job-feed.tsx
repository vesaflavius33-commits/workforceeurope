"use client";

import { useCallback, useEffect, useState } from "react";
import type { Post } from "../change-request";
import { useLanguage, useTexts } from "../i18n";
import { JOBS } from "../i18n/jobs";
import { industryName } from "../industries";
import type { ChatStart } from "../messages";
import { jobFacts, PostCard, PostTabs, type Job } from "../post-card";
import { supabase } from "../supabase";
import { cardClass } from "../ui";

// „Noutăți” la muncitor. Ce se vede și cine poate răspunde hotărăște baza de date (supabase/locuri-de-munca.sql).
type FeedJob = Job & { company: string; fits: boolean; interested: boolean; reported: boolean; chat: string | null };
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
  const [feed, setFeed] = useState<Feed | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Tab | null>(null); // fără alegere: „Pentru tine”, dacă are ce arăta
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
  const current = tab ?? (jobs.some((x) => x.fits) ? "fits" : "all");
  const list = jobs.filter((x) => (current === "fits" ? x.fits : current === "picked" ? x.interested : true));

  return (
    <section id="noutati" className={`${cardClass} scroll-mt-4 max-sm:p-4`}>
      <h2 className="section-title no-toggle">{j.menu}</h2>
      <p className="mt-3 text-sm text-slate-300">{j.introWorker}</p>
      {feed?.non_eu && <p className="mt-4 rounded-xl border border-amber-200/40 bg-amber-200/10 px-4 py-3 text-sm text-amber-50">{j.nonEu}</p>}
      {feed && !feed.visible && (
        <div className="mt-4 rounded-xl border border-amber-200/40 bg-amber-200/10 px-4 py-3 text-sm text-amber-50">
          <p>{j.hidden}</p>
          <a href="#disponibilitate" className="btn btn-primary mt-3 px-4 py-2">{j.toAvailability}</a>
        </div>
      )}
      <PostTabs
        value={current}
        onChange={(next) => {
          setTab(next);
          setShown(PAGE);
        }}
        tabs={[["fits", j.forYou], ["all", j.all], ["picked", j.picked]]}
      />
      {!feed && !failed && <p role="status" className="mt-4 text-slate-300">{t.loading}</p>}
      {failed && (
        <div role="alert" className="mt-4 text-sm text-rose-300">
          <p>{j.errors.failed}</p>
          <button type="button" onClick={load} className="btn btn-ghost mt-3 px-4 py-2">↻</button>
        </div>
      )}
      {feed && list.length === 0 && (
        <p className="mt-4 text-slate-300">{!jobs.length ? j.emptyJobs : current === "picked" ? j.emptyPicked : j.emptyFits}</p>
      )}
      <div className="mt-3 grid grid-cols-1 gap-3">
        {list.slice(0, shown).map((x) => (
          <PostCard
            key={x.id}
            tone="job"
            who={x.company}
            sub={[x.city, industryName(x.industry, language)].join(" · ")}
            at={x.at}
            verified
            tag={j.job}
            fits={x.fits}
            title={x.title}
            facts={jobFacts(x, j)}
            text={x.details}
          >
            {x.interested && (
              <p role="status" className="flex flex-wrap items-center justify-center gap-x-3 rounded-xl border border-emerald-300/20 bg-emerald-500/10 px-3 py-2 text-center text-sm font-medium text-emerald-100">
                ✓ {j.interestedDone}
                <button
                  type="button"
                  disabled={busy === x.id}
                  onClick={() => act(x.id, async () => (await supabase.rpc("job_interest", { p_job: x.id, p_on: false })).data as string)}
                  className="text-xs text-slate-200 underline underline-offset-2 hover:text-white"
                >
                  {j.undo}
                </button>
              </p>
            )}
            {!feed!.non_eu && (
              <div className={`grid gap-2 ${x.interested ? "" : "grid-cols-2"}`}>
                {!x.interested && (
                  <button type="button" disabled={busy === x.id || preview || !feed!.visible} onClick={() => act(x.id, server("interest", x.id))} className="btn btn-primary px-2 py-2.5 text-sm">
                    {j.interested}
                  </button>
                )}
                <button
                  type="button"
                  disabled={preview || (!feed!.visible && !x.chat)}
                  onClick={() => onWrite({ job: x.id, chat: x.chat ?? undefined, name: x.company, about: x.title })}
                  className="btn btn-ghost px-2 py-2.5 text-sm"
                >
                  {j.write}
                </button>
              </div>
            )}
            {error?.id === x.id && <p role="alert" className="text-center text-sm text-rose-300">{j.errors[error.key]}</p>}
            {x.reported ? (
              <p role="status" className="text-center text-xs text-slate-300">{j.reported}</p>
            ) : (
              <button type="button" disabled={busy === x.id || preview} onClick={() => act(x.id, server("report", x.id))} className="justify-self-center text-xs text-slate-300 underline underline-offset-2 hover:text-white">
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
