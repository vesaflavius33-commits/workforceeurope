import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "../../contact";

// O firmă abonată cere o persoană extracomunitară: trimitem direct un e-mail
// la contact@, cu datele firmei și ale persoanei, fără să mai deschidă alt program.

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

  const [companyRes, subRes, nonEuRes, workersRes, categoriesRes, certificatesRes] =
    await Promise.all([
      asCompany
        .from("companies")
        .select("name, city, phone, field, hiring_categories, hiring_details")
        .maybeSingle(),
      asCompany.rpc("my_subscription_status"),
      asCompany.rpc("non_eu_workers"),
      asCompany.rpc("list_workers"),
      asCompany.rpc("worker_categories"),
      asCompany.rpc("worker_certificates"),
    ]);
  if (subRes.data !== "active" && subRes.data !== "trialing") {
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

  const password = process.env.SMTP_PASSWORD;
  if (!password) return NextResponse.json({ error: "not_configured" }, { status: 503 });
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
        ? `de la ${worker.available_from}`
        : worker.start_type === "unavailable"
          ? "nu caută acum de lucru"
          : worker.start_type
            ? "imediat"
            : "-";

  try {
    await transport.sendMail({
      from: { name: "Fidelis WorkForce – cereri", address: CONTACT_EMAIL },
      to: CONTACT_EMAIL,
      // „Răspunde” scrie direct firmei.
      replyTo: user.email ? { name: oneLine(company?.name) || user.email, address: user.email } : undefined,
      subject: `Cerere personal extracomunitar: ${oneLine(worker.field)}, ${oneLine(worker.city)} – de la ${oneLine(company?.name) || user.email}`,
      text: [
        "O firmă abonată cere această persoană extracomunitară.",
        "",
        "PERSOANA",
        `Cod: ${worker.id}`,
        `Meserie: ${oneLine(worker.field)}`,
        `Categorie: ${oneLine(category)}`,
        `Oraș: ${oneLine(worker.city)}`,
        `Vârstă: ${worker.age ?? "-"}`,
        `Experiență: ${worker.experience_years} ani`,
        `Disponibil: ${availability}`,
        `Are contract acum: ${worker.employed ? "da" : "nu"}`,
        `Atestate: ${oneLine(certificates?.certificates) || "-"}${certificates?.files ? ` (${certificates.files} fișiere)` : ""}`,
        "",
        "FIRMA",
        `Nume: ${oneLine(company?.name) || "-"}`,
        `E-mail: ${user.email ?? "-"}`,
        `Telefon: ${oneLine(company?.phone) || "-"}`,
        `Oraș: ${oneLine(company?.city) || "-"}`,
        `Domeniu: ${oneLine(company?.field) || "-"}`,
        `Caută: ${oneLine(company?.hiring_categories) || "-"}`,
        `Detalii: ${oneLine(company?.hiring_details) || "-"}`,
        "",
        `Limba site-ului: ${oneLine(language) || "-"}`,
      ].join("\n"),
    });
  } catch (error) {
    // Doar codul refuzului (ex. EAUTH 535 = parola căsuței), fără datele firmei sau ale persoanei.
    const { code, responseCode } = error as { code?: string; responseCode?: number };
    const reason = [code, responseCode].filter(Boolean).join(" ") || "unknown";
    console.error("request-worker: send failed", reason);
    return NextResponse.json({ error: "send_failed", reason }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
