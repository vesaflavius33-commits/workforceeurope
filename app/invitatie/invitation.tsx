"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Field } from "../field";
import { useLanguage, useTexts } from "../i18n";
import { TEAM } from "../i18n/team";
import { FIRST_PAGE } from "../account";
import { supabase } from "../supabase";
import { cardClass, inputClass, PageShell, primaryButton } from "../ui";

type Result = { result?: string; company?: string; email?: string };
type Problem = "gone" | "limit" | "taken" | "weak" | "failed";

const ask = (body: object): Promise<Result> =>
  fetch("/api/team", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((res) => res.json()).catch(() => ({}));

const problemOf = (result?: string): Problem =>
  result === "gone" || result === "limit" || result === "taken" || result === "weak" ? result : "failed";

// Colegul deschide linkul din e-mail: vede firma care l-a invitat și își alege parola.
export function Invitation() {
  const t = useTexts();
  const language = useLanguage();
  const team = TEAM[language];
  const [invitation, setInvitation] = useState<{ company: string; email: string } | null>(null);
  const [problem, setProblem] = useState<Problem | "">("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    ask({ action: "look", token: window.location.hash.slice(1) }).then((r) => {
      if (r.result === "ok") setInvitation({ company: r.company!, email: r.email! });
      else setProblem(problemOf(r.result));
    });
  }, []);

  async function accept(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    setBusy(true);
    setProblem("");
    const { result } = await ask({ action: "accept", token: window.location.hash.slice(1), password, language });
    if (result !== "ok") {
      setProblem(problemOf(result));
      setBusy(false);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: invitation!.email, password });
    if (error) setDone(true); // contul există; se conectează de pe pagina obișnuită
    else window.location.replace(FIRST_PAGE.company);
  }

  const text = problem && (problem === "failed" ? team.errors.failed : team.join[problem]);

  return (
    <PageShell width="max-w-md" wide>
      <div className="registration-page">
        <div className={cardClass}>
          {done ? (
            <div role="status" className="text-center">
              <p>{team.join.done}</p>
              <Link href="/login" className="btn btn-primary mt-5 w-full px-5 py-3">{team.join.login}</Link>
            </div>
          ) : !invitation ? (
            <p role={problem ? "alert" : "status"} className="text-center text-ink">{text || t.loading}</p>
          ) : (
            <form onSubmit={accept} className="wide-form grid gap-4">
              <h1 className="text-center text-2xl font-bold">{team.join.title}</h1>
              <p className="break-words text-center text-ink">{team.join.text(invitation.company)}</p>
              <Field label={team.join.email}>
                <input type="email" name="email" readOnly autoComplete="username" value={invitation.email} className={`${inputClass} opacity-80`} />
              </Field>
              <Field label={t.password} required>
                <input type="password" name="password" required minLength={8} maxLength={72} autoComplete="new-password" className={inputClass} />
              </Field>
              {text && <p role="alert" className="text-center text-sm text-rose-800">{text}</p>}
              <button type="submit" disabled={busy} className={primaryButton}>{busy ? team.join.busy : team.join.button}</button>
              <p className="text-center text-xs text-ink-soft">
                {team.join.consent}{" "}
                <Link href="/termini" target="_blank" className="underline">{t.termsShort}</Link> {team.join.and}{" "}
                <Link href="/privacy" target="_blank" className="underline">{t.privacyShort}</Link>.
              </p>
            </form>
          )}
        </div>
      </div>
    </PageShell>
  );
}
