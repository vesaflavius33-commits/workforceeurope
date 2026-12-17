import type { Metadata } from "next";
import { CompaniesPage } from "./companies-page";

export const metadata: Metadata = {
  title: "Firme înregistrate | WorkForceEurope",
};

export default function Firme() {
  return <CompaniesPage />;
}
