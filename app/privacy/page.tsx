import { LegalPage } from "../legal-page";
import { publicMetadata } from "../seo";

export const metadata = publicMetadata("/privacy");

export default function Page() {
  return <LegalPage page="privacy" />;
}
