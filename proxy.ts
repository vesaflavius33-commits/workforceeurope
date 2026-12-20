import { NextResponse, type NextRequest } from "next/server";
import { COUNTRY_LANGUAGE_COOKIE, languageForCountry } from "./app/languages";

// Spune browserului limba țării din care se deschide site-ul. Țara o dă Vercel, după adresa IP;
// nu o păstrăm nicăieri. Pe calculatorul de lucru lipsește și rămâne limba browserului.
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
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
