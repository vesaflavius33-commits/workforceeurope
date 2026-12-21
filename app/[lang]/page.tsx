import { Home } from "../home";
import { launchOfferOpen } from "../launch-offer";
import { languageMetadata } from "../seo";

export const generateMetadata = languageMetadata("/");

export default async function Page() {
  return <Home offerOpen={await launchOfferOpen()} />;
}
