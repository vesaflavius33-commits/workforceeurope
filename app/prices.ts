// Prețuri în euro. Se schimbă doar aici; în Stripe prețul nou se creează singur la prima plată.
export const CONTACT_PRICE_EUR = 9;

// Limitele le aplică baza de date (supabase/preturi-lansare.sql).
// Abonamentele deja făcute rămân în Stripe la prețul lor. La o scumpire: firmele din public.founders
// au prețul garantat până la data „until”, deci plata trebuie să le dea prețurile de aici.
export type Plan = "basic" | "premium";
export const PLAN_PRICES: Record<Plan, number> = { basic: 39, premium: 79 };
// Fără abonament, după ce firma este aprobată: 1 contact pe lună și 1 loc de muncă activ (supabase/gratuit-un-contact.sql).

export const FOUNDERS = 100;
export const BASIC_CONTACTS = 10;
export const BASIC_ADS = 5;
export const PLAN_KEYS = Object.keys(PLAN_PRICES) as Plan[];
export const isPlan = (value: unknown): value is Plan => PLAN_KEYS.includes(value as Plan);

// Promoția de lansare: luni de Premium gratuite, fără card.
const FREE_MONTHS = 2;
export function freeUntil(from = new Date()) {
  const end = new Date(from);
  end.setMonth(end.getMonth() + FREE_MONTHS);
  // 31 decembrie + 2 luni nu are voie să sară în martie.
  if (end.getDate() !== from.getDate()) end.setDate(0);
  return end;
}
