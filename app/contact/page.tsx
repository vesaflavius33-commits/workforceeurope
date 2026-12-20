import { ContactContent } from "./contact-content";
import { publicMetadata } from "../seo";

export const metadata = publicMetadata("/contact");

export default function Page() {
  return <ContactContent />;
}
