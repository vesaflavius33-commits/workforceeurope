import { createClient } from "@supabase/supabase-js";
import { notifyAdmin } from "./push";

// Păstrează un mesaj sau o cerere pentru Panoul admin → Cereri (supabase/panou-cereri.sql).
// Întoarce false dacă nu a mers; atunci rămâne doar e-mailul.
export async function saveRequest(row: {
  kind: "contact" | "non_eu";
  name: string;
  email: string;
  phone?: string;
  who?: string;
  language: string;
  message?: string;
  company_id?: string;
  worker_id?: string;
}, notice?: string) {
  try {
    const server = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
    const { error } = await server.from("site_requests").insert(row);
    if (!error) await notifyAdmin(notice ?? (row.kind === "contact" ? "Mesaj nou din formularul de contact" : "Cerere nouă: personal extracomunitar"));
    // 23505: firma a mai cerut persoana, iar cererea este încă deschisă.
    if (!error || error.code === "23505") return true;
    console.error("save-request:", row.kind, error.code); // fără datele persoanei
  } catch {
    console.error("save-request:", row.kind, "unreachable");
  }
  return false;
}
