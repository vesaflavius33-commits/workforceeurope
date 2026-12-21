import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "../../contact";
import { MESSAGES } from "../../i18n/messages";
import { DEFAULT_LANGUAGE, isLanguage } from "../../languages";
import { limiter } from "../guard";
import { siteEmail } from "../email";
import { PUSH } from "../../i18n/push";
import { notifyAdmin, notifyPhones } from "../push";

// „Mesaje”: trimiterea și raportarea trec pe aici pentru că pleacă și un e-mail.
// Cine cui poate scrie hotărăște baza de date (supabase/mesaje.sql), chemată în numele contului.

// Fiecare mesaj poate trimite un e-mail: destul pentru o discuție, prea puțin pentru spam.
const tooMany = limiter(100);

const SITE = "https://www.fidelisworkforce.com";
const oneLine = (v: unknown) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();
const id = (v: unknown) => (typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v) ? v : null);
const text = (v: unknown) => (typeof v === "string" ? v : "");

type Notice = { to: { email: string; language: string | null }[]; push?: string[]; chat?: string; worker: boolean; from: string | null };

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.accessToken !== "string" || (body.action !== "send" && body.action !== "report")) {
    return NextResponse.json({ result: "invalid" }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const asUser = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${body.accessToken}` } },
  });
  const { data: user, error: userError } = await asUser.auth.getUser(body.accessToken);
  if (userError || !user.user) return NextResponse.json({ result: "failed" }, { status: 401 });

  if (tooMany(user.user.id)) return NextResponse.json({ result: "too_many" }, { status: 429 });

  const { data, error } =
    body.action === "send" && id(body.job) && !id(body.chat)
      ? await asUser.rpc("job_write", { p_job: id(body.job), p_body: text(body.text) }) // muncitorul, dintr-un anunț
      : body.action === "send"
      ? await asUser.rpc("chat_send", {
          p_chat: id(body.chat), p_worker: id(body.worker), p_request: id(body.request), p_body: text(body.text),
        })
      : await asUser.rpc("chat_report", { p_chat: id(body.chat), p_reason: text(body.text) });
  if (error) {
    console.error("messages:", body.action, error.code); // fără nume sau text
    return NextResponse.json({ result: "failed" }, { status: 500 });
  }

  // Mesajul este deja salvat: dacă e-mailul nu pleacă, rămâne anunțat în cont.
  try {
    if (body.action === "report") {
      if (data === "ok") await notifyAdmin("Discuție raportată");
      if (data === "ok") await mail(CONTACT_EMAIL, {
        title: "Discuție raportată",
        intro: "Cineva a raportat o discuție din secțiunea Mesaje. O citești în Panoul admin, la Verificări.",
        sections: [],
        button: { href: `${SITE}/admin`, label: "Deschide panoul" },
        footer: "Vezi doar discuțiile raportate, cât timp raportarea este deschisă.",
      });
      return NextResponse.json({ result: data });
    }
    if (data?.result === "ok") {
      const server = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!);
      const notice = (await server.rpc("chat_notify", { p_message: data.message }).throwOnError()).data as Notice | null;
      // Pe ecranul blocat se vede doar de la cine este, nu și textul.
      if (notice?.push?.length) {
        await notifyPhones(
          { users: notice.push },
          (language) => ({ title: MESSAGES[language].mail.title(oneLine(notice.from)), body: PUSH[language].read }),
          `${notice.worker ? "/muncitor" : "/aziende"}#mesaje`,
          `mesaj-${notice.chat}`
        );
      }
      await Promise.all((notice?.to ?? []).map((person) => {
        const language = isLanguage(person.language) ? person.language : DEFAULT_LANGUAGE;
        const m = MESSAGES[language].mail;
        return mail(person.email, {
          language,
          title: m.title(oneLine(notice!.from)),
          intro: m.text,
          sections: [],
          button: { href: `${SITE}${notice!.worker ? "/muncitor" : "/aziende"}#mesaje`, label: m.button },
          footer: m.footer,
        });
      }));
    }
  } catch (e) {
    const { code, responseCode } = e as { code?: string; responseCode?: number };
    console.error("messages: mail failed", [code, responseCode].filter(Boolean).join(" ") || "unknown");
  }
  return NextResponse.json(body.action === "report" ? { result: data } : { result: data?.result ?? "failed", chat: data?.chat });
}

function mail(to: string, content: Parameters<typeof siteEmail>[0]) {
  const transport = nodemailer.createTransport({
    host: "mail.privateemail.com",
    port: 465,
    secure: true,
    auth: { user: CONTACT_EMAIL, pass: process.env.SMTP_PASSWORD },
  });
  return transport.sendMail({
    from: { name: "Fidelis WorkForce", address: CONTACT_EMAIL },
    to,
    subject: oneLine(content.title),
    ...siteEmail(content),
  });
}
