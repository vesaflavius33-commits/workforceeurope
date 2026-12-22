import { describe, expect, it } from "vitest";
import { companyLogoUrl, normalizeCompanyWebsite } from "../app/company-website";

describe("company website and logo URLs", () => {
  it("stores only a valid public web origin", () => {
    expect(normalizeCompanyWebsite(" https://www.example.com/about?ref=signup ")).toBe("https://www.example.com");
    expect(normalizeCompanyWebsite("http://firmă.ro")).toBe("http://xn--firm-3sa.ro");
    expect(normalizeCompanyWebsite("")).toBe("");
  });

  it("rejects unsafe or non-web addresses", () => {
    for (const value of [
      "javascript:alert(1)",
      "ftp://example.com",
      "https://user:pass@example.com",
      "https://localhost",
      "https://192.168.1.1",
      "https://service.local",
      "not a url",
    ]) {
      expect(normalizeCompanyWebsite(value)).toBeNull();
    }
  });

  it("requests only the public favicon for the normalized domain", () => {
    expect(companyLogoUrl("https://example.com/path?token=private")).toBe(
      "https://www.google.com/s2/favicons?domain=example.com&sz=96",
    );
    expect(companyLogoUrl("")).toBeNull();
  });
});
