"use client";

import Link from "next/link";
import { useState } from "react";
import { useAccount } from "../account";
import { CONTACT_EMAIL } from "../contact";
import { Dropdown } from "../dropdown";
import { useLanguage, useTexts } from "../i18n";
import { cardClass, inputClass, PageShell, primaryButton, secondaryButton } from "../ui";

type State = "idle" | "sending" | "sent" | "invalid" | "too_many" | "error";

export function ContactContent() {
  const t = useTexts();
  return (
    <PageShell width="max-w-2xl" homeLink>
      <div className="mb-8 text-center">
        <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-sm text-violet-200">
          {t.contactBadge}
        </span>
        <h1 className="mt-5 text-4xl font-bold leading-tight">{t.contactTitle}</h1>
        <p className="mt-3 text-slate-300">{t.contactIntro}</p>
      </div>

      <ContactForm />

      <p className="mt-5 text-center text-sm text-slate-300">
        {t.contactDirect} <ContactEmailLink />
      </p>
      <p className="mt-1 text-center text-sm text-slate-400">{t.contactReply}</p>
    </PageShell>
  );
}

// Formularul de contact; îl folosește și pagina firmei (cu „Firmă” deja aleasă).
export function ContactForm({ defaultWho = "" }: { defaultWho?: "" | "firma" | "personal" }) {
  const t = useTexts();
  const language = useLanguage();
  const [state, setState] = useState<State>("idle");
  const [who, setWho] = useState<string>(defaultWho);
  // Cine e conectat scrie ca firmă sau ca personal, după cont; nu mai alege.
  const account = useAccount();
  const fixedWho = account === "company" ? "firma" : account === "worker" ? "personal" : null;
  const sender = fixedWho ?? who;

  async function send(form: HTMLFormElement) {
    const data = new FormData(form);
    setState("sending");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...Object.fromEntries(data), who: sender, language }),
    }).catch(() => null);
    if (res?.ok) {
      form.reset();
      setWho(defaultWho);
      setState("sent");
    } else if (res?.status === 400) setState("invalid");
    else if (res?.status === 429) setState("too_many");
    else setState("error");
  }

  const emailLink = <ContactEmailLink />;

  return (
    <>
      {state === "sent" ? (
        <div className={`${cardClass} text-center`} role="status">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/20 text-emerald-300">
            <svg aria-hidden viewBox="0 0 24 24" className="size-8">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 className="mt-4 text-2xl font-bold">{t.formSentTitle}</h2>
          <p className="mt-2 text-slate-300">{t.formSentText}</p>
          <button type="button" onClick={() => setState("idle")} className={`${secondaryButton} mt-5`}>
            {t.formNewMessage}
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!sender) {
              setState("invalid");
              return;
            }
            send(e.currentTarget);
          }}
          className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur"
        >
          <input name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder={t.formName} className={inputClass} />
          <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder={t.formEmail} className={inputClass} />
          {!fixedWho && (
            <Dropdown
              label={t.formWho}
              placeholder={t.formWho}
              value={who}
              onChange={setWho}
              options={[
                { value: "firma", label: t.formWhoCompany },
                { value: "personal", label: t.formWhoWorker },
              ]}
            />
          )}
          <textarea name="message" required minLength={10} maxLength={5000} rows={6} placeholder={t.formMessage} className={`${inputClass} resize-y`} />
          {/* Câmp ascuns pentru roboți: oamenii nu îl văd și nu îl completează. */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
          <button type="submit" disabled={state === "sending"} className={primaryButton}>
            {state === "sending" ? t.formSending : t.formSend}
          </button>
          {state === "invalid" && <p className="text-center text-sm text-rose-300">{t.formInvalid}</p>}
          {state === "too_many" && <p className="text-center text-sm text-rose-300">{t.formTooMany}</p>}
          {state === "error" && (
            <p className="text-center text-sm text-rose-300">
              {t.formError}
              {emailLink}
            </p>
          )}
          <p className="text-center text-xs text-slate-400">
            {t.formPrivacy}{" "}
            <Link href="/privacy" className="underline">{t.privacyShort}</Link>
          </p>
        </form>
      )}
    </>
  );
}

function ContactEmailLink() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-sky-300 underline">
      {CONTACT_EMAIL}
    </a>
  );
}
