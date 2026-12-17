import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { CERTIFICATES_BUCKET } from "../../certificates";

// Linkuri temporare către atestate, pentru firmele cu acces la contact.
export async function POST(request: Request) {
  const { workerId, accessToken } = await request.json().catch(() => ({}));
  if (typeof workerId !== "string" || typeof accessToken !== "string") {
    return NextResponse.json({ error: "Cerere invalidă" }, { status: 400 });
  }

  // Cu tokenul firmei, baza de date decide dacă are acces.
  const asCompany = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
  );
  const { data: paths, error } = await asCompany.rpc("worker_certificate_paths", {
    w_id: workerId,
  });
  if (error || !paths?.length) {
    return NextResponse.json({ error: "Nu ai acces la atestate" }, { status: 403 });
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  const { data, error: signError } = await admin.storage
    .from(CERTIFICATES_BUCKET)
    .createSignedUrls(paths, 600);
  if (signError) {
    console.error("Certificate link error:", signError.message);
    return NextResponse.json({ error: "Eroare internă" }, { status: 500 });
  }
  return NextResponse.json({
    urls: data.flatMap((d) => (d.signedUrl ? [d.signedUrl] : [])),
  });
}
