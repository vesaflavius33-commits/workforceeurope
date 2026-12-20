import { LegalPage } from "../../legal-page";
import { languageMetadata } from "../../seo";

export const generateMetadata = languageMetadata("/termini");

export default function Page() {
  return <LegalPage page="termini" />;
}
