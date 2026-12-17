import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = {
  title: "Termeni și condiții | WorkForceEurope",
};

export default function Termini() {
  return <LegalPage page="termini" />;
}
