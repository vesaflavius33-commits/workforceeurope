import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { DEFAULT_LANGUAGE, isLanguage, type Language } from "../../languages";
import { CONTACT_PRICE_EUR, freeUntil, isPlan } from "../../prices";
import { limiter, returnOrigin } from "../guard";
import { planPrices, stripe } from "../stripe-plans";

const tooMany = limiter(20);

// Numele contactului, așa cum apare pe pagina de plată Stripe.
const CONTACT_NAME: Record<Language, string> = {
  ro: "Deblocare contact muncitor",
  en: "Unlock worker contact",
  it: "Sblocco contatto lavoratore",
  de: "Freischaltung eines Kontakts",
};

export async function POST(request: Request) {
  const { workerId, plan, trial: wantsTrial, accessToken, language } = await request.json().catch(() => ({}));
  if (typeof accessToken !== "string" || (workerId != null && typeof workerId !== "string")) {
    return NextResponse.json({ error: "Cerere invalidă" }, { status: 400 });
  }
  const trial = wantsTrial === true;
  const locale = isLanguage(language) ? language : DEFAULT_LANGUAGE;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data: userData, error } = await supabase.auth.getUser(accessToken);
  if (error || !userData.user) {
    return NextResponse.json({ error: "Neautentificat" }, { status: 401 });
  }
  // Un coleg folosește abonamentul firmei; plătește doar contul principal.
  if (userData.user.app_metadata.company_member === true) {
    return NextResponse.json({ error: "Doar contul principal al firmei poate plăti." }, { status: 403 });
  }
  const companyId = userData.user.id;
  if (tooMany(companyId)) return NextResponse.json({ error: "Prea multe cereri" }, { status: 429 });

  const origin = returnOrigin(request);

  if (isPlan(plan)) {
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

    // Lunile gratuite: doar Premium, doar pentru o firmă aprobată, o singură dată.
    if (trial) {
      const { data: offer, error: offerError } = await admin.rpc("company_offer", { p_company: companyId });
      if (offerError) {
        console.error("Offer lookup error:", offerError.message);
        return NextResponse.json({ error: "Eroare internă" }, { status: 500 });
      }
      if (offer !== "ready" || plan !== "premium") {
        return NextResponse.json({ error: "Oferta nu este disponibilă" }, { status: 403 });
      }
    }

    const prices = await planPrices();
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      locale,
      line_items: [{ price: prices[plan].id, quantity: 1 }],
      ...(existing
        ? { customer: existing.stripe_customer_id }
        : { customer_email: userData.user.email }),
      subscription_data: {
        metadata: { companyId },
        ...(trial
          ? {
              trial_end: Math.floor(freeUntil().getTime() / 1000),
              // Fără card adăugat până atunci, abonamentul se oprește singur.
              trial_settings: { end_behavior: { missing_payment_method: "cancel" as const } },
            }
          : {}),
      },
      ...(trial ? { payment_method_collection: "if_required" as const } : {}),
      // O pagină de plată uitată deschisă nu mai poate fi folosită după o jumătate de oră.
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      success_url: `${origin}/aziende?subscribed=1#abonament`,
      cancel_url: `${origin}/aziende#abonament`,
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
  const [{ data: nonEu, error: nonEuError }, { data: listed, error: listError }, consent] = await Promise.all([
    asCompany.rpc("non_eu_workers").eq("worker_id", workerId),
    asCompany.rpc("list_workers").eq("id", workerId),
    asCompany.rpc("my_worker_contact_consent", { p_worker: workerId }),
  ]);
  if (consent.error) {
    console.error("Contact consent lookup error:", consent.error.message);
    return NextResponse.json({ error: "Eroare internă" }, { status: 500 });
  }
  if (consent.data !== true) {
    return NextResponse.json({ error: "Muncitorul nu a acceptat cererea de contact." }, { status: 403 });
  }
  if (nonEuError) {
    console.error("Non-EU lookup error:", nonEuError.message);
    return NextResponse.json({ error: "Eroare internă" }, { status: 500 });
  }
  if (nonEu.length > 0) {
    return NextResponse.json({ error: "Preț la cerere" }, { status: 403 });
  }
  // Pagina firmei poate fi deschisă de mult: între timp omul și-a ascuns profilul.
  if (listError) {
    console.error("Worker lookup error:", listError.message);
    return NextResponse.json({ error: "Eroare internă" }, { status: 500 });
  }
  if (listed.length === 0) {
    return NextResponse.json({ error: "Indisponibil" }, { status: 403 });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    locale,
    line_items: [
      {
        price_data: {
          currency: "eur",
          product_data: { name: CONTACT_NAME[locale] },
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
