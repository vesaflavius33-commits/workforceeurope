import type { MetadataRoute } from "next";
import { SITE } from "./seo";

// Conturile și panoul admin nu au ce căuta în Google.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/aziende", "/muncitor", "/invitatie"] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
