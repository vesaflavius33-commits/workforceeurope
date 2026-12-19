// E-mailurile site-ului: aceleași rânduri, o dată frumos aranjate (HTML) și o dată ca text simplu.
// Stilurile stau pe fiecare element, pentru că programele de e-mail ignoră foile de stil.

type Row = { label: string; value: string; href?: string };
type Section = { title: string; heading: string; rows: Row[] };

// Datele vin de la utilizatori: nu au voie să devină cod în e-mail.
const escape = (v: string) =>
  v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function sectionHtml({ title, heading, rows }: Section) {
  const lines = rows
    .map(
      ({ label, value, href }) => `<tr>
<td width="38%" style="padding:9px 12px 9px 0;border-top:1px solid #e2e8f0;color:#64748b;font-size:14px;vertical-align:top">${escape(label)}</td>
<td style="padding:9px 0;border-top:1px solid #e2e8f0;color:#0f172a;font-size:15px;font-weight:600;vertical-align:top;word-break:break-word">${
        href ? `<a href="${escape(href)}" style="color:#2563eb">${escape(value)}</a>` : escape(value)
      }</td>
</tr>`
    )
    .join("");
  return `<tr><td style="padding:22px 24px 6px">
<div style="color:#7c3aed;font-size:12px;font-weight:700;letter-spacing:1px">${escape(title)}</div>
<div style="margin:4px 0 12px;color:#0f172a;font-size:20px;font-weight:700">${escape(heading)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${lines}</table>
</td></tr>`;
}

export function siteEmail({
  title,
  intro = "",
  sections,
  button: action,
  footer,
  language = "ro",
}: {
  title: string;
  intro?: string;
  sections: Section[];
  button?: { href: string; label: string };
  footer: string;
  language?: string;
}) {
  // Rândurile necompletate nu se mai arată.
  const filled = sections.map((s) => ({ ...s, rows: s.rows.filter((r) => r.value) }));

  const text = [
    title,
    ...(intro ? ["", intro] : []),
    ...filled.flatMap((s) => ["", `${s.title}: ${s.heading}`, ...s.rows.map((r) => `${r.label}: ${r.value}`)]),
    ...(action ? ["", `${action.label}: ${action.href.replace("mailto:", "")}`] : []),
    "",
    footer,
  ].join("\n");

  const button = action
    ? `<tr><td align="center" style="padding:20px 24px 4px"><a href="${escape(action.href)}" style="display:inline-block;background:#4f46e5;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none;padding:13px 28px;border-radius:999px">${escape(action.label)}</a></td></tr>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#eef2f7">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f7"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;font-family:Arial,Helvetica,sans-serif">
<tr><td bgcolor="#0b1226" style="background:#0b1226;border-radius:14px 14px 0 0;padding:20px 24px">
<div style="color:#e9d9b6;font-size:15px;font-weight:700">Fidelis WorkForce</div>
<div style="margin-top:6px;color:#ffffff;font-size:20px;font-weight:700">${escape(title)}</div>
</td></tr>
${intro ? `<tr><td style="padding:20px 24px 0;color:#0f172a;font-size:15px;line-height:1.55">${escape(intro)}</td></tr>` : ""}
${filled.map(sectionHtml).join("\n")}
${button}
<tr><td style="padding:18px 24px 22px;color:#64748b;font-size:12px;line-height:1.5">${escape(footer)}</td></tr>
</table>
</td></tr></table>
</body></html>`;

  return { text, html };
}
