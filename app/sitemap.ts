import type { MetadataRoute } from "next";
import { LANGUAGES, type Language } from "./languages";
import { languageUrls, PUBLIC_PAGES, publicUrl } from "./seo";

// Harta site-ului pentru Google: fiecare pagină publică, în fiecare limbă.
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.flatMap((page) =>
    [undefined, ...(Object.keys(LANGUAGES) as Language[])].map((language) => ({
      url: publicUrl(page, language),
      alternates: { languages: languageUrls(page) },
    })));
}
