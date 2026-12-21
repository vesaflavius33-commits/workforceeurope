import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "../../contact";
import { CHANGES } from "../../i18n/changes";
import { PARTNERS } from "../../i18n/partners";
import { PLANS } from "../../i18n/plans";
import { industryName } from "../../industries";
import { DEFAULT_LANGUAGE, isLanguage } from "../../languages";
import { FREE_CONTACTS, PLAN_PRICES } from "../../prices";
import { countryName } from "../../vat";
import { siteEmail } from "../email";
import { PUSH } from "../../i18n/push";
import { notifyAdmin, notifyPhones } from "../push";

// Pașii unui parteneriat și ai unei modificări de date (firmă sau muncitor) care trimit și un e-mail.
// Regulile (limite, cine ce are voie) stau în baza de date (supabase/parteneriate.sql,
// modificari-firma.sql, modificari-muncitor.sql); aici doar chemăm funcția în numele contului,
// iar după ce a reușit, anunțăm cealaltă parte sau pe noi.

const ACCOUNT_URL = "https://www.fidelisworkforce.com/aziende#parteneriate";
const STAFF_URL = "https://www.fidelisworkforce.com/aziende#personal";
const PLANS_URL = "https://www.fidelisworkforce.com/aziende#abonament";
const PROFILE_URL = "https://www.fidelisworkforce.com/aziende#datele-firmei";
const WORKER_URL = "https://www.fidelisworkforce.com/muncitor#datele-mele";
const ADMIN_URL = "https://www.fidelisworkforce.com/admin";
const oneLine = (v: unknown) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();
const text = (v: unknown) => (typeof v === "string" ? v : "");

// Funcția din baza de date și datele ei, pentru fiecare pas.
function rpcFor(action: unknown, body: Record<string, unknown>): [string, Record<string, unknown>] | null {
  const language = isLanguage(body.language) ? body.language : DEFAULT_LANGUAGE;
  switch (action) {
    case "publish":
      return ["partner_publish", {
        p_kind: text(body.kind), p_title: text(body.title), p_industry: text(body.industry),
        p_city: text(body.city), p_period: text(body.period), p_details: text(body.details),
        p_phone: text(body.phone), p_email: text(body.email), p_language: language,
      }];
    case "request":
      return ["partner_request", { p_ad: text(body.id), p_language: language }];
    case "answer":
      return ["partner_answer", { p_request: text(body.id), p_accept: body.accept === true }];
    case "report":
      return ["partner_report", { p_ad: text(body.id) }];
    case "verify":
      return ["partner_admin_verify", { p_company: text(body.id) }];
    case "change_request":
      return ["company_change_request", { p_data: body.data ?? null, p_language: language }];
    case "worker_change_request":
      return ["worker_change_request", { p_data: body.data ?? null, p_language: language }];
    case "change_answer":
    case "worker_change_answer":
      return [action === "change_answer" ? "admin_change_answer" : "admin_worker_change_answer", { p_id: text(body.id), p_accept: body.accept === true, p_reason: text(body.reason) }];
    default:
      return null;
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const call = body && rpcFor(body.action, body);
  if (!call || typeof body.accessToken !== "string") {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const asCompany = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: `Bearer ${body.accessToken}` } },
  });
  const { data: userData, error: userError } = await asCompany.auth.getUser(body.accessToken);
  const user = userData?.user;
  if (userError || !user) return NextResponse.json({ error: "not_company" }, { status: 401 });

  const { data: result, error } = await asCompany.rpc(call[0], call[1]);
  if (error) {
    console.error("partners:", body.action, error.code);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
  if (result !== "ok") return NextResponse.json({ result });

  // Pasul este deja salvat: dacă e-mailul nu pleacă, firma nu trebuie să o ia de la capăt.
  try {
    // La parteneriate un coleg lucrează în numele firmei lui.
    const forCompany = body.action === "publish" || body.action === "request";
    const companyId = forCompany ? (await asCompany.rpc("my_partner_company").throwOnError()).data : user.id;
    await notify(body, companyId);
  } catch (e) {
    const { code, responseCode } = e as { code?: string; responseCode?: number };
    console.error("partners: mail failed", body.action, [code, responseCode].filter(Boolean).join(" ") || "unknown");
  }
  return NextResponse.json({ result });
}

