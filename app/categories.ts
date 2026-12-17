import type { CategoryKey } from "./i18n/ro";

// Cheile trebuie să fie aceleași ca în supabase/categorii-si-firme.sql.
// Numele lor, în fiecare limbă, sunt în app/i18n.
export const CATEGORIES: CategoryKey[] = [
  "constructii",
  "transport",
  "productie",
  "servicii",
  "altele",
];

// Secțiune separată: muncitori plătiți prin comision, în afara abonamentului.
export const NON_EU = "extracomunitari";
