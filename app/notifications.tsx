"use client";

import { useEffect, useState } from "react";
import { useLanguage, useTexts } from "./i18n";
import { PUSH } from "./i18n/push";
import { askPush, disablePush, enablePush, PUSH_CHANGED, pushEndpoint, pushKey, pushState, type PushState } from "./push-client";
import { cardClass } from "./ui";

// „Notificări”: se activează pe fiecare telefon sau calculator în parte.
export function Notifications({ role }: { role: "company" | "worker" | "admin" }) {
  const t = useTexts();
  const language = useLanguage();
  const p = PUSH[language];
  const [state, setState] = useState<PushState>("loading");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<"" | "failed" | "testSent" | "too_many">("");

  useEffect(() => {
    const check = () => document.visibilityState === "visible" && void pushState().then(setState);
    check();
    // Poate le-a permis sau le-a oprit între timp din setările telefonului.
    document.addEventListener("visibilitychange", check);
    window.addEventListener(PUSH_CHANGED, check);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener(PUSH_CHANGED, check);
    };
  }, []);

  async function run(step: () => Promise<typeof message | void>) {
    setBusy(true);
    setMessage("");
    setMessage((await step()) ?? "");
    setBusy(false);
  }
  const enable = () => run(async () => {
    const next = await enablePush(language, pushKey);
    if (next === "failed") return "failed";
    setState(next);
  });
  const disable = () => run(async () => {
    if (!(await disablePush())) return "failed";
    setState("off");
  });
  const test = () => run(async () => {
    const result = (await askPush({ action: "test", endpoint: await pushEndpoint() }))?.result;
    return result === "ok" ? "testSent" : result === "too_many" ? "too_many" : "failed";
  });

  return (
    <section id="notificari" className={`${cardClass} mb-6 scroll-mt-4`}>
      {/* La muncitor secțiunea este în bara de navigare, deci numele ei nu se mai repetă. */}
      <h2 className={role === "worker" ? "sr-only" : "section-title no-toggle"}>{p.menu}</h2>
      {role !== "worker" && <p className="mt-4 text-ink-soft">{p.intro[role]}</p>}
      {state === "loading" && <p role="status" className="mt-4 text-ink-soft">{t.loading}</p>}
      {state === "ios" && (
        <div className="mt-4 rounded-xl border border-petrol/40 bg-mint/40 p-4 text-sm">
          <p className="font-semibold">{p.iosTitle}</p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5">
            {p.iosSteps.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </div>
      )}
      {(state === "old" || state === "denied") && (
        <p className="mt-4 rounded-xl border border-amber-600/40 bg-sun/25 p-4 text-sm text-amber-950">{state === "old" ? p.old : p.denied}</p>
      )}
      {state === "off" && (
        <button type="button" disabled={busy} onClick={enable} className="btn btn-primary mt-5 w-full px-5 py-3">{busy ? t.loading : p.enable}</button>
      )}
      {state === "on" && (
        <>
          <p role="status" className="mt-4 rounded-xl border border-emerald-700/30 bg-emerald-600/10 p-3 text-emerald-800">✓ {p.on}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button type="button" disabled={busy} onClick={test} className="btn btn-primary px-4 py-2.5">{p.sendTest}</button>
            <button type="button" disabled={busy} onClick={disable} className="btn btn-ghost px-4 py-2.5">{p.disable}</button>
          </div>
        </>
      )}
      {message && (
        <p role={message === "testSent" ? "status" : "alert"} className={`mt-3 text-sm ${message === "testSent" ? "text-emerald-800" : "text-rose-800"}`}>{p[message]}</p>
      )}
      <p className="mt-5 text-xs text-ink-soft">{p.note}</p>
    </section>
  );
}
