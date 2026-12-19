import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = {
  title: "Politica de confidențialitate | Fidelis WorkForce",
};

export default function Privacy() {
  return <LegalPage page="privacy" />;
}
