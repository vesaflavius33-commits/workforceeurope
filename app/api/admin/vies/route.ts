import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Caută firma în registrul european VIES. Primește doar codul ei din baza noastră, nu un cod
// fiscal: lista vine din partner_admin_list, care răspunde numai administratorului.
const VIES = "https://ec.europa.eu/taxation_customs/vies/rest-api/ms";
const OUTSIDE = ["CH", "GB", "NO"]; // nu fac parte din VIES

// Registrul pune „---” unde țara nu dă informația.
const clean = (v: unknown) => {
  const value = String(v ?? "").replace(/\s+/g, " ").trim();
  return /^-*$/.test(value) ? "" : value;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { id?: unknown; accessToken?: unknown } | null;
  if (typeof body?.id !== "string" || typeof body.accessToken !== "string") {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const asAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${body.accessToken}` } },
  });
  const { data, error } = await asAdmin.rpc("partner_admin_list");
  if (error || !data) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const company = (data.companies as { id: string; country: string; vat: string }[]).find((c) => c.id === body.id);
  if (!company) return NextResponse.json({ error: "gone" }, { status: 404 });

  if (!company.vat || !company.country) return NextResponse.json({ status: "missing" });
  if (OUTSIDE.includes(company.country)) return NextResponse.json({ status: "outside" });
  const country = company.country === "GR" ? "EL" : company.country;
  try {
    const res = await fetch(`${VIES}/${country}/vat/${encodeURIComponent(company.vat)}`, {
      signal: AbortSignal.timeout(15_000),
    });
    const answer = await res.json();
    if (answer.isValid === true) {
      return NextResponse.json({ status: "valid", name: clean(answer.name), address: clean(answer.address) });
    }
    // Orice altceva (țara nu răspunde, prea multe cereri) nu spune nimic despre firmă.
    const unknown = !["INVALID", "INVALID_INPUT"].includes(answer.userError);
    return NextResponse.json({ status: unknown ? "unavailable" : "invalid" });
  } catch {
    return NextResponse.json({ status: "unavailable" });
  }
}
