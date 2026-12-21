import { Home } from "./home";
import { launchOfferOpen } from "./launch-offer";
import { publicMetadata } from "./seo";

export const metadata = publicMetadata("/");

export default async function Page() {
  return <Home offerOpen={await launchOfferOpen()} />;
}
