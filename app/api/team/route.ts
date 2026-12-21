import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "../../contact";
import { TEAM } from "../../i18n/team";
import { DEFAULT_LANGUAGE, isLanguage, type Language } from "../../languages";
import { siteEmail } from "../email";
import { saveRequest } from "../save-request";

// Conturile colegilor (supabase/echipa.sql). Firma invită („invite”) sau cere mai multe locuri
// („more”); colegul deschide invitația („look”) și își face contul („accept”).
// Regulile stau în baza de date; aici facem codul invitației, care pleacă numai pe e-mail.

const SITE = "https://www.fidelisworkforce.com";
const oneLine = (v: unknown) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();
const text = (v: unknown) => (typeof v === "string" ? v : "");
const hash = (token: unknown) => createHash("sha256").update(text(token)).digest("hex");
const serverClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
type Server = ReturnType<typeof serverClient>;

const reply = (result: string, extra = {}) => NextResponse.json({ result, ...extra });
const failed = (step: string, code?: string) => {
  console.error("team:", step, code ?? "unknown"); // fără nume sau adrese
  return NextResponse.json({ result: "failed" }, { status: 500 });
};

async function sendMail(to: string, mail: Parameters<typeof siteEmail>[0], replyTo?: string) {
  const transport = nodemailer.createTransport({
    host: "mail.privateemail.com",
    port: 465,
    secure: true,
    auth: { user: CONTACT_EMAIL, pass: process.env.SMTP_PASSWORD },
  });
  try {
    await transport.sendMail({
      from: { name: "Fidelis WorkForce", address: CONTACT_EMAIL },
      to,
      replyTo,
      subject: oneLine(mail.title),
      ...siteEmail(mail),
    });
    return true;
  } catch (e) {
    const { code, responseCode } = e as { code?: string; responseCode?: number };
    console.error("team: mail failed", [code, responseCode].filter(Boolean).join(" ") || "unknown");
    return false;
  }
}

// Cel mult 3 cereri de locuri pe zi de la aceeași firmă.
const recent = new Map<string, number[]>();
function tooMany(key: string) {
  const now = Date.now();
  const times = (recent.get(key) ?? []).filter((t) => now - t < 24 * 60 * 60_000);
  if (times.length >= 3) return true;
  recent.set(key, [...times, now]);
  return false;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ result: "invalid" }, { status: 400 });
  const language = isLanguage(body.language) ? body.language : DEFAULT_LANGUAGE;
  const server = serverClient();

  if (body.action === "look" || body.action === "accept") {
    const { data: invitation, error } = await server.rpc("team_invitation", { p_hash: hash(body.token) });
    if (error) return failed("look", error.code);
    if (!invitation) return reply("gone");
    if (body.action === "look") return reply("ok", { company: invitation.company, email: invitation.email });
    return accept(server, body, invitation.email, language);
  }

  if (body.action !== "invite" && body.action !== "more") {
    return NextResponse.json({ result: "invalid" }, { status: 400 });
  }
  const { data: userData, error: userError } = await server.auth.getUser(text(body.accessToken));
  const user = userData?.user;
  if (userError || !user) return NextResponse.json({ result: "failed" }, { status: 401 });
  // Doar contul principal are o firmă a lui; un coleg nu găsește nimic aici.
  const { data: company, error: companyError } = await server
    .from("companies").select("name, phone").eq("company_id", user.id).maybeSingle();
  if (companyError) return failed("company", companyError.code);
  if (!company) return NextResponse.json({ result: "failed" }, { status: 403 });

  if (body.action === "invite") {
    const token = randomBytes(32).toString("base64url");
    const email = text(body.email).trim().toLowerCase();
    const name = oneLine(body.name);
    const { data: result, error } = await server.rpc("team_invite", {
      p_owner: user.id, p_email: email, p_name: name, p_partners: body.partners === true, p_hash: hash(token),
    });
    if (error) return failed("invite", error.code);
    if (result !== "ok") return reply(result);
    const m = TEAM[language].mail;
    const sent = await sendMail(email, {
      language,
      title: m.title(oneLine(company.name)),
      intro: m.text(name),
      sections: [{ title: m.firm, heading: oneLine(company.name), rows: [] }],
      // După #, codul nu ajunge în jurnalele serverelor.
      button: { href: `${SITE}/invitatie#${token}`, label: m.button },
      footer: m.footer,
    });
    return reply(sent ? "ok" : "mail");
  }

  const count = Number(body.count);
  if (!Number.isInteger(count) || count < 1 || count > 500) return reply("invalid");
  if (tooMany(user.id)) return reply("too_many");
  const message = `Firma cere conturi pentru ${count} colegi în total. Stabilește prețul cu ea, apoi schimbă numărul din fișa firmei, la „Echipa”.`;
  const saved = await saveRequest({
    kind: "contact", who: "firma", name: oneLine(company.name), email: user.email ?? "",
    phone: oneLine(company.phone), language, message, company_id: user.id,
  }, "O firmă cere mai multe conturi pentru colegi");
  const sent = await sendMail(CONTACT_EMAIL, {
    title: "O firmă cere mai multe conturi pentru colegi",
    intro: message,
    sections: [{
      title: "FIRMA",
      heading: oneLine(company.name),
      rows: [
        { label: "Colegi, în total", value: String(count) },
        { label: "E-mail", value: user.email ?? "" },
        { label: "Telefon", value: oneLine(company.phone) },
      ],
    }],
    button: { href: `${SITE}/admin`, label: "Deschide panoul" },
    footer: "Răspunde la acest e-mail ca să scrii direct firmei.",
  }, user.email);
  return reply(saved || sent ? "ok" : "failed");
}

// Contul colegului se face doar aici, cu adresa din invitație; invitația a ajuns la ea,
// deci adresa este deja confirmată.
async function accept(server: Server, body: Record<string, unknown>, email: string, language: Language) {
  const password = text(body.password);
  if (password.length < 8 || password.length > 72) return reply("weak");
  const { data, error } = await server.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { company_member: true },
    user_metadata: { language },
  });
  if (error) {
    if (error.code === "email_exists" || error.code === "user_already_exists") return reply("taken");
    if (error.code === "weak_password") return reply("weak");
    return failed("create", error.code);
  }
  const { data: result, error: joinError } = await server.rpc("team_join", {
    p_hash: hash(body.token), p_user: data.user.id,
  });
  if (result === "ok") return reply("ok", { email });
  // Între timp invitația a fost retrasă sau nu mai e loc: contul gol nu rămâne.
  const { error: deleteError } = await server.auth.admin.deleteUser(data.user.id);
  if (deleteError) console.error("team: cleanup", deleteError.code);
  return joinError ? failed("join", joinError.code) : reply(result);
}