async function notify(body: Record<string, unknown>, userId: string) {
  const server = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const company = async (id: string) => {
    const { data } = await server
      .from("companies")
      .select("name, country, vat, address, postal_code, city, contact_person, phone, fields, field, verified_at")
      .eq("company_id", id)
      .single()
      .throwOnError();
    return data;
  };
  const worker = async (column: "id" | "user_id", id: string) => {
    const { data } = await server
      .from("workers").select("user_id, full_name").eq(column, id).single().throwOnError();
    return data;
  };
  // Scriem mereu la e-mailul confirmat al contului, nu la cel scris în anunț.
  const emailOf = async (id: string) => (await server.auth.admin.getUserById(id)).data.user?.email;
  // Parteneriatele ajung și la colegii care au voie să se ocupe de ele.
  const partnerEmails = async (id: string) => {
    const { data } = await server.rpc("team_partner_emails", { p_company: id });
    return [await emailOf(id), ...((data as string[] | null) ?? [])].filter((e): e is string => !!e);
  };
  const fieldsOf = (c: Awaited<ReturnType<typeof company>>, language: Parameters<typeof industryName>[1]) =>
    ((c.fields as string[] | null) ?? []).map((id) => industryName(id, language)).join(", ") || oneLine(c.field);

  const transport = nodemailer.createTransport({
    host: "mail.privateemail.com",
    port: 465,
    secure: true,
    auth: { user: CONTACT_EMAIL, pass: process.env.SMTP_PASSWORD },
  });
  const send = (to: string | string[] | undefined, mail: Parameters<typeof siteEmail>[0]) =>
    to?.length
      ? transport.sendMail({
          from: { name: "Fidelis WorkForce", address: CONTACT_EMAIL },
          to,
          subject: oneLine(mail.title),
          ...siteEmail(mail),
        })
      : undefined;

  // Pentru noi: datele firmei, ca să o putem căuta după codul fiscal.
  async function tellUs(title: string, companyId: string, ad?: string, footer = "Verifică firma după codul fiscal, apoi aprob-o în Panoul admin, la Verificări.") {
    await notifyAdmin(title);
    const c = await company(companyId);
    await send(CONTACT_EMAIL, {
      title,
      sections: [{
        title: "FIRMA",
        heading: oneLine(c.name) || "-",
        rows: [
          { label: "Partita IVA / CUI", value: oneLine(c.vat) },
          { label: "Țară", value: countryName(oneLine(c.country), "ro") },
          { label: "Adresă", value: [c.address, c.postal_code, c.city].map(oneLine).filter(Boolean).join(", ") },
          { label: "Persoană de contact", value: oneLine(c.contact_person) },
          { label: "Telefon", value: oneLine(c.phone) },
          { label: "E-mail", value: (await emailOf(companyId)) ?? "" },
          { label: "Domenii", value: fieldsOf(c, "ro") },
          { label: "Anunț", value: oneLine(ad) },
        ],
      }],
      button: { href: ADMIN_URL, label: "Deschide panoul" },
      footer,
    });
  }

  if (body.action === "publish") {
    const c = await company(userId);
    if (!c.verified_at) await tellUs("Firmă de verificat: a publicat un anunț", userId, text(body.title));
    return;
  }

  if (body.action === "change_request") {
    return tellUs("O firmă cere să își schimbe datele", userId, "", "Mai sus sunt datele de acum. Cele noi le vezi, le accepți sau le refuzi în Panoul admin, la Cereri.");
  }

  if (body.action === "worker_change_request") {
    await notifyAdmin("Un muncitor cere să își schimbe datele");
    const w = await worker("user_id", userId);
    return send(CONTACT_EMAIL, {
      title: "Un muncitor cere să își schimbe datele",
      sections: [{
        title: "MUNCITORUL",
        heading: oneLine(w.full_name) || "-",
        rows: [
          { label: "E-mail", value: (await emailOf(userId)) ?? "" },
        ],
      }],
      button: { href: ADMIN_URL, label: "Deschide panoul" },
      footer: "Vezi ce vrea să schimbe, accepți sau le refuzi în Panoul admin, la Cereri.",
    });
  }

  if (body.action === "worker_change_answer") {
    const { data: change } = await server
      .from("worker_changes").select("worker_id, language, reason").eq("id", text(body.id)).single().throwOnError();
    const language = isLanguage(change.language) ? change.language : DEFAULT_LANGUAGE;
    const c = CHANGES[language];
    const m = { ...c.mail, ...c.worker.mail };
    const accepted = body.accept === true;
    const w = await worker("id", change.worker_id);
    await notifyPhones({ users: [w.user_id] }, (l) => {
      const texts = { ...CHANGES[l].mail, ...CHANGES[l].worker.mail };
      return { title: accepted ? texts.acceptedTitle : texts.refusedTitle, body: PUSH[l].open };
    }, "/muncitor#datele-mele", "modificare");
    return send(await emailOf(w.user_id), {
      language,
      title: accepted ? m.acceptedTitle : m.refusedTitle,
      intro: accepted ? m.acceptedText : m.refusedText,
      sections: [{ title: m.firm, heading: oneLine(w.full_name), rows: [{ label: c.reason, value: oneLine(change.reason) }] }],
      button: { href: WORKER_URL, label: m.button },
      footer: m.footer,
    });
  }

  if (body.action === "change_answer") {
    const { data: change } = await server
      .from("company_changes").select("company_id, language, reason").eq("id", text(body.id)).single().throwOnError();
    const language = isLanguage(change.language) ? change.language : DEFAULT_LANGUAGE;
    const c = CHANGES[language];
    const accepted = body.accept === true;
    await notifyPhones({ users: [change.company_id] }, (l) => ({
      title: accepted ? CHANGES[l].mail.acceptedTitle : CHANGES[l].mail.refusedTitle, body: PUSH[l].open,
    }), "/aziende#datele-firmei", "modificare");
    await send(await emailOf(change.company_id), {
      language,
      title: accepted ? c.mail.acceptedTitle : c.mail.refusedTitle,
      intro: accepted ? c.mail.acceptedText : c.mail.refusedText,
      sections: [{
        title: c.mail.firm,
        heading: oneLine((await company(change.company_id)).name),
        rows: [{ label: c.reason, value: oneLine(change.reason) }],
      }],
      button: { href: PROFILE_URL, label: c.mail.button },
      footer: c.mail.footer,
    });
    return;
  }

  if (body.action === "verify") {
    const id = text(body.id);
    await notifyPhones({ users: [id] }, (l) => ({ title: PARTNERS[l].mail.verifiedTitle, body: PUSH[l].open }), "/aziende", "verificare");
    const { data: ads } = await server
      .from("partner_ads").select("language").eq("company_id", id).is("removed_at", null)
      .order("created_at", { ascending: false }).limit(1);
    const { data: offer } = await server.rpc("company_offer", { p_company: id });
    const free = offer === "ready";
    const { data: account } = await server.auth.admin.getUserById(id);
    // Limba anunțului, apoi cea de la înscriere, apoi cea a țării.
    const country = oneLine((await company(id)).country).toLowerCase();
    const language =
      [ads?.[0]?.language, account.user?.user_metadata.language, country === "at" ? "de" : country].find(isLanguage) ?? DEFAULT_LANGUAGE;
    const m = PARTNERS[language].mail;
    const p = PLANS[language];
    await send(account.user?.email, {
      language,
      title: free ? p.mailTitle : m.verifiedTitle,
      intro: [p.mailFree(FREE_CONTACTS), free && p.mailText(PLAN_PRICES.premium), ads?.length && m.verifiedText].filter(Boolean).join(" "),
      sections: [],
      button: free ? { href: PLANS_URL, label: p.mailButton } : { href: ads?.length ? ACCOUNT_URL : STAFF_URL, label: p.mailButton },
      footer: m.footer,
    });
    return;
  }

  // Cererea nouă se găsește după anunț și firmă; cea la care s-a răspuns, după codul ei.
  let requester = userId;
  let adId = text(body.id);
  let requestLanguage: unknown;
  if (body.action === "answer") {
    const { data } = await server
      .from("partner_requests").select("ad_id, company_id, language").eq("id", text(body.id)).single().throwOnError();
    requester = data.company_id;
    adId = data.ad_id;
    requestLanguage = data.language;
  }
  const { data: ad } = await server
    .from("partner_ads").select("company_id, title, city, industry, language").eq("id", adId).single().throwOnError();

  if (body.action === "report") return tellUs("Anunț raportat", ad.company_id, ad.title);

  const wanted = body.action === "answer" ? requestLanguage : ad.language;
  const language = isLanguage(wanted) ? wanted : DEFAULT_LANGUAGE;
  const m = PARTNERS[language].mail;
  const button = { href: ACCOUNT_URL, label: m.button };

  if (body.action === "answer") {
    const accepted = body.accept === true;
    await notifyPhones({ partners: requester }, (l) => ({
      title: accepted ? PARTNERS[l].mail.acceptedTitle : PARTNERS[l].mail.refusedTitle, body: oneLine(ad.title).slice(0, 120),
    }), "/aziende#parteneriate", `cerere-${text(body.id)}`);
    await send(await partnerEmails(requester), {
      language,
      title: accepted ? m.acceptedTitle : m.refusedTitle,
      intro: accepted ? m.acceptedText : m.refusedText,
      sections: [{
        title: m.ad,
        heading: oneLine(ad.title),
        rows: [
          { label: m.industries, value: industryName(ad.industry, language) },
          { label: m.city, value: oneLine(ad.city) },
        ],
      }],
      button,
      footer: m.footer,
    });
    return;
  }

  // Cerere nouă: fără numele sau telefonul firmei care cere, până la acceptare.
  await notifyPhones({ partners: ad.company_id }, (l) => ({
    title: PARTNERS[l].mail.requestTitle, body: oneLine(ad.title).slice(0, 120),
  }), "/aziende#parteneriate", `anunt-${adId}`);
  // Firma fără abonament află doar că a fost contactată, nu și de cine.
  const { data: plan } = await server
    .from("subscriptions").select("company_id").eq("company_id", ad.company_id)
    .in("status", ["active", "trialing"]).maybeSingle().throwOnError();
  const c = await company(requester);
  if (!c.verified_at) await tellUs("Firmă de verificat: a trimis o cerere", requester);
  if (!plan) {
    await send(await partnerEmails(ad.company_id), {
      language,
      title: m.requestTitle,
      intro: m.requestLocked,
      sections: [{ title: m.ad, heading: oneLine(ad.title), rows: [] }],
      button: { href: PLANS_URL, label: PLANS[language].seePlans },
      footer: m.footer,
    });
    return;
  }
  await send(await partnerEmails(ad.company_id), {
    language,
    title: m.requestTitle,
    intro: m.requestText,
    sections: [
      { title: m.ad, heading: oneLine(ad.title), rows: [] },
      {
        title: m.firm,
        heading: c.verified_at ? PARTNERS[language].verified : PARTNERS[language].unverified,
        rows: [
          { label: m.industries, value: fieldsOf(c, language) },
          { label: m.city, value: oneLine(c.city) },
        ],
      },
    ],
    button,
    footer: m.footer,
  });
}
