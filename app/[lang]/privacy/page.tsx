import { LegalPage } from "../../legal-page";
import { languageMetadata } from "../../seo";

export const generateMetadata = languageMetadata("/privacy");

export default function Page() {
  return <LegalPage page="privacy" />;
}
