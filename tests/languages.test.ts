import { describe, expect, it } from "vitest";
import { isLanguage, languageForCountry } from "../app/languages";

describe("language selection", () => {
  it("recognizes only supported languages", () => {
    expect(isLanguage("ro")).toBe(true);
    expect(isLanguage("fr")).toBe(false);
  });

  it("uses direct country mappings", () => {
    expect(languageForCountry("RO", "de-DE")).toBe("ro");
    expect(languageForCountry("IT", "en-US")).toBe("it");
    expect(languageForCountry("DE", "it-IT")).toBe("de");
  });

  it("uses browser language outside fixed mappings", () => {
    expect(languageForCountry("US", "it-IT,en-US")).toBe("it");
    expect(languageForCountry("US", "fr-FR")).toBe("en");
  });

  it("handles Swiss language rules", () => {
    expect(languageForCountry("CH", "it-IT")).toBe("it");
    expect(languageForCountry("CH", "fr-FR")).toBe("de");
  });
});
