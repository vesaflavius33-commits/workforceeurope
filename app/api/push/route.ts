import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { PUSH } from "../../i18n/push";
import { limiter } from "../guard";
import { pushKeys, sendPush, type Device } from "../push";

// „Notificări” din cont: cheia publică de care are nevoie browserul („key”) și o notificare de
// probă pe dispozitivul acesta („test”).

const tooMany = limiter(5);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.accessToken !== "string" || (body.action !== "key" && body.action !== "test")) {
    return NextResponse.json({ result: "invalid" }, { status: 400 });
  }
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data, error } = await db.auth.getUser(body.accessToken);
  if (error || !data.user) return NextResponse.json({ result: "failed" }, { status: 401 });
  try {
    if (body.action === "key") return NextResponse.json({ result: "ok", key: (await pushKeys()).public });
    if (tooMany(data.user.id)) return NextResponse.json({ result: "too_many" });
    const { data: devices } = await db
      .rpc("push_targets", { p_users: [data.user.id], p_partners: null, p_admins: false }).throwOnError();
    const mine = ((devices as Device[] | null) ?? []).filter((d) => d.endpoint === body.endpoint);
    const sent = await sendPush(mine, (language) => PUSH[language].test, "/", "proba");
    return NextResponse.json({ result: sent ? "ok" : "failed" });
  } catch (e) {
    console.error("push:", body.action, (e as { code?: string }).code ?? "failed");
    return NextResponse.json({ result: "failed" }, { status: 500 });
  }
}
