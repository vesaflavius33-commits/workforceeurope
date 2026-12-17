import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { DEFAULT_LANGUAGE, isLanguage } from "../../languages";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Deschide portalul Stripe, unde firma își schimbă cardul sau anulează abonamentul.
export async function POST(request: Request) {
  const { accessToken, language } = await request.json();

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  const { data: userData, error } = await admin.auth.getUser(accessToken);
  if (error || !userData.user) {
    return NextResponse.json({ error: "Neautentificat" }, { status: 401 });
  }

  const { data: sub } = await admin
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("company_id", userData.user.id)
    .maybeSingle();
  if (!sub) {
    return NextResponse.json({ error: "Nu ai un abonament." }, { status: 404 });
  }

  const origin = request.headers.get("origin") ?? "http://localhost:3000";
  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripe_customer_id,
    locale: isLanguage(language) ? language : DEFAULT_LANGUAGE,
    return_url: `${origin}/aziende`,
  });
  return NextResponse.json({ url: session.url });
}
