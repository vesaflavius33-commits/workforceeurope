import { describe, expect, it } from "vitest";
import { siteEmail } from "../app/api/email";

describe("siteEmail", () => {
  it("escapes user values in HTML and keeps plain text", () => {
    const email = siteEmail({
      title: "Cerere",
      sections: [{
        title: "Mesaj",
        heading: "<script>",
        rows: [{ label: "Nume", value: "<b>Ana</b>" }],
      }],
      footer: "Fidelis",
    });

    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&#60;script&#62;");
    expect(email.html).toContain("&#60;b&#62;Ana&#60;/b&#62;");
    expect(email.text).toContain("Nume: <b>Ana</b>");
  });

  it("omits empty rows", () => {
    const email = siteEmail({
      title: "Cerere",
      sections: [{
        title: "Mesaj",
        heading: "Detalii",
        rows: [{ label: "Telefon", value: "" }, { label: "Oraș", value: "Roma" }],
      }],
      footer: "Fidelis",
    });

    expect(email.html).not.toContain("Telefon:");
    expect(email.text).not.toContain("Telefon:");
  });
});
