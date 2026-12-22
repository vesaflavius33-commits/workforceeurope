"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { openSection } from "../back";
import type { Post } from "../change-request";
import { Dropdown } from "../dropdown";
import { FeedComposer } from "../feed-composer";
import { Field, RequiredMark, TextInput } from "../field";
import { useLanguage, useTexts } from "../i18n";
import { JOBS } from "../i18n/jobs";
import { PLANS } from "../i18n/plans";
import { TEAM } from "../i18n/team";
import { industryName } from "../industries";
import { IndustryPicker } from "../industry-picker";
import { jobFacts, PostCard, PostTabs, useAgo, type Job } from "../post-card";
import type { ChatStart } from "../messages";
import type { Plan } from "../prices";
import { supabase } from "../supabase";
import { cardClass, inputClass } from "../ui";
import { PUBLIC_PROFILE } from "../i18n/public-profile";
import { publicProfileHref } from "../public-profile";
import { Partnerships } from "./partnerships";

// „Noutăți” la firmă: ce au pus alte firme, oamenii nou-veniți și locurile de muncă ale firmei.
// Regulile și limitele stau în baza de date (supabase/locuri-de-munca.sql).
type Work = {
  type: "work"; id: string; kind: "caut" | "ofer"; industry: string; city: string; at: string; fits: boolean | null;
  company_profile_id?: string | null;
  opened: boolean; title?: string; period?: string; details?: string; company?: string | null; website?: string | null;
};
export type NewPerson = {
  type: "person"; id: string; field: string; city: string; years: number; industry: string; at: string;
  non_eu: boolean; fits: boolean | null; public_profile?: boolean;
};
type MyJob = Job & {
  live: boolean; by: string | null; count: number;
  workers: { id: string; field: string; city: string; years: number; at: string; name: string | null }[];
};
type MyJobs = { verified: boolean; plan: Plan | null; max: number; active: number; jobs: MyJob[] };
type ErrorKey = keyof (typeof JOBS)["ro"]["errors"];
type Tab = "fits" | "all" | "work" | "person";
const PAGE = 20;
const note = "rounded-xl border border-amber-600/40 bg-sun/25 px-4 py-3 text-sm text-amber-950";

