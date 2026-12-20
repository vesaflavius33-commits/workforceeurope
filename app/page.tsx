import { Home } from "./home";
import { publicMetadata } from "./seo";

export const metadata = publicMetadata("/");

export default function Page() {
  return <Home />;
}
