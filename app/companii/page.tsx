import { CompaniesContent } from "./companies-content";
import { publicMetadata } from "../seo";

export const metadata = publicMetadata("/companii");

export default function Page() {
  return <CompaniesContent />;
}
