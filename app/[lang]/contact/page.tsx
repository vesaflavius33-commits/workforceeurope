import { ContactContent } from "../../contact/contact-content";
import { languageMetadata } from "../../seo";

export const generateMetadata = languageMetadata("/contact");

export default function Page() {
  return <ContactContent />;
}
