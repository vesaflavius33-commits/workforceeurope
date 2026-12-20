import { createClient } from "@supabase/supabase-js";
import { generateVAPIDKeys, sendNotification } from "web-push";
import { CONTACT_EMAIL } from "../contact";
import { DEFAULT_LANGUAGE, isLanguage, type Language } from "../languages";

// Notificările pe telefon. Cine le-a activat și pe ce dispozitive știe baza de date
// (supabase/notificari.sql); pe ecran le arată public/sw.js.
export type Device = { endpoint: string; p256dh: string; auth: string; language: string };
type Note = { title: string; body?: string };

const server = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

// Cheia cu care semnăm: se face o singură dată și rămâne în baza de date, unde o citește doar serverul.
type Keys = { public: string; private: string };
let keys: Keys | null = null;
export async function pushKeys(): Promise<Keys> {
  if (keys) return keys;
  const db = server();
  const { data } = await db.rpc("push_key", { p_public: null, p_private: null }).throwOnError();
  if (data) return (keys = data as Keys);
  const made = generateVAPIDKeys();
  // Dacă două cereri o fac deodată, rămâne prima, iar amândouă primesc aceeași cheie.
  const saved = await db.rpc("push_key", { p_public: made.publicKey, p_private: made.privateKey }).throwOnError();
  return (keys = saved.data as Keys);
}

// `url`: pagina deschisă la apăsare. `tag`: o notificare nouă cu același nume o înlocuiește pe cea veche.
export async function sendPush(devices: Device[], note: (language: Language) => Note, url: string, tag: string) {
  if (!devices.length) return 0;
  const { public: publicKey, private: privateKey } = await pushKeys();
  const gone: string[] = [];
  const sent = await Promise.all(devices.map(async (d) => {
    const { title, body } = note(isLanguage(d.language) ? d.language : DEFAULT_LANGUAGE);
    try {
      await sendNotification(
        { endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } },
        JSON.stringify({ title: title.slice(0, 150), body, url, tag }),
        { vapidDetails: { subject: `mailto:${CONTACT_EMAIL}`, publicKey, privateKey }, TTL: 24 * 60 * 60, urgency: "high", timeout: 5_000 }
      );
      return true;
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      // Aplicația a fost ștearsă sau notificările au fost oprite din telefon.
      if (status === 404 || status === 410) gone.push(d.endpoint);
      else console.error("push: not sent", status ?? "unreachable");
      return false;
    }
  }));
  if (gone.length) await server().rpc("push_forget", { p_endpoints: gone });
  return sent.filter(Boolean).length;
}

// Nu oprește niciodată pasul care o cere: fără notificare rămâne e-mailul.
export async function notifyPhones(
  who: { users?: string[]; partners?: string; admins?: boolean },
  note: (language: Language) => Note,
  url: string,
  tag: string
) {
  try {
    const { data } = await server()
      .rpc("push_targets", { p_users: who.users ?? [], p_partners: who.partners ?? null, p_admins: who.admins === true })
      .throwOnError();
    await sendPush((data as Device[] | null) ?? [], note, url, tag);
  } catch (e) {
    console.error("push:", (e as { code?: string }).code ?? "failed");
  }
}

// Panoul admin este doar în română.
export const notifyAdmin = (title: string) =>
  notifyPhones({ admins: true }, () => ({ title, body: "Apasă ca să deschizi Panoul admin." }), "/admin", "admin");
