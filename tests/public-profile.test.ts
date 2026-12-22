import { describe, expect, it } from "vitest";
import { isUuid, publicProfileHref } from "../app/public-profile";

describe("public profile links", () => {
  const id = "550e8400-e29b-41d4-a716-446655440000";

  it("builds separate links for workers and companies", () => {
    expect(publicProfileHref("angajat", id)).toBe(`/profil/angajat/${id}`);
    expect(publicProfileHref("firma", id)).toBe(`/profil/firma/${id}`);
  });

  it("accepts only UUID route ids", () => {
    expect(isUuid(id)).toBe(true);
    expect(isUuid("../worker")).toBe(false);
  });
});
