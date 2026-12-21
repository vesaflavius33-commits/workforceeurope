import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "../../contact";
import { clientIp, limiter } from "../guard";
import { saveRequest } from "../save-request";

// Formularul de pe pagina Contact: mesajul se păstrează în Panoul admin → Cereri
// și ajunge în căsuța contact@ de pe Namecheap.
// Parola căsuței stă doar în Vercel, în variabila SMTP_PASSWORD.

const WHO = { firma: "o firmă", personal: "cineva care caută de lucru" } as const;

// Cel mult 5 mesaje în 10 minute de la aceeași adresă, împotriva spamului.
const tooMany = limiter(5);

// Fără rânduri noi în nume, ca să nu se poată strecura alte câmpuri în mail.
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = oneLine(String(body.name ?? ""));
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();
  const who = body.who === "firma" || body.who === "personal" ? body.who : null;

  // Câmpul ascuns: doar roboții îl completează. Le spunem că a mers, dar nu trimitem nimic.
  if (body.website) return NextResponse.json({ ok: true });

  if (
    name.length < 2 || name.length > 100 ||
    email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    message.length < 10 || message.length > 5000 ||
    !who
  ) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  if (tooMany(clientIp(request))) return NextResponse.json({ error: "too_many" }, { status: 429 });

  const language = oneLine(String(body.language ?? "")).slice(0, 5);
  const saved = await saveRequest({ kind: "contact", name, email, who, language, message });

  const password = process.env.SMTP_PASSWORD;
  if (!password && !saved) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const transport = nodemailer.createTransport({
    host: "mail.privateemail.com",
    port: 465,
    secure: true,
    auth: { user: CONTACT_EMAIL, pass: password },
  });

  try {
    await transport.sendMail({
      from: { name: "Fidelis WorkForce – formular", address: CONTACT_EMAIL },
      to: CONTACT_EMAIL,
      // „Răspunde” din căsuța de mail scrie direct persoanei care a trimis mesajul.
      replyTo: { name, address: email },
      subject: `Mesaj nou de la ${WHO[who as keyof typeof WHO]}: ${name}`,
      text: [
        `Nume: ${name}`,
        `Email: ${email}`,
        `Cine scrie: ${WHO[who as keyof typeof WHO]}`,
        `Limba site-ului: ${language || "-"}`,
        "",
        message,
        ...(saved ? ["", "Îl găsești și în Panoul admin, la Cereri: https://www.fidelisworkforce.com/admin"] : []),
      ].join("\n"),
    });
  } catch (error) {
    const { code, responseCode } = error as { code?: string; responseCode?: number };
    console.error("contact: send failed", [code, responseCode].filter(Boolean).join(" ") || "unknown");
    // Mesajul este deja în panou, deci nu s-a pierdut.
    if (!saved) return NextResponse.json({ error: "send_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
