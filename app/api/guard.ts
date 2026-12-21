// Paza comună a rutelor de pe server.

const SITE = "https://www.fidelisworkforce.com";

// Unde se întoarce firma după plată: pe site-ul nostru sau pe calculatorul de lucru, nicăieri altundeva.
export function returnOrigin(request: Request) {
  const origin = request.headers.get("origin") ?? "";
  return /^http:\/\/localhost(:\d+)?$/.test(origin) ? origin : SITE;
}

export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";

// Cel mult `max` cereri în 10 minute pentru aceeași cheie (adresă sau cont).
export function limiter(max: number) {
  const recent = new Map<string, number[]>();
  return (key: string) => {
    const now = Date.now();
    // Cheile vechi nu se adună la nesfârșit în memorie.
    if (recent.size > 5_000) recent.clear();
    const times = (recent.get(key) ?? []).filter((t) => now - t < 10 * 60_000);
    if (times.length >= max) return true;
    recent.set(key, [...times, now]);
    return false;
  };
}
