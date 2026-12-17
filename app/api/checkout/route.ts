import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { CONTACT_PRICE_RON, SUBSCRIPTION_PRICE_RON } from "../../prices";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  const { workerId, plan, accessToken } = await request.json();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data: userData, error } = await supabase.auth.getUser(accessToken);
  if (error || !userData.user) {
    return NextResponse.json({ error: "Neautentificat" }, { status: 401 });
  }
  const companyId = userData.user.id;

  const origin = request.headers.get("origin") ?? "http://localhost:3000";

  if (plan === "monthly") {
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    const { data: existing, error: subError } = await admin
      .from("subscriptions")
      .select("status, stripe_customer_id")
      .eq("company_id", companyId)
      .maybeSingle();
    if (subError) {
      console.error("Subscription lookup error:", subError.message);
      return NextResponse.json({ error: "Eroare internă" }, { status: 500 });
    }
    // Orice abonament neîncheiat se rezolvă din portal, nu cu unul nou.
    if (
      existing &&
      !["canceled", "incomplete_expired"].includes(existing.status)
    ) {
      return NextResponse.json(
        { error: "Ai deja un abonament. Folosește „Gestionează abonamentul”." },
        { status: 409 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          price_data: {
            currency: "ron",
            product_data: { name: "Abonament lunar WorkForceEurope" },
            unit_amount: SUBSCRIPTION_PRICE_RON * 100,
            recurring: { interval: "month" },
          },
          quantity: 1,
        },
      ],
      ...(existing
        ? { customer: existing.stripe_customer_id }
        : { customer_email: userData.user.email }),
      subscription_data: { metadata: { companyId } },
      success_url: `${origin}/aziende?subscribed=1`,
      cancel_url: `${origin}/aziende`,
    });
    return NextResponse.json({ url: session.url });
  }

  if (!workerId) {
    return NextResponse.json({ error: "Cerere invalidă" }, { status: 400 });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "ron",
          product_data: { name: "Deblocare contact muncitor" },
          unit_amount: CONTACT_PRICE_RON * 100,
        },
        quantity: 1,
      },
    ],
    metadata: { workerId, companyId },
    success_url: `${origin}/aziende?paid=${workerId}`,
    cancel_url: `${origin}/aziende`,
  });

  return NextResponse.json({ url: session.url });
}
