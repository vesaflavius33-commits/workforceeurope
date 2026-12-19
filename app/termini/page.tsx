import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = {
  title: "Termeni și condiții | Fidelis WorkForce",
};

export default function Termini() {
  return <LegalPage page="termini" />;
}
