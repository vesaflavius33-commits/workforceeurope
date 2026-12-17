import type { Metadata } from "next";
import { CompanyList } from "../company-list";
import { PageShell } from "../ui";

export const metadata: Metadata = {
  title: "Firme înregistrate | WorkForceEurope",
};

export default function Firme() {
  return (
    <PageShell>
      <h1 className="mb-6 text-3xl font-bold">Firme înregistrate</h1>
      <CompanyList />
    </PageShell>
  );
}
