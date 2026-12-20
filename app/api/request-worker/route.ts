import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "../../contact";
import { countryName } from "../../vat";
import { industryName } from "../../industries";
import { ro } from "../../i18n/ro";
import { siteEmail } from "../email";
import { saveRequest } from "../save-request";

// O firmă abonată cere o persoană extracomunitară: păstrăm cererea în Panoul admin → Cereri
// și trimitem direct un e-mail la contact@, cu datele firmei și ale persoanei, fără să mai deschidă alt program.

type Worker = {
  id: string;
  field: string;
  city: string;
  experience_years: number;
  available: boolean;
  age: number | null;
  start_type?: string | null;
  notice_days?: number | null;
  available_from?: string | null;
  employed?: boolean | null;
};

// Cel mult 10 cereri în 10 minute de la aceeași firmă.
const recent = new Map<string, number[]>();
function tooMany(key: string) {
  const now = Date.now();
  const times = (recent.get(key) ?? []).filter((t) => now - t < 10 * 60_000);
  times.push(now);
  recent.set(key, times);
  return times.length > 10;
}

// „1 an”, „5 ani”, „34 de ani”.
const years = (n: number) => (n === 1 ? "1 an" : n % 100 >= 1 && n % 100 < 20 || n === 0 ? `${n} ani` : `${n} de ani`);

const categoryName = (key: string) => ro.categories[key as keyof typeof ro.categories]?.label ?? key.split(",").map((id) => industryName(id, "ro")).join(", ");

const oneLine = (v: unknown) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();