export function News({ post, member, partners, opened, contactAction, onPerson, onWrite }: {
  post: Post;
  member: boolean; // un coleg: abonamentul îl alege doar contul principal
  partners: boolean; // are voie la Parteneriate
  opened: number; // câte contacte vede firma: când se schimbă, apar și numele celor interesați
  contactAction: (id: string, field: string) => React.ReactNode; // telefonul și „Scrie”, sau deschiderea contactului
  onPerson: (person: NewPerson) => void;
  onWrite: (start: ChatStart) => void;
}) {
  const t = useTexts();
  const language = useLanguage();
  const j = JOBS[language];
  const profileCopy = PUBLIC_PROFILE[language];
  const ago = useAgo();
  const [view, setView] = useState<"feed" | "mine">("feed");
  const [mineTab, setMineTab] = useState<"jobs" | "partners">("jobs");
  const [tab, setTab] = useState<Tab>("all");
  const [shown, setShown] = useState(PAGE);
  const [feed, setFeed] = useState<(Work | NewPerson)[] | null>(null);
  const [mine, setMine] = useState<MyJobs | null>(null);
  const [adding, setAdding] = useState(false);
  const [industry, setIndustry] = useState<string[]>([]);
  const [closing, setClosing] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorKey | "">("");

  const load = useCallback(async () => {
    const [news, jobs] = await Promise.all([supabase.rpc("company_feed"), supabase.rpc("my_jobs")]);
    if (news.error || jobs.error) return setError("failed");
    setFeed((news.data as (Work | NewPerson)[]) ?? []);
    setMine(jobs.data as MyJobs | null);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- noutățile se cer la deschidere
    load();
  }, [load, opened]);

  async function run(step: () => Promise<string | undefined>) {
    setBusy(true);
    setError("");
    const result = await step().catch(() => undefined);
    if (result !== "ok") setError(result && result in j.errors ? (result as ErrorKey) : "failed");
    else await load();
    setBusy(false);
    return result === "ok";
  }

  async function publish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const ok = await run(async () => {
      const res = await post("/api/jobs", {
        action: "publish", title: data.title, industry: industry[0], city: data.city, people: Number(data.people),
        starts: data.starts, salary: data.salary, housing: data.housing, transport: data.transport, details: data.details,
      });
      return (await res?.json())?.result;
    });
    if (!ok) return;
    setAdding(false);
    setIndustry([]);
  }

  const plansLink = !member && (
    <Link href="/aziende#abonament" className="btn btn-primary mt-3 px-5 py-2.5">{PLANS[language].seePlans}</Link>
  );
  const posts = feed ?? [];
  const list = posts.filter((x) => (tab === "fits" ? x.fits : tab === "all" || x.type === tab));
  const full = !!mine && mine.active >= mine.max;
  const activeMineTab = partners ? mineTab : "jobs";

  return (
    <div id="noutati" className={`${cardClass} mb-6 scroll-mt-4 max-sm:p-4`}>
      {/* Numele secțiunii se vede în bara de navigare; titlul rămâne doar pentru cititoarele de ecran. */}
      <h2 className="sr-only">{j.menu}</h2>

      <div className="feed-controls">
        <div role="group" aria-label={j.menu} className="grid grid-cols-2 gap-1 rounded-2xl border border-[#a8c6c0] bg-[#eaf4f1] p-1.5">
          {(["feed", "mine"] as const).map((key) => (
            <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)} className={`btn min-w-0 px-2 py-2.5 text-sm leading-tight ${view === key ? "btn-primary" : "btn-ghost"}`}>
              {key === "feed" ? j.feed : j.mine}
            </button>
          ))}
        </div>

        {view === "feed" && (
          <PostTabs
            groupLabel={j.feed}
            value={tab}
            onChange={(next) => {
              setTab(next);
              setShown(PAGE);
            }}
            tabs={[["all", j.all], ["fits", j.forYou], ...(partners ? ([["work", j.works]] as const) : []), ["person", j.people]]}
          />
        )}
        {view === "mine" && (
          <div role="group" aria-label={j.mine} className={`grid gap-2 rounded-2xl border border-[#a8c6c0] bg-[#eaf4f1] p-1.5 ${partners ? "grid-cols-2" : "grid-cols-1"}`}>
            <button
              type="button"
              aria-pressed={activeMineTab === "jobs"}
              onClick={() => setMineTab("jobs")}
              className={`min-h-11 min-w-0 rounded-xl border p-3 text-center text-sm font-bold leading-tight [overflow-wrap:anywhere] transition ${
                activeMineTab === "jobs"
                  ? "border-[#d9a632] bg-[#ffc629] text-ink shadow-sm"
                  : "border-ink/55 bg-white text-ink hover:border-ink hover:bg-cream"
              }`}
            >
              {j.minePersonal}
              {mine && <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${activeMineTab === "jobs" ? "bg-white/80" : "bg-cream"}`}>{mine.active}</span>}
            </button>
            {partners && (
              <button
                type="button"
                aria-pressed={activeMineTab === "partners"}
                onClick={() => setMineTab("partners")}
                className={`min-h-11 min-w-0 rounded-xl border p-3 text-center text-sm font-bold leading-tight [overflow-wrap:anywhere] transition ${
                  activeMineTab === "partners"
                    ? "border-[#d9a632] bg-[#ffc629] text-ink shadow-sm"
                    : "border-ink/55 bg-white text-ink hover:border-ink hover:bg-cream"
                }`}
              >
                {j.mineB2b}
              </button>
            )}
          </div>
        )}
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-rose-800">{j.errors[error]}</p>}
      {!feed && !error && <p role="status" className="mt-4 text-ink-soft">{t.loading}</p>}

      {view === "feed" && feed && (
        <>
          {list.length === 0 && <p className="mt-4 text-ink-soft">{j.emptyFeed}</p>}
          <div className="wide-list mx-auto mt-3 grid max-w-2xl grid-cols-1 gap-3">
            {list.slice(0, shown).map((x) =>
              x.type === "work" ? (
                <PostCard
                  key={x.id}
                  industry={x.industry}
                  who={x.company ?? j.verified}
                  companyWebsite={x.website}
                  sub={[x.city, industryName(x.industry, language)].join(" · ")}
                  at={x.at}
                  verified
                  tag={x.kind === "caut" ? j.seeks : j.offers}
                  fits={!!x.fits}
                  title={x.title ?? industryName(x.industry, language)}
                  facts={x.period ? [x.period] : []}
                  text={x.details}
                >
                  {mine && !mine.plan && <p className="text-sm text-amber-950">{j.locked}</p>}
                  {x.company_profile_id ? (
                    <Link href={publicProfileHref("firma", x.company_profile_id)} className="btn btn-ghost w-full px-3 py-2.5 text-sm">
                      {profileCopy.companyLink}
                    </Link>
                  ) : (
                    <button type="button" onClick={() => openSection("parteneriate")} className="btn btn-ghost w-full px-3 py-2.5 text-sm">{j.seeWork}</button>
                  )}
                </PostCard>
              ) : (
                <PostCard
                  key={x.id}
                  industry={x.industry}
                  title={x.field}
                  sub={[x.city, t.yearsOfExperience(x.years)].join(" · ")}
                  at={x.at}
                  tag={j.person}
                  fits={!!x.fits}
                  facts={[industryName(x.industry, language)]}
                >
                  {x.public_profile ? (
                    <Link href={publicProfileHref("angajat", x.id)} className="btn btn-ghost w-full px-3 py-2.5 text-sm">
                      {profileCopy.workerLink}
                    </Link>
                  ) : (
                    <button type="button" onClick={() => onPerson(x)} className="btn btn-ghost w-full px-3 py-2.5 text-sm">{j.seePerson}</button>
                  )}
                </PostCard>
              )
            )}
          </div>
          {list.length > shown && (
            <button type="button" onClick={() => setShown(shown + PAGE)} className="btn btn-ghost mx-auto mt-4 block px-5 py-2.5 text-sm">{j.more}</button>
          )}
        </>
      )}

      {view === "mine" && (
        <>
          <div className="mt-4">
            <FeedComposer
              partners={partners}
              onJob={() => {
                setView("mine");
                setMineTab("jobs");
                setAdding(true);
              }}
              onPartner={() => {
                setView("mine");
                setMineTab("partners");
              }}
            />
          </div>

          {activeMineTab === "partners" ? (
            <Partnerships post={post} member={member} onWrite={onWrite} embedded />
          ) : mine ? (
            <div className="mt-4 grid grid-cols-1 gap-4">
          {mine.plan !== "premium" && (full ? (
            <div className={note}>
              <p>{member ? TEAM[language].limitReached : j.limit(mine.max)}</p>
              {plansLink}
            </div>
          ) : (
            <p className="text-sm text-ink-soft">{j.active(mine.active, mine.max)}</p>
          ))}
          {!mine.verified && <p className={note}>{j.waiting}</p>}

          {!full && adding && (
            <form onSubmit={publish} className="edge-card grid grid-cols-1 gap-4 rounded-2xl border border-[#e2be68] bg-gradient-to-br from-[#fff7e0] to-[#fae7b3] p-4 shadow-sm shadow-ink/10">
              <p className="text-sm text-ink-soft"><RequiredMark /> {t.requiredFields}</p>
              <Field label={j.form.title} required>
                <TextInput name="title" caps="first" required minLength={2} maxLength={80} pattern=".*\S.*\S.*" title={t.minTwoCharacters} placeholder={j.form.titleExample} />
              </Field>
              <div className="grid items-start gap-4 sm:grid-cols-2">
                <Field label={t.category} required group>
                  <IndustryPicker single required label={t.category} placeholder={j.form.choose} value={industry} onChange={setIndustry} />
                </Field>
                <Field label={j.form.city} required>
                  <TextInput name="city" caps="words" required minLength={2} maxLength={60} pattern=".*\S.*\S.*" title={t.minTwoCharacters} />
                </Field>
                <Field label={j.form.people} required>
                  <input type="number" name="people" required min={1} max={500} defaultValue={1} className={inputClass} />
                </Field>
                <Field label={j.form.starts}>
                  <TextInput name="starts" caps="first" maxLength={60} placeholder={j.form.startsExample} />
                </Field>
                <Field label={j.form.salary} required>
                  <TextInput name="salary" caps="first" required minLength={2} maxLength={60} pattern=".*\S.*\S.*" title={t.minTwoCharacters} placeholder={j.form.salaryExample} />
                </Field>
                <Field label={j.form.housing} required group>
                  <Dropdown name="housing" required label={j.form.housing} placeholder={j.form.choose} options={(["free", "paid", "none"] as const).map((value) => ({ value, label: j.housing[value] }))} />
                </Field>
                <Field label={j.form.transport} required group>
                  <Dropdown name="transport" required label={j.form.transport} placeholder={j.form.choose} options={(["provided", "refunded", "none"] as const).map((value) => ({ value, label: j.transport[value] }))} />
                </Field>
              </div>
              <Field label={j.form.details}>
                <textarea name="details" rows={4} maxLength={600} placeholder={j.form.detailsExample} className={inputClass} />
              </Field>
              <p className="text-sm text-ink-soft">{j.form.note}</p>
              <button type="submit" disabled={busy} className="btn btn-company w-full px-5 py-3">{j.form.publish}</button>
              <button type="button" onClick={() => setAdding(false)} className="btn btn-ghost w-full px-5 py-2.5 text-sm">{j.form.cancel}</button>
            </form>
          )}

          {mine.jobs.length === 0 && !adding && <p className="text-ink-soft">{j.noJobs}</p>}
          {mine.jobs.map((x) => (
            <div key={x.id} className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
              <PostCard
                industry={x.industry}
                title={x.title}
                price={x.salary}
                sub={[x.city, industryName(x.industry, language)].join(" · ")}
                at={x.at}
                tag={x.live ? j.job : j.notLive}
                facts={jobFacts(x, j)}
                text={x.details}
              >
                {x.by && <p className="break-words text-sm text-ink-soft">{TEAM[language].by(x.by)}</p>}
                {closing === x.id ? (
                  <div role="group" className="grid gap-2 text-center text-sm">
                    <p>{j.closeAsk}</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" autoFocus onClick={() => setClosing("")} className="btn btn-primary px-2 py-2.5 text-sm">{j.form.cancel}</button>
                      <button type="button" disabled={busy} onClick={() => run(async () => (await supabase.rpc("job_close", { p_job: x.id })).data as string)} className="btn btn-ghost px-2 py-2.5 text-sm">{j.closeYes}</button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setClosing(x.id)} className="btn btn-ghost w-full px-3 py-2.5 text-sm">{j.close}</button>
                )}
              </PostCard>
              <div className="grid min-w-0 grid-cols-1 gap-2.5">
                <h3 className="text-sm font-semibold text-ink">{j.interestedList(x.count)}</h3>
                {x.workers.map((w) => (
                  <div key={w.id} className="edge-card min-w-0 rounded-2xl border border-[#82baa5] bg-gradient-to-br from-[#eaf6f1] to-[#d0e9de] p-4 shadow-sm shadow-ink/10">
                    <p className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 break-words font-semibold">{w.name ?? w.field}</span>
                      <span className="shrink-0 text-xs text-ink-soft">{ago(w.at)}</span>
                    </p>
                    <p className="mb-3 mt-0.5 break-words text-sm text-ink-soft">
                      {[w.name && w.field, w.city, t.yearsOfExperience(w.years)].filter(Boolean).join(" · ")}
                    </p>
                    {contactAction(w.id, w.field)}
                  </div>
                ))}
              </div>
            </div>
          ))}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
