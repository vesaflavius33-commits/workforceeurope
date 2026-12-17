import Link from "next/link";
import { CompanyList } from "./company-list";
import { PageShell, primaryButton, secondaryButton } from "./ui";
import { WorkerCategories } from "./worker-categories";

export default function Home() {
  return (
    <PageShell>
      <section className="mx-auto mb-14 max-w-2xl text-center">
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
          Muncitori și firme,{" "}
          <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
            în același loc
          </span>
        </h1>
        <p className="mt-4 text-slate-200">
          Cauți de lucru? Te înregistrezi gratuit. Cauți oameni? Găsești
          muncitori pe categorii.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href="/inregistrare" className={primaryButton}>
            Caut un loc de muncă
          </Link>
          <Link href="/aziende" className={secondaryButton}>
            Caut muncitori
          </Link>
        </div>
      </section>

      <section className="mb-14">
        <h2 className="text-2xl font-bold">Muncitori pe categorii</h2>
        <p className="mb-5 mt-1 text-sm text-slate-300">
          Lista completă se vede din contul firmei.
        </p>
        <WorkerCategories />
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Firme înregistrate</h2>
            <p className="mt-1 text-sm text-slate-300">Firme care caută oameni.</p>
          </div>
          <Link href="/firme" className="shrink-0 text-sm text-violet-300 underline">
            Vezi toate
          </Link>
        </div>
        <CompanyList limit={4} />
      </section>
    </PageShell>
  );
}
