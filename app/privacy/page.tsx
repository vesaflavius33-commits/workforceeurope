import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = {
  title: "Politica de confidențialitate | Fidelis Workforce",
};

export default function Privacy() {
  return <LegalPage page="privacy" />;
}
