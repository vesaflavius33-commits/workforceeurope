"use client";

import { useEffect, useState } from "react";
import { useAccountPost } from "./change-request";
import { useLanguage, useTexts } from "./i18n";
import { PUSH } from "./i18n/push";
import { disablePush, enablePush, pushEndpoint, pushState, type PushState } from "./push-client";
import { cardClass } from "./ui";

// „Notificări”: se activează pe fiecare telefon sau calculator în parte.
export function Notifications({ role }: { role: "company" | "worker" | "admin" }) {
  const t = useTexts();
  const language = useLanguage();
  const p = PUSH[language];
  const post = useAccountPost();
  const [state, setState] = useState<PushState>("loading");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<"" | "failed" | "testSent" | "too_many">("");

  useEffect(() => {
    const check = () => document.visibilityState === "visible" && void pushState().then(setState);
    check();
    // Poate le-a permis sau le-a oprit între timp din setările telefonului.
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, []);

  const ask = async (body: Record<string, unknown>) =>
    (await post("/api/push", body))?.json().catch(() => null) as Promise<{ result?: string; key?: string } | null>;

  async function run(step: () => Promise<typeof message | void>) {
    setBusy(true);
    setMessage("");
    setMessage((await step()) ?? "");
    setBusy(false);
  }
  const enable = () => run(async () => {
    const next = await enablePush(language, async () => (await ask({ action: "key" }))?.key ?? null);
    if (next === "failed") return "failed";
    setState(next);
  });
  const disable = () => run(async () => {
    if (!(await disablePush())) return "failed";
    setState("off");
  });
  const test = () => run(async () => {
    const result = (await ask({ action: "test", endpoint: await pushEndpoint() }))?.result;
    return result === "ok" ? "testSent" : result === "too_many" ? "too_many" : "failed";
  });

  return (
    <section id="notificari" className={`${cardClass} mb-6 scroll-mt-4`}>
      <h2 className="section-title no-toggle">{p.menu}</h2>
      <p className="mt-4 text-slate-300">{p.intro[role]}</p>
      {state === "loading" && <p role="status" className="mt-4 text-slate-300">{t.loading}</p>}
      {state === "ios" && (
        <div className="mt-4 rounded-xl border border-sky-300/30 bg-sky-400/10 p-4 text-sm">
          <p className="font-semibold">{p.iosTitle}</p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5">
            {p.iosSteps.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </div>
      )}
      {(state === "old" || state === "denied") && (
        <p className="mt-4 rounded-xl border border-amber-200/40 bg-amber-200/10 p-4 text-sm text-amber-50">{state === "old" ? p.old : p.denied}</p>
      )}
      {state === "off" && (
        <button type="button" disabled={busy} onClick={enable} className="btn btn-primary mt-5 w-full px-5 py-3">{busy ? t.loading : p.enable}</button>
      )}
      {state === "on" && (
        <>
          <p role="status" className="mt-4 rounded-xl border border-emerald-300/30 bg-emerald-500/10 p-3 text-emerald-100">✓ {p.on}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button type="button" disabled={busy} onClick={test} className="btn btn-primary px-4 py-2.5">{p.sendTest}</button>
            <button type="button" disabled={busy} onClick={disable} className="btn btn-ghost px-4 py-2.5">{p.disable}</button>
          </div>
        </>
      )}
      {message && (
        <p role={message === "testSent" ? "status" : "alert"} className={`mt-3 text-sm ${message === "testSent" ? "text-emerald-200" : "text-rose-300"}`}>{p[message]}</p>
      )}
      <p className="mt-5 text-xs text-slate-400">{p.note}</p>
    </section>
  );
}
