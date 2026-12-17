// Cheile trebuie să fie aceleași ca în supabase/categorii-si-firme.sql.
export const CATEGORIES = [
  { key: "constructii", label: "Construcții și instalații", examples: "Zidari, zugravi, electricieni, sudori" },
  { key: "transport", label: "Transport și depozit", examples: "Șoferi, curieri, stivuitoriști" },
  { key: "productie", label: "Fabrică și agricultură", examples: "Operatori, ambalare, sezonieri" },
  { key: "servicii", label: "HoReCa, curățenie, îngrijire", examples: "Bucătari, ospătari, menaj, îngrijitori" },
  { key: "altele", label: "Altele", examples: "Orice altă meserie" },
];

export function categoryLabel(key: string) {
  return CATEGORIES.find((c) => c.key === key)?.label ?? "Altele";
}
