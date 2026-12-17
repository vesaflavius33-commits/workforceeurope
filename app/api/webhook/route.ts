import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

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
      if (error) console.error("Unlock error:", error.message);
      else console.log("Unlock salvat");
    }
  }

  return NextResponse.json({ received: true });
}