"use client";

import type { AuthError } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import { cardClass, Icon, inputClass } from "../ui";
import { clockOffset } from "./totp";

// Codul de 6 cifre dintr-o aplicație de coduri (Google Authenticator și altele).
// Fiecare telefon legat este un „factor” în Supabase; oricare dintre ele deschide panoul.
type Phone = { id: string; name: string; since: string };
// Legarea începută se ține minte în fila aceasta: la reîncărcare rămâne același desen,
// ca să nu se adune în aplicație rânduri cu chei vechi.
const SETUP_KEY = "fidelis-phone-setup";
type Setup = { id: string; qr: string; secret: string; uri: string };

function codeMessage(error: AuthError | null) {
  if (!error) return "";
  if (error.name === "AuthRetryableFetchError" || error.status === 0) return "Nu este internet. Încearcă din nou.";
  if (error.code === "mfa_verification_failed") return "Codul nu este bun. Așteaptă următorul cod și încearcă din nou.";
  if (error.code === "over_request_rate_limit" || error.status === 429) return "Prea multe încercări. Așteaptă câteva minute.";
  if (error.code === "mfa_totp_enroll_not_enabled") return "Codurile de pe telefon sunt oprite în Supabase (Authentication → Multi-Factor).";
  console.error("MFA:", error.code);
  return "Nu a mers. Încearcă din nou.";
}

// La legare, spune de ce nu e bun codul.
async function whyWrong(secret: string, code: string) {
  const offset = await clockOffset(secret, code).catch(() => undefined);
  if (offset === undefined) return "";
  if (offset === null) {
    return "Codul este de la alt rând din aplicație. Șterge toate rândurile „Fidelis WorkForce”, scanează din nou desenul de pe această pagină și scrie codul rândului rămas.";
  }
  if (Math.abs(offset) <= 30) return "Codul tocmai s-a schimbat. Scrie-l pe cel care se vede acum în aplicație.";
  const minutes = Math.max(1, Math.round(Math.abs(offset) / 60));
  const size = minutes === 1 ? "un minut" : minutes < 20 ? `${minutes} minute` : `${minutes} de minute`;
  return `Cheia este bună, dar ceasul telefonului și cel al calculatorului diferă cu ${size}. Pornește ora automată pe amândouă, apoi scrie codul nou.`;
}

async function listPhones(): Promise<{ phones: Phone[]; pending: string[]; error: AuthError | null }> {
  const { data, error } = await supabase.auth.mfa.listFactors();
  const totp = (data?.all ?? []).filter((f) => f.factor_type === "totp");
  return {
    phones: totp
      .filter((f) => f.status === "verified")
      .map((f) => ({ id: f.id, name: f.friendly_name || "Telefon", since: f.created_at })),
    pending: totp.filter((f) => f.status !== "verified").map((f) => f.id),
    error,
  };
}

// Pornește legarea unui telefon nou. Încercările neterminate se șterg întâi.
async function startSetup(): Promise<{ setup: Setup | null; error: AuthError | null }> {
  const { phones, pending, error: listError } = await listPhones();
  if (listError) return { setup: null, error: listError };
  const saved = sessionStorage.getItem(SETUP_KEY);
  if (saved) {
    const setup = JSON.parse(saved) as Setup;
    if (pending.includes(setup.id)) return { setup, error: null };
  }
  for (const id of pending) await supabase.auth.mfa.unenroll({ factorId: id });
  let n = 1;
  while (phones.some((p) => p.name === `Telefon ${n}`)) n++;
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: `Telefon ${n}`,
    issuer: "Fidelis WorkForce",
  });
  // Desenul este foarte des: margini tăiate drept, ca să rămână clar la orice mărime.
  const qr = data?.totp.qr_code.replace("<svg ", '<svg shape-rendering="crispEdges" viewBox="0 0 231 231" ');
  if (!data || !qr) return { setup: null, error };
  const setup = { id: data.id, qr, secret: data.totp.secret, uri: data.totp.uri };
  sessionStorage.setItem(SETUP_KEY, JSON.stringify(setup));
  return { setup, error: null };
}

