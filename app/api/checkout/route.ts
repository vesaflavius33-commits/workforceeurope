import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { DEFAULT_LANGUAGE, isLanguage, type Language } from "../../languages";
import { CONTACT_PRICE_EUR, SUBSCRIPTION_PRICE_EUR } from "../../prices";

// Numele produselor, așa cum apar pe pagina de plată Stripe.
const PRODUCTS: Record<Language, { contact: string; subscription: string }> = {
  ro: {
    contact: "Deblocare contact muncitor",
    subscription: "Abonament lunar Fidelis Workforce",
  },
  en: {
    contact: "Unlock worker contact",
    subscription: "Fidelis Workforce monthly subscription",
  },
  it: {
    contact: "Sblocco contatto lavoratore",
    subscription: "Abbonamento mensile Fidelis Workforce",
  },
  de: {
    contact: "Freischaltung eines Kontakts",
    subscription: "Fidelis Workforce Monatsabo",
  },
};

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  const { workerId, plan, accessToken, language } = await request.json();
  const locale = isLanguage(language) ? language : DEFAULT_LANGUAGE;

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
      locale,
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: { name: PRODUCTS[locale].subscription },
            unit_amount: SUBSCRIPTION_PRICE_EUR * 100,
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

  // Extracomunitarii au preț stabilit cu firma, nu se plătesc prin deblocarea contactului.
  const asCompany = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
  );
  const [{ data: nonEu, error: nonEuError }, { data: listed, error: listError }] = await Promise.all([
    asCompany.rpc("non_eu_workers").eq("worker_id", workerId),
    asCompany.rpc("list_workers").eq("id", workerId),
  ]);
  if (nonEuError) {
    console.error("Non-EU lookup error:", nonEuError.message);
    return NextResponse.json({ error: "Eroare internă" }, { status: 500 });
  }
  if (nonEu.length > 0) {
    return NextResponse.json({ error: "Preț la cerere" }, { status: 403 });
  }
  // Pagina firmei poate fi deschisă de mult: între timp omul s-a ascuns sau nu mai e disponibil.
  if (listError) {
    console.error("Worker lookup error:", listError.message);
    return NextResponse.json({ error: "Eroare internă" }, { status: 500 });
  }
  if (listed.length === 0 || listed[0].start_type === "unavailable") {
    return NextResponse.json({ error: "Indisponibil" }, { status: 403 });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    locale,
    line_items: [
      {
        price_data: {
          currency: "eur",
          product_data: { name: PRODUCTS[locale].contact },
          unit_amount: CONTACT_PRICE_EUR * 100,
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
