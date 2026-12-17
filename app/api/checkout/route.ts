import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  const { workerId, accessToken } = await request.json();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data: userData, error } = await supabase.auth.getUser(accessToken);
  if (error || !userData.user) {
    return NextResponse.json({ error: "Neautentificat" }, { status: 401 });
  }

  const origin = request.headers.get("origin") ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "ron",
          product_data: { name: "Deblocare contact muncitor" },
          unit_amount: 5000,
        },
        quantity: 1,
      },
    ],
    metadata: { workerId, companyId: userData.user.id },
    success_url: `${origin}/aziende?paid=${workerId}`,
    cancel_url: `${origin}/aziende`,
  });

  return NextResponse.json({ url: session.url });
}