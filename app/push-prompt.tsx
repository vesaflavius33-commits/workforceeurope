"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useHash } from "./account";
import { useLanguage, usePublicLink, useTexts } from "./i18n";
import { PUSH } from "./i18n/push";
import { enablePush, pushComesBack, pushKey, pushState } from "./push-client";

// Propune notificările după intrarea în cont. Întrebarea telefonului vine abia după apăsarea
// butonului: iPhone nu o arată altfel, iar un „Blochează” nu se mai poate întoarce de pe site.
const KEY = "fidelis-push-prompt";
const AGAIN_AFTER = 7 * 24 * 60 * 60_000;

// De două ori cel mult pe un dispozitiv: la intrare și încă o dată după 7 zile.
// Se numără când apare, nu când e închisă: și cine o lasă așa a văzut-o.
function mayAsk() {
  try {
    const { times = 0, at = 0 } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return times === 0 || (times === 1 && Date.now() - at > AGAIN_AFTER);
  } catch {
    return false;
  }
}
function remember() {
  try {
    const { times = 0 } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    localStorage.setItem(KEY, JSON.stringify({ times: times + 1, at: Date.now() }));
  } catch {}
}

export function PushPrompt({ admin }: { admin: boolean }) {
  const t = useTexts();
  const language = useLanguage();
  const p = PUSH[language];
  const pathname = usePathname();
  const link = usePublicLink();
  const hash = useHash();
  const [view, setView] = useState<"hidden" | "ask" | "ios" | "done">("hidden");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let left = false;
    // Întâi se vede pagina, apoi întrebarea.
    const timer = setTimeout(async () => {
      if (!mayAsk() || (await pushComesBack())) return;
      const state = await pushState();
      if (!left && (state === "off" || state === "ios")) setView(state === "off" ? "ask" : "ios");
    }, 1_500);
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    if (view !== "done") return;
    const timer = setTimeout(() => setView("hidden"), 4_000);
    return () => clearTimeout(timer);
  }, [view]);

  // La „Notificări” se activează din pagină, iar la „Mesaje” ar sta peste locul unde se scrie.
  const here = [link("/"), "/aziende", "/muncitor", "/admin"].includes(pathname) && hash !== "notificari" && hash !== "mesaje";
  const shown = view !== "hidden" && here;
  // O dată pentru fiecare apariție, chiar dacă trece prin alte secțiuni între timp.
  const counted = useRef(false);
  useEffect(() => {
    if (!shown || counted.current) return;
    counted.current = true;
    remember();
  }, [shown]);
  if (!shown) return null;

  async function enable() {
    setBusy(true);
    setFailed(false);
    const next = await enablePush(language, pushKey);
    setBusy(false);
    if (next === "on") return setView("done");
    if (next === "failed") return setFailed(true);
    // A refuzat sau a închis întrebarea telefonului.
    setView("hidden");
  }

  return (
    <section
      aria-label={p.menu}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto max-h-[80dvh] max-w-md overflow-y-auto rounded-2xl border border-sky-300/30 bg-slate-950 p-5 text-white shadow-2xl shadow-black lg:left-auto lg:right-6 lg:mx-0"
    >
      {view === "done" ? (
        <p role="status" className="text-emerald-100">✓ {p.on}</p>
      ) : (
        <>
          <h2 className="text-lg font-semibold leading-snug">{admin ? p.askAdmin : p.ask}</h2>
          {view === "ios" && (
            <div className="mt-2 text-sm text-slate-200">
              <p>{p.iosTitle}</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                {p.iosSteps.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </div>
          )}
          {view === "ask" && <p className="mt-1 text-sm text-slate-300">{p.askNote}</p>}
          {failed && <p role="alert" className="mt-2 text-sm text-rose-300">{p.failed}</p>}
          <div className="mt-4 grid gap-2">
            {view === "ask" && (
              <button type="button" disabled={busy} onClick={enable} className="btn btn-primary px-4 py-2.5">{busy ? t.loading : p.enable}</button>
            )}
            <button type="button" disabled={busy} onClick={() => setView("hidden")} className="btn btn-ghost px-4 py-2.5">{view === "ios" ? p.understood : p.notNow}</button>
          </div>
        </>
      )}
    </section>
  );
}
