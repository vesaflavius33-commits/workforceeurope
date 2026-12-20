import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "../../contact";
import { JOBS } from "../../i18n/jobs";
import { PUSH } from "../../i18n/push";
import { DEFAULT_LANGUAGE, isLanguage } from "../../languages";
import { siteEmail } from "../email";
import { notifyAdmin, notifyPhones } from "../push";

// Locurile de muncă: pașii după care pleacă și un e-mail sau o notificare.
// Cine ce are voie hotărăște baza de date (supabase/locuri-de-munca.sql), chemată în numele contului.

const SITE = "https://www.fidelisworkforce.com";
const oneLine = (v: unknown) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();
const id = (v: unknown) => (typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v) ? v : null);
const text = (v: unknown) => (typeof v === "string" ? v : null);

type Notice = { title: string; push: string[]; to: { email: string; language: string | null }[] };

function rpcFor(body: Record<string, unknown>): [string, Record<string, unknown>] | null {
  switch (body.action) {
    case "publish":
      return ["job_publish", {
        p_title: text(body.title), p_industry: text(body.industry), p_city: text(body.city),
        p_people: Number.isInteger(body.people) ? body.people : null, p_starts: text(body.starts),
        p_salary: text(body.salary), p_housing: text(body.housing), p_transport: text(body.transport),
        p_details: text(body.details),
      }];
    case "interest":
      return ["job_interest", { p_job: id(body.id), p_on: true }];
    case "report":
      return ["job_report", { p_job: id(body.id) }];
    default:
      return null;
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const call = body && rpcFor(body);
  if (!call || typeof body.accessToken !== "string") {
    return NextResponse.json({ result: "invalid" }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const asUser = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${body.accessToken}` } },
  });
  const { data: user, error: userError } = await asUser.auth.getUser(body.accessToken);
  if (userError || !user.user) return NextResponse.json({ result: "failed" }, { status: 401 });

  const { data: result, error } = await asUser.rpc(call[0], call[1]);
  if (error) {
    console.error("jobs:", body.action, error.code);
    return NextResponse.json({ result: "failed" }, { status: 500 });
  }
  if (result !== "ok") return NextResponse.json({ result });

  // Pasul este deja salvat: dacă e-mailul nu pleacă, nu trebuie luat de la capăt.
  try {
    const server = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!);
    if (body.action === "interest") {
      const notice = (await server.rpc("job_notify", { p_job: id(body.id) }).throwOnError()).data as Notice | null;
      if (notice) {
        const title = oneLine(notice.title);
        await notifyPhones(
          { users: notice.push },
          (language) => ({ title: JOBS[language].mail.title, body: title.slice(0, 120) || PUSH[language].open }),
          "/aziende#noutati",
          `loc-${id(body.id)}`
        );
        await Promise.all(notice.to.map((person) => {
          const language = isLanguage(person.language) ? person.language : DEFAULT_LANGUAGE;
          const m = JOBS[language].mail;
          // Fără meserie sau nume: cine este se vede doar în cont, după abonament.
          return mail(person.email, {
            language,
            title: m.title,
            intro: m.text,
            sections: [{ title: m.ad, heading: title, rows: [] }],
            button: { href: `${SITE}/aziende#noutati`, label: m.button },
            footer: m.footer,
          });
        }));
      }
    } else if (body.action === "report") {
      await tellUs("Loc de muncă raportat", "Un muncitor a raportat un loc de muncă. Îl vezi în Panoul admin, la Verificări.");
    } else {
      const company = (await asUser.rpc("my_company").throwOnError()).data;
      const { data } = await server.from("companies").select("name, verified_at").eq("company_id", company).single().throwOnError();
      if (!data.verified_at) {
        await tellUs("Firmă de verificat: a publicat un loc de muncă", `${oneLine(data.name)} așteaptă verificarea, în Panoul admin.`);
      }
    }
  } catch (e) {
    const { code, responseCode } = e as { code?: string; responseCode?: number };
    console.error("jobs: mail failed", body.action, [code, responseCode].filter(Boolean).join(" ") || "unknown");
  }
  return NextResponse.json({ result });
}

async function tellUs(title: string, intro: string) {
  await notifyAdmin(title);
  await mail(CONTACT_EMAIL, {
    title,
    intro,
    sections: [],
    button: { href: `${SITE}/admin`, label: "Deschide panoul" },
    footer: "Anunțurile unei firme se văd abia după ce o aprobi.",
  });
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
