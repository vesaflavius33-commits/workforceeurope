import Stripe from "stripe";
import { PLAN_KEYS, PLAN_PRICES, type Plan } from "../prices";

let stripeClient: Stripe | null = null;
function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY is not configured.");
    }
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

export const stripe: Stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    const client = getStripe();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

// Cum apare abonamentul pe pagina de plată și pe factură; la fel în toate limbile.
const NAMES: Record<Plan, string> = {
  basic: "Fidelis WorkForce – Basic",
  premium: "Fidelis WorkForce – Premium",
};

const lookupKey = (plan: Plan) => `fidelis_${plan}_${PLAN_PRICES[plan]}_eur_month`;

async function findPrices() {
  const { data } = await stripe.prices.list({ lookup_keys: PLAN_KEYS.map(lookupKey), active: true, limit: 10 });
  return data;
}

// Prețurile din Stripe. Cele care lipsesc se creează o singură dată.
export async function planPrices(): Promise<Record<Plan, Stripe.Price>> {
  let prices = await findPrices();
  const missing = PLAN_KEYS.filter((plan) => !prices.some((p) => p.lookup_key === lookupKey(plan)));
  if (missing.length) {
    // Două cereri în același timp: a doua primește eroare de la Stripe și folosește ce a creat prima.
    await Promise.allSettled(
      missing.map((plan) =>
        stripe.prices.create({
          currency: "eur",
          unit_amount: PLAN_PRICES[plan] * 100,
          recurring: { interval: "month" },
          lookup_key: lookupKey(plan),
          metadata: { plan },
          product_data: { name: NAMES[plan], metadata: { plan } },
        })
      )
    );
    prices = await findPrices();
  }
  return Object.fromEntries(
    PLAN_KEYS.map((plan) => {
      const price = prices.find((p) => p.lookup_key === lookupKey(plan));
      if (!price) throw new Error(`Stripe price missing: ${plan}`);
      return [plan, price];
    })
  ) as Record<Plan, Stripe.Price>;
}

const productId = (price: Stripe.Price) => (typeof price.product === "string" ? price.product : price.product.id);

// Setările paginii Stripe pe care firma confirmă schimbarea abonamentului și vede suma exactă.
export async function switchConfiguration(prices: Record<Plan, Stripe.Price>) {
  const key = PLAN_KEYS.map((plan) => prices[plan].id).join(",");
  const { data } = await stripe.billingPortal.configurations.list({ active: true, limit: 100 });
  const existing = data.find((c) => c.metadata?.prices === key);
  if (existing) return existing.id;
  const created = await stripe.billingPortal.configurations.create({
    metadata: { prices: key },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
      subscription_update: {
        enabled: true,
        default_allowed_updates: ["price"],
        proration_behavior: "always_invoice",
        products: PLAN_KEYS.map((plan) => ({ product: productId(prices[plan]), prices: [prices[plan].id] })),
      },
    },
  });
  return created.id;
}
