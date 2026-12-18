import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = {
  title: "Termeni și condiții | Fidelis Workforce",
};

export default function Termini() {
  return <LegalPage page="termini" />;
}
