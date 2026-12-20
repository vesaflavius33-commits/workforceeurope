import { Home } from "../home";
import { languageMetadata } from "../seo";

export const generateMetadata = languageMetadata("/");

export default function Page() {
  return <Home />;
}
