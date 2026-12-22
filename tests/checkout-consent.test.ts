import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  consent: false as boolean | null,
  consentError: null as { message: string } | null,
  createCheckout: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: (_url: string, _key: string, options?: { global?: unknown }) => options?.global
    ? {
        rpc: (name: string) => name === "my_worker_contact_consent"
          ? Promise.resolve({ data: mocks.consent, error: mocks.consentError })
          : { eq: async () => ({ data: name === "list_workers" ? [{ id: "worker" }] : [], error: null }) },
      }
    : { auth: { getUser: async () => ({ data: { user: { id: "company", app_metadata: {}, email: "company@example.test" } }, error: null }) } },
}));
vi.mock("../app/api/stripe-plans", () => ({
  stripe: { checkout: { sessions: { create: mocks.createCheckout } } },
  planPrices: vi.fn(),
}));
vi.mock("../app/api/guard", () => ({
  limiter: () => () => false,
  returnOrigin: () => "https://example.test",
}));

import { POST } from "../app/api/checkout/route";

describe("worker contact checkout consent", () => {
  beforeEach(() => {
    mocks.consent = false;
    mocks.consentError = null;
    mocks.createCheckout.mockReset().mockResolvedValue({ url: "https://example.test/checkout" });
  });

  function request() {
    return new Request("https://example.test/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ accessToken: "test", workerId: "worker" }),
    });
  }

  it("does not create a payment session without the worker's consent", async () => {
    const response = await POST(request());
    expect(response.status).toBe(403);
    expect(mocks.createCheckout).not.toHaveBeenCalled();
  });

  it("fails closed if consent cannot be checked", async () => {
    mocks.consentError = { message: "unavailable" };
    const response = await POST(request());
    expect(response.status).toBe(500);
    expect(mocks.createCheckout).not.toHaveBeenCalled();
  });

  it("permits payment after consent", async () => {
    mocks.consent = true;
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(mocks.createCheckout).toHaveBeenCalledOnce();
  });
});
