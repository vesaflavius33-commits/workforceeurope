"use client";

import { CompanyList } from "../company-list";
import { useTexts } from "../i18n";
import { PageShell } from "../ui";

export function CompaniesPage() {
  const t = useTexts();
  return (
    <PageShell>
      <h1 className="mb-6 text-3xl font-bold">{t.companies}</h1>
      <CompanyList />
    </PageShell>
  );
}
