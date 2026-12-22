import { NextResponse, type NextRequest } from "next/server";
import { COUNTRY_LANGUAGE_COOKIE, languageForCountry } from "./app/languages";

// Spune browserului limba țării din care se deschide site-ul. Țara o dă Vercel, după adresa IP;
// nu o păstrăm nicăieri. Pe calculatorul de lucru lipsește și rămâne limba browserului.
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";
  let database = "http://localhost";
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      database = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin;
    } catch {}
  }
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src 'self' ${database} ${database.replace(/^http/, "ws")}`,
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", policy);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set("Content-Security-Policy", policy);

  const country = request.headers.get("x-vercel-ip-country");
  if (!country) return response;
  const language = languageForCountry(country, request.headers.get("accept-language") ?? "");
  if (request.cookies.get(COUNTRY_LANGUAGE_COOKIE)?.value !== language) {
    response.cookies.set(COUNTRY_LANGUAGE_COOKIE, language, { path: "/", sameSite: "lax" });
  }
  return response;
}

// Doar paginile: fără API, fișierele Next și imagini.
export const config = { matcher: "/((?!api/|_next/|.*\\.).*)" };
