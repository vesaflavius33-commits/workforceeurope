import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Salvează starea actuală a abonamentului, citită din Stripe, fiindcă
// evenimentele pot ajunge în altă ordine.
async function syncSubscription(subscriptionId: string) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const companyId = sub.metadata.companyId;
  if (!companyId) return null;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  const row = {
    company_id: companyId,
    stripe_customer_id:
      typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    stripe_subscription_id: sub.id,
    status: sub.status,
    updated_at: new Date().toISOString(),
  };
  // Un abonament vechi, încheiat, nu trebuie să îl suprascrie pe cel nou.
  const { error } =
    sub.status === "active" || sub.status === "trialing"
      ? await supabase
          .from("subscriptions")
          .upsert(row, { onConflict: "company_id" })
      : await supabase
          .from("subscriptions")
          .update(row)
          .eq("stripe_subscription_id", sub.id);
  return error;
}

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Semnătură invalidă" }, { status: 400 });
  }

  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const error = await syncSubscription(event.data.object.id);
    if (error) {
      console.error("Subscription error:", error.message);
      // Cu un răspuns de eroare, Stripe trimite din nou evenimentul.
      return NextResponse.json({ error: "Eroare la salvare" }, { status: 500 });
    }
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const { workerId, companyId } = session.metadata ?? {};
    console.log("Webhook primit:", session.payment_status, workerId, companyId);

    if (session.payment_status === "paid" && workerId && companyId) {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );
      const { error } = await supabase
        .from("unlocks")
        .upsert(
          { company_id: companyId, worker_id: workerId },
          { onConflict: "company_id,worker_id" }
        );
      if (error) {
        console.error("Unlock error:", error.message);
        return NextResponse.json({ error: "Eroare la salvare" }, { status: 500 });
      }
      console.log("Unlock salvat");
    }
  }

  return NextResponse.json({ received: true });
}