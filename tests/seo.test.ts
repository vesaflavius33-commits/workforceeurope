import { describe, expect, it } from "vitest";
import { languageUrls, publicMetadata, publicUrl } from "../app/seo";

describe("SEO helpers", () => {
  it("builds canonical public URLs", () => {
    expect(publicUrl("/", "ro")).toBe("https://www.fidelisworkforce.com/ro");
    expect(publicUrl("/contact", "de")).toBe("https://www.fidelisworkforce.com/de/contact");
  });

  it("returns all language alternates", () => {
    const alternates = languageUrls("/companii");
    expect(alternates.ro).toBe("https://www.fidelisworkforce.com/ro/companii");
    expect(alternates["x-default"]).toBe("https://www.fidelisworkforce.com/companii");
  });

  it("creates metadata with canonical and Open Graph URLs", () => {
    const metadata = publicMetadata("/contact", "en");
    expect(metadata.title).toContain("Contact");
    expect(metadata.alternates?.canonical).toBe("https://www.fidelisworkforce.com/en/contact");
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      locale: "en",
    });
  });
});
