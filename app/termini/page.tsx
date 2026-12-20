import { LegalPage } from "../legal-page";
import { publicMetadata } from "../seo";

export const metadata = publicMetadata("/termini");

export default function Page() {
  return <LegalPage page="termini" />;
}
