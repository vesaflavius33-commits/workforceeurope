import { CompaniesContent } from "../../companii/companies-content";
import { languageMetadata } from "../../seo";

export const generateMetadata = languageMetadata("/companii");

export default function Page() {
  return <CompaniesContent />;
}
