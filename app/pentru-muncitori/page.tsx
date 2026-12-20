import { WorkersContent } from "./workers-content";
import { publicMetadata } from "../seo";

export const metadata = publicMetadata("/pentru-muncitori");

export default function Page() {
  return <WorkersContent />;
}
