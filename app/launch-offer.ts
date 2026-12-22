// Spune paginii, încă de la pregătirea ei pe server, dacă promoția e pornită. Așa reclama vine odată
// cu pagina și nu mai împinge conținutul în jos. Browserul verifică oricum starea curentă.
export async function launchOfferOpen(): Promise<boolean> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return false;
    const res = await fetch(`${url}/rest/v1/rpc/launch_offer_open`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(5000),
    });
    return res.ok && (await res.json()) === true;
  } catch {
    return false;
  }
}