// Codul poate veni de pe oricare telefon legat: se încearcă pe rând.
async function checkCode(ids: string[], code: string) {
  let last: AuthError | null = null;
  for (const factorId of ids) {
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
    if (!error) return null;
    last = error;
    if (error.code !== "mfa_verification_failed") break;
  }
  return last;
}

function CodeForm({ ids, secret, button, onDone }: { ids: string[]; secret?: string; button: string; onDone: () => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const error = await checkCode(ids, code);
    const why = secret && error?.code === "mfa_verification_failed" ? await whyWrong(secret, code) : "";
    setBusy(false);
    if (!error) {
      sessionStorage.removeItem(SETUP_KEY); // cheia nu mai este necesară
      return onDone();
    }
    setCode("");
    setMessage(why || codeMessage(error));
  }

  return (
    <form onSubmit={submit} className="grid gap-3 text-center">
      <input
        inputMode="numeric"
        autoComplete="one-time-code"
        required
        pattern="[0-9]{6}"
        maxLength={6}
        title="6 cifre"
        aria-label="Codul de 6 cifre"
        placeholder="000000"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        className={`${inputClass} text-center text-2xl font-semibold tracking-[0.4em]`}
      />
      {message && <p role="alert" className="text-sm text-rose-300">{message}</p>}
      <button type="submit" disabled={busy} className="btn btn-primary px-5 py-3">{busy ? "Se verifică…" : button}</button>
    </form>
  );
}

function SetupSteps({ setup, button, onDone }: { setup: Setup; button: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="grid gap-4 text-sm text-slate-200">
      <p><strong>1.</strong> Instalează pe telefon aplicația <strong>Google Authenticator</strong> și deschide-o.</p>
      <p>
        <strong>2.</strong> În aplicație apasă <strong>„+”</strong>, apoi <strong>„Scanează un cod QR”</strong>.
        Nu merge cu camera obișnuită a telefonului.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- desen primit de la Supabase, nu un fișier al site-ului */}
      <img src={setup.qr} alt="Codul de scanat cu aplicația de pe telefon" width={231} height={231} className="mx-auto size-[231px] rounded-xl bg-white sm:size-[346px]" />
      <div className="grid gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-center">
        <p>Nu se scanează? În aplicație apasă „+”, apoi „Introdu o cheie de configurare”. Scrie orice nume și cheia aceasta:</p>
        <p className="select-all break-all rounded-lg bg-black/30 p-2 font-mono text-base">{setup.secret}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(setup.secret).then(() => setCopied(true), () => {})}
            className="btn btn-ghost px-3 py-2 text-sm"
          >
            {copied ? "✓ Copiată" : "Copiază cheia"}
          </button>
          {/* Pe telefon deschide direct aplicația de coduri, cu totul completat. */}
          <a href={setup.uri} className="btn btn-ghost px-3 py-2 text-sm">Deschide aplicația</a>
        </div>
        <p className="text-xs text-slate-400">Nu trimite nimănui cheia sau desenul.</p>
      </div>
      <p>
        <strong>3.</strong> Scrie cele 6 cifre care apar în aplicație. Trebuie să ai un singur rând „Fidelis WorkForce”.
      </p>
      <CodeForm ids={[setup.id]} secret={setup.secret} button={button} onDone={onDone} />
    </div>
  );
}

