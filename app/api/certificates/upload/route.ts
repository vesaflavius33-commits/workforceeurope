import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { CERTIFICATES_BUCKET, FILE_EXTENSIONS, MAX_FILES } from "../../../certificates";

// Dă câte o adresă de încărcare, valabilă o singură dată, pentru fiecare fișier.
export async function POST(request: Request) {
  const { types } = await request.json().catch(() => ({}));
  if (
    !Array.isArray(types) ||
    types.length < 1 ||
    types.length > MAX_FILES ||
    !types.every((t) => typeof t === "string" && Object.hasOwn(FILE_EXTENSIONS, t))
  ) {
    return NextResponse.json({ error: "Fișiere invalide" }, { status: 400 });
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  const folder = randomUUID();
  const uploads = [];
  for (const [i, type] of (types as string[]).entries()) {
    const { data, error } = await admin.storage
      .from(CERTIFICATES_BUCKET)
      .createSignedUploadUrl(`${folder}/${i}.${FILE_EXTENSIONS[type]}`);
    if (error) {
      console.error("Certificate upload error:", error.message);
      return NextResponse.json({ error: "Eroare la încărcare" }, { status: 500 });
    }
    uploads.push({ path: data.path, token: data.token });
  }
  return NextResponse.json({ uploads });
}
