import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { DEFAULT_LANGUAGE, isLanguage } from "../../languages";
import { isPlan } from "../../prices";
import { limiter, returnOrigin } from "../guard";
import { planPrices, stripe, switchConfiguration } from "../stripe-plans";

const tooMany = limiter(20);

// Deschide portalul Stripe, unde firma își schimbă cardul sau anulează abonamentul.
// Cu `plan`, deschide direct pagina pe care confirmă trecerea la Premium; înapoi la Basic nu se trece.
export async function POST(request: Request) {
  const { accessToken, language, plan } = await request.json().catch(() => ({}));
  if (typeof accessToken !== "string") return NextResponse.json({ error: "Neautentificat" }, { status: 401 });

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  const { data: userData, error } = await admin.auth.getUser(accessToken);
  if (error || !userData.user) {
    return NextResponse.json({ error: "Neautentificat" }, { status: 401 });
  }
  if (tooMany(userData.user.id)) return NextResponse.json({ error: "Prea multe cereri" }, { status: 429 });
  // Un coleg nu schimbă abonamentul firmei.
  if (userData.user.app_metadata.company_member === true) {
    return NextResponse.json({ error: "Doar contul principal al firmei poate schimba abonamentul." }, { status: 403 });
  }

  const { data: sub } = await admin
    .from("subscriptions")
    .select("stripe_customer_id, stripe_subscription_id")
    .eq("company_id", userData.user.id)
    .maybeSingle();
  if (!sub) {
    return NextResponse.json({ error: "Nu ai un abonament." }, { status: 404 });
  }

  const origin = returnOrigin(request);
  let change = {};
  if (isPlan(plan)) {
    if (plan !== "premium") {
      return NextResponse.json({ error: "Se poate trece doar la Premium." }, { status: 409 });
    }
    const current = await stripe.subscriptions.retrieve(sub.stripe_subscription_id);
    const prices = await planPrices();
    const item = current.items.data[0];
    if (current.status !== "active" || current.cancel_at || item.price.id === prices[plan].id) {
      return NextResponse.json({ error: "Abonamentul nu se poate schimba acum." }, { status: 409 });
    }
    change = {
      configuration: await switchConfiguration(prices),
      flow_data: {
        type: "subscription_update_confirm",
        subscription_update_confirm: {
          subscription: current.id,
          items: [{ id: item.id, price: prices[plan].id, quantity: 1 }],
        },
        after_completion: { type: "redirect", redirect: { return_url: `${origin}/aziende#abonament` } },
      },
    };
  }
  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripe_customer_id,
    locale: isLanguage(language) ? language : DEFAULT_LANGUAGE,
    return_url: `${origin}/aziende#abonament`,
    ...change,
  });
  return NextResponse.json({ url: session.url });
}