// După parolă: cere codul sau, prima dată, leagă telefonul.
export function PhoneCode({ onDone }: { onDone: () => void }) {
  const [phones, setPhones] = useState<Phone[] | null>(null);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let stopped = false;
    async function open() {
      const list = await listPhones();
      if (stopped) return;
      if (list.error) return setMessage(codeMessage(list.error));
      if (list.phones.length === 0) {
        const started = await startSetup();
        if (stopped) return;
        if (!started.setup) return setMessage(codeMessage(started.error));
        setSetup(started.setup);
      }
      setPhones(list.phones);
    }
    open();
    return () => {
      stopped = true;
    };
  }, []);

  return (
    <section className={`${cardClass} grid gap-4`}>
      <span className="silver mx-auto grid size-12 place-items-center rounded-xl [&_svg]:size-6"><Icon name="key" /></span>
      <h1 className="text-center text-xl font-bold">{setup ? "Leagă telefonul" : "Codul de pe telefon"}</h1>
      {message ? (
        <>
          <p role="alert" className="text-center text-sm text-rose-300">{message}</p>
          <button type="button" onClick={() => window.location.reload()} className="btn btn-ghost px-5 py-3">Încearcă din nou</button>
        </>
      ) : !phones ? (
        <p role="status" className="text-center text-slate-300">Se încarcă…</p>
      ) : setup ? (
        <>
          <p className="text-center text-sm text-slate-300">
            Panoul arată datele tuturor, de aceea cere și un cod de pe telefonul tău. Îl legi o singură dată.
          </p>
          <SetupSteps setup={setup} button="Leagă și intră" onDone={onDone} />
        </>
      ) : (
        <>
          <p className="text-center text-sm text-slate-300">Scrie cele 6 cifre din aplicația de coduri de pe telefonul tău.</p>
          <CodeForm ids={phones.map((p) => p.id)} button="Intră în panou" onDone={onDone} />
        </>
      )}
    </section>
  );
}

// În panou: telefoanele legate. Al doilea este rezerva, dacă primul se pierde.
export function Phones() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [removing, setRemoving] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const list = await listPhones();
    if (list.error) setMessage(codeMessage(list.error));
    else setPhones(list.phones);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- datele se cer la deschidere
    load();
  }, [load]);

  async function add() {
    setBusy(true);
    setMessage("");
    const started = await startSetup();
    setSetup(started.setup);
    setMessage(codeMessage(started.error));
    setBusy(false);
  }
  async function remove(id: string) {
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.mfa.unenroll({ factorId: id });
    setMessage(codeMessage(error));
    setRemoving("");
    await load();
    setBusy(false);
  }

  return (
    <section className={cardClass}>
      <h2 className="section-title no-toggle">Telefoane legate</h2>
      {phones.length === 1 && (
        <p className="mt-3 rounded-xl border border-amber-200/40 bg-amber-200/10 px-4 py-3 text-sm text-amber-50">
          Leagă și un al doilea telefon. Dacă îl pierzi pe primul, altfel nu mai poți intra în panou.
        </p>
      )}
      <ul className="mt-3 grid gap-2">
        {phones.map((phone) => (
          <li key={phone.id} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                <span className="block font-semibold">{phone.name}</span>
                <span className="text-slate-300">legat la {new Date(phone.since).toLocaleDateString("ro-RO")}</span>
              </span>
              {/* Ultimul telefon nu se scoate: panoul ar rămâne fără cod. */}
              {phones.length > 1 && removing !== phone.id && (
                <button type="button" onClick={() => setRemoving(phone.id)} className="btn btn-ghost px-4 py-2 text-sm">Scoate</button>
              )}
            </div>
            {removing === phone.id && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <p className="col-span-2">Codurile de pe acest telefon nu vor mai merge. Îl scoți?</p>
                <button type="button" onClick={() => setRemoving("")} className="btn btn-ghost px-3 py-2 text-sm">Renunță</button>
                <button type="button" disabled={busy} onClick={() => remove(phone.id)} className="btn btn-primary px-3 py-2 text-sm">Da, scoate</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {message && <p role="alert" className="mt-3 text-sm text-rose-300">{message}</p>}
      {setup ? (
        <div className="mx-auto mt-5 grid max-w-sm gap-3">
          <SetupSteps
            setup={setup}
            button="Leagă telefonul"
            onDone={() => {
              setSetup(null);
              load();
            }}
          />
          <button type="button" onClick={() => setSetup(null)} className="btn btn-ghost px-5 py-2.5 text-sm">Renunță</button>
        </div>
      ) : (
        <button type="button" disabled={busy} onClick={add} className="btn btn-ghost mt-4 w-full px-5 py-3 sm:w-auto">Leagă încă un telefon</button>
      )}
    </section>
  );
}