export async function POST(request: Request) {
  const { workerId, accessToken, language } = await request.json().catch(() => ({}));
  if (typeof workerId !== "string" || typeof accessToken !== "string") {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  // Cu tokenul firmei, baza de date arată doar ce are voie firma să vadă.
  const asCompany = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
  );
  const { data: userData, error: userError } = await asCompany.auth.getUser(accessToken);
  const user = userData?.user;
  if (userError || !user || user.user_metadata?.worker) {
    return NextResponse.json({ error: "not_company" }, { status: 401 });
  }
  if (tooMany(user.id)) return NextResponse.json({ error: "too_many" }, { status: 429 });

  // Un coleg cere în numele firmei lui; datele ei le citește serverul.
  const { data: companyId } = await asCompany.rpc("my_company");
  if (!companyId) return NextResponse.json({ error: "not_company" }, { status: 403 });
  const server = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

  const [companyRes, planRes, nonEuRes, workersRes, categoriesRes, certificatesRes] =
    await Promise.all([
      server
        .from("companies")
        .select("name, country, vat, address, postal_code, city, contact_person, phone, fields, field")
        .eq("company_id", companyId)
        .maybeSingle(),
      asCompany.rpc("my_plan"),
      asCompany.rpc("non_eu_workers"),
      asCompany.rpc("list_workers"),
      asCompany.rpc("worker_categories"),
      asCompany.rpc("worker_certificates"),
    ]);
  if (!planRes.data) {
    return NextResponse.json({ error: "not_subscribed" }, { status: 403 });
  }
  const nonEu = (nonEuRes.data as { worker_id: string }[] | null) ?? [];
  const worker = ((workersRes.data as Worker[] | null) ?? []).find((w) => w.id === workerId);
  if (!worker || !nonEu.some((r) => r.worker_id === workerId)) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const category =
    ((categoriesRes.data as { worker_id: string; category: string }[] | null) ?? []).find(
      (r) => r.worker_id === workerId
    )?.category ?? "-";
  const certificates =
    ((certificatesRes.data as { worker_id: string; certificates: string; files: number }[] | null) ?? []).find(
      (r) => r.worker_id === workerId
    );
  const company = companyRes.data;

  // Cine a cerut, pentru noi și pentru „Activitate” din contul firmei.
  const { data: team } = await asCompany.rpc("my_team");
  const colleague = team?.role === "member" ? oneLine(team.name) : "";
  const { error: logError } = await server.rpc("team_log_request", { p_user: user.id, p_company: companyId, p_worker: worker.id });
  if (logError) console.error("request-worker: log", logError.code);

  const saved = await saveRequest({
    kind: "non_eu",
    name: oneLine(company?.name),
    email: user.email ?? "",
    phone: oneLine(company?.phone),
    language: oneLine(language).slice(0, 5),
    company_id: company ? companyId : undefined,
    worker_id: worker.id,
    message: colleague ? `Cerere trimisă de ${colleague}, coleg în firmă.` : undefined,
  });

  const password = process.env.SMTP_PASSWORD;
  if (!password && !saved) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const transport = nodemailer.createTransport({
    host: "mail.privateemail.com",
    port: 465,
    secure: true,
    auth: { user: CONTACT_EMAIL, pass: password },
  });

  const availability =
    worker.start_type === "notice" && worker.notice_days
      ? `după un preaviz de ${worker.notice_days} zile`
      : worker.start_type === "date" && worker.available_from
        ? `de la ${worker.available_from.split("-").reverse().join(".")}`
        : worker.start_type === "unavailable"
          ? "nu caută acum de lucru"
          : worker.start_type
            ? "imediat"
            : "";

  const phone = oneLine(company?.phone);
  const { text, html } = siteEmail({
    title: "Cerere nouă: personal extracomunitar",
    sections: [
      {
        title: "PERSOANA CERUTĂ",
        heading: oneLine(worker.field) || "-",
        rows: [
          { label: "Categorie", value: oneLine(categoryName(category)) },
          { label: "Oraș", value: oneLine(worker.city) },
          { label: "Vârstă", value: worker.age == null ? "" : years(worker.age) },
          { label: "Experiență", value: years(worker.experience_years) },
          { label: "Disponibil", value: availability },
          { label: "Are contract acum", value: worker.employed ? "da" : "nu" },
          {
            label: "Atestate",
            value: certificates?.files
              ? `${oneLine(certificates.certificates)} (fișiere: ${certificates.files})`.trim()
              : oneLine(certificates?.certificates),
          },
          { label: "Cod", value: worker.id },
        ],
      },
      {
        title: "FIRMA CARE CERE",
        heading: oneLine(company?.name) || user.email || "-",
        rows: [
          { label: "Cerere trimisă de", value: colleague },
          { label: "Persoană de contact", value: oneLine(company?.contact_person) },
          { label: "Telefon", value: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` },
          { label: "E-mail", value: user.email ?? "", href: `mailto:${user.email}` },
          { label: "Partita IVA / CUI", value: oneLine(company?.vat) },
          { label: "Adresă", value: oneLine(company?.address) },
          { label: "Oraș", value: [oneLine(company?.postal_code), oneLine(company?.city)].filter(Boolean).join(" ") },
          { label: "Țară", value: countryName(oneLine(company?.country), "ro") },
          {
            label: "Domenii",
            value:
              ((company?.fields as string[] | null) ?? []).map((id) => oneLine(industryName(id, "ro"))).join("; ") ||
              oneLine(company?.field),
          },
        ],
      },
    ],
    button: user.email ? { href: `mailto:${user.email}`, label: "Scrie firmei" } : undefined,
    footer: `Cerere trimisă de pe site de o firmă cu abonament. Limba folosită de firmă: ${oneLine(language) || "-"}.${saved ? " O găsești și în Panoul admin, la Cereri." : ""}`,
  });

  try {
    await transport.sendMail({
      from: { name: "Fidelis WorkForce – cereri", address: CONTACT_EMAIL },
      to: CONTACT_EMAIL,
      // „Răspunde” scrie direct firmei.
      replyTo: user.email ? { name: oneLine(company?.name) || user.email, address: user.email } : undefined,
      subject: `Cerere personal extracomunitar: ${oneLine(worker.field)}, ${oneLine(worker.city)} – de la ${oneLine(company?.name) || user.email}`,
      text,
      html,
    });
  } catch (error) {
    // Doar codul refuzului (ex. EAUTH 535 = parola căsuței), fără datele firmei sau ale persoanei.
    const { code, responseCode } = error as { code?: string; responseCode?: number };
    const reason = [code, responseCode].filter(Boolean).join(" ") || "unknown";
    console.error("request-worker: send failed", reason);
    // Cererea este deja în panou, deci nu s-a pierdut.
    if (!saved) return NextResponse.json({ error: "send_failed", reason }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
