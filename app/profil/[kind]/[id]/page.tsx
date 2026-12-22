"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { availabilityText, type Availability } from "../../../availability";
import { CompanyLogo } from "../../../company-logo";
import { companyLogoUrl } from "../../../company-website";
import { industryName } from "../../../industries";
import { useLanguage, useTexts } from "../../../i18n";
import { PUBLIC_PROFILE } from "../../../i18n/public-profile";
import { isUuid } from "../../../public-profile";
import { supabase } from "../../../supabase";
import { cardClass, PageShell } from "../../../ui";
import { industryLook, SectorArt } from "../../../sectors";

type WorkerProfileData = Availability & {
  full_name: string;
  field: string;
  city: string;
  experience_years: number;
  age: number | null;
  certificates: string;
  available: boolean;
};

type CompanyProfileData = {
  name: string;
  website: string | null;
  city: string;
  fields: string[];
};

export default function PublicProfilePage({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = use(params);
  const t = useTexts();
  const language = useLanguage();
  const copy = PUBLIC_PROFILE[language];
  const [status, setStatus] = useState<"loading" | "signedOut" | "missing" | "failed" | "ready">("loading");
  const [worker, setWorker] = useState<WorkerProfileData | null>(null);
  const [company, setCompany] = useState<CompanyProfileData | null>(null);
  const [canContactWorker, setCanContactWorker] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const workerRoute = kind === "angajat";
  const companyRoute = kind === "firma";

  useEffect(() => {
    let active = true;
    async function load() {
      setStatus("loading");
      setWorker(null);
      setCompany(null);
      if ((!workerRoute && !companyRoute) || !isUuid(id)) {
        setStatus("missing");
        return;
      }

      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        if (active) setStatus("signedOut");
        return;
      }
      if (active) {
        const user = session.session.user;
        setCanContactWorker(
          workerRoute && !user.user_metadata.worker &&
          (!!user.user_metadata.company || user.app_metadata.company_member === true)
        );
      }
      const result = workerRoute
        ? await supabase.rpc("public_worker_profile", { p_worker: id })
        : await supabase.rpc("public_company_profile", { p_company: id });
      if (!active) return;
      if (result.error) {
        setStatus("failed");
      } else if (!result.data) {
        setStatus("missing");
      } else {
        if (workerRoute) setWorker(result.data as WorkerProfileData);
        else setCompany(result.data as CompanyProfileData);
        setStatus("ready");
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [attempt, companyRoute, id, workerRoute]);

  const backHref = workerRoute ? "/aziende#noutati" : "/muncitor#noutati";
  const title = workerRoute ? copy.workerTitle : copy.companyTitle;

  return (
    <PageShell homeLink width="max-w-4xl">
      <section className={`${cardClass} grid gap-4`}>
        <Link href={backHref} className="text-sm font-semibold text-petrol underline underline-offset-2">
          ← {copy.back}
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
        {status === "loading" && <p role="status" className="text-ink-soft">{copy.loading}</p>}
        {status === "signedOut" && (
          <div className="grid gap-3">
            <p className="text-ink-soft">{copy.loginRequired}</p>
            <Link href="/login" className="btn btn-primary justify-self-start px-5 py-2.5">{copy.signIn}</Link>
          </div>
        )}
        {status === "missing" && <p className="text-ink-soft">{copy.notFound}</p>}
        {status === "failed" && (
          <div className="grid gap-3">
            <p role="alert" className="text-rose-800">{copy.loadFailed}</p>
            <button type="button" onClick={() => setAttempt((value) => value + 1)} className="btn btn-ghost justify-self-start px-5 py-2.5">
              {copy.retry}
            </button>
          </div>
        )}

        {worker && (
          <>
          <article className="grid gap-4 rounded-2xl border border-[#82baa5] bg-gradient-to-br from-[#eaf6f1] to-[#d0e9de] p-5">
            <div className="flex items-start gap-3">
              <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl bg-petrol text-xl font-bold text-white">
                {worker.full_name.trim().slice(0, 1).toLocaleUpperCase(language)}
              </span>
              <div className="min-w-0">
                <h2 className="break-words text-xl font-bold">{worker.full_name}</h2>
                <p className="mt-1 break-words font-semibold text-petrol">{worker.field}</p>
              </div>
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-ink-soft">{copy.city}</dt><dd className="font-semibold">{worker.city}</dd></div>
              <div><dt className="text-ink-soft">{copy.experience}</dt><dd className="font-semibold">{t.yearsOfExperience(worker.experience_years)}</dd></div>
              {worker.age != null && <div><dt className="text-ink-soft">{copy.age}</dt><dd className="font-semibold">{worker.age}</dd></div>}
              <div>
                <dt className="text-ink-soft">{copy.availability}</dt>
                <dd className="font-semibold">{availabilityText(t, language, worker) ?? t.chooseAvailability}</dd>
              </div>
              {worker.certificates && (
                <div className="sm:col-span-2">
                  <dt className="text-ink-soft">{copy.certificates}</dt>
                  <dd className="whitespace-pre-line break-words font-semibold">{worker.certificates}</dd>
                </div>
              )}
            </dl>
            {worker.employed && <p className="text-sm text-ink-soft">✓ {t.employedNow}</p>}
          </article>
          {canContactWorker && (
            <Link href={`/aziende?worker=${encodeURIComponent(id)}#personal`} className="btn btn-primary justify-self-start px-5 py-2.5">
              {copy.contactWorker}
            </Link>
          )}
          </>
        )}

        {company && (
          <article className="grid gap-4 rounded-2xl border border-[#e2be68] bg-gradient-to-br from-[#fff7e0] to-[#fae7b3] p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-ink/15 bg-white shadow-xs">
                <CompanyLogo
                  src={companyLogoUrl(company.website)}
                  fallback={<SectorArt art={industryLook(company.fields[0] ?? "").art} className="size-6" />}
                />
              </span>
              <h2 className="break-words text-xl font-bold">{company.name}</h2>
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-ink-soft">{copy.city}</dt><dd className="font-semibold">{company.city}</dd></div>
              <div className="sm:col-span-2">
                <dt className="text-ink-soft">{copy.industries}</dt>
                <dd className="font-semibold">
                  {company.fields.map((field) => industryName(field, language)).join(", ")}
                </dd>
              </div>
            </dl>
          </article>
        )}
      </section>
    </PageShell>
  );
}
