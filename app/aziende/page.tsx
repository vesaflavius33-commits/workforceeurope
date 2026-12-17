"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { CONTACT_PRICE_RON, SUBSCRIPTION_PRICE_RON } from "../prices";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Worker = {
  id: string;
  field: string;
  city: string;
  experience_years: number;
  available: boolean;
};

type Contact = { worker_id: string; full_name: string; phone: string };

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-400 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/40";

const bgStyle = {
  backgroundImage:
    "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('/sfondo.jpg')",
};

function Logo() {
  return (
    <a href="/" className="text-xl font-bold tracking-tight">
      WorkForce
      <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
        Europe
      </span>
    </a>
  );
}

export default function Aziende() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [contacts, setContacts] = useState<Record<string, Contact>>({});
  const [filter, setFilter] = useState("");
  const [subStatus, setSubStatus] = useState<string | null>(null);

  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password });
    setStatus(
      error
        ? "Eroare: " + error.message
        : "Cont creat. Dacă ai primit un e-mail, confirmă-l, apoi autentifică-te."
    );
  }

  async function loadWorkers() {
    const { data, error } = await supabase.rpc("list_workers");
    if (error) {
      setStatus("Eroare: " + error.message);
      return;
    }
    const list = (data as Worker[]) ?? [];
    setWorkers(list);
    const [contactsRes, subRes] = await Promise.all([
      supabase.rpc("list_contacts"),
      supabase.rpc("my_subscription_status"),
    ]);
    if (contactsRes.error || subRes.error) {
      setStatus("Eroare la încărcarea contactelor. Reîncarcă pagina.");
      return;
    }
    const loaded: Record<string, Contact> = {};
    for (const c of contactsRes.data as Contact[]) loaded[c.worker_id] = c;
    setContacts(loaded);
    setSubStatus(subRes.data);
    const justSubscribed = new URLSearchParams(window.location.search).has(
      "subscribed"
    );
    if (justSubscribed && subRes.data !== "active") {
      setStatus("Abonamentul se activează. Reîncarcă pagina în câteva secunde.");
    }
  }

  async function signIn() {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setStatus("Eroare: " + error.message);
    } else {
      setStatus("");
      setLoggedIn(true);
      loadWorkers();
    }
  }
  async function signOut() {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setWorkers([]);
    setContacts({});
    setSubStatus(null);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setLoggedIn(true);
        loadWorkers();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function openStripe(path: string, body: Record<string, string>) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, accessToken: token }),
    });
    const json = await res.json().catch(() => ({}));
    if (json.url) {
      window.location.assign(json.url);
    } else {
      setStatus(json.error ?? "Eroare la plată.");
    }
  }

  if (!loggedIn) {
    return (
      <main
        className="min-h-screen bg-cover bg-center px-4 py-8 text-white"
        style={bgStyle}
      >
        <div className="mx-auto max-w-md">
          <header className="mb-10 flex items-center justify-between">
            <Logo />
            <a
              href="/"
              className="rounded-full bg-gradient-to-r from-violet-500 to-sky-500 px-5 py-2 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.03]"
            >
              Pentru muncitori
            </a>
          </header>

          <div className="mb-8 text-center">
            <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-sm text-violet-200">
              Pentru firme
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight">
              Găsește muncitorii{" "}
              <span className="bg-gradient-to-r from-violet-400 to-sky-400 bg-clip-text text-transparent">
                de care ai nevoie
              </span>
            </h1>
            <p className="mt-3 text-slate-300">
              Creează un cont sau autentifică-te ca să vezi candidații.
            </p>
          </div>

          <div className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
            <input
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
            <input
              type="password"
              placeholder="Parolă (minim 6 caractere)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
            <button
              onClick={signIn}
              className="rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.02]"
            >
              Autentifică-te
            </button>
            <button
              onClick={signUp}
              className="rounded-xl border border-white/20 px-4 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Creează cont
            </button>
            {status && (
              <p className="text-center text-sm text-rose-300">{status}</p>
            )}
          </div>

          <p className="mt-8 text-center text-sm text-slate-400">
            © WorkForceEurope ·{" "}
            <Link href="/privacy" className="underline">Confidențialitate</Link> ·{" "}
            <Link href="/termini" className="underline">Termeni</Link>
          </p>
        </div>
      </main>
    );
  }
  const subscribed = subStatus === "active" || subStatus === "trialing";
  const hasSubscription =
    subStatus !== null &&
    !["canceled", "incomplete_expired"].includes(subStatus);
  const shown = workers.filter((w) =>
    w.field.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <main
      className="min-h-screen bg-cover bg-center px-4 py-8 text-white"
      style={bgStyle}
    >
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 flex items-center justify-between">
          <Logo />
          <button
            onClick={signOut}
            className="rounded-full border border-white/20 px-4 py-1.5 text-sm transition hover:bg-white/10"
          >
            Ieși din cont
          </button>
        </header>

        <h1 className="mb-6 text-3xl font-bold">Muncitori disponibili</h1>

        <input
          placeholder="Caută după domeniu (ex: construcții)"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={inputClass + " mb-6"}
        />
        {status && <p className="mb-4 text-rose-300">{status}</p>}

        <div className="mb-6 rounded-2xl border border-violet-400/30 bg-violet-500/10 p-5 backdrop-blur">
          {hasSubscription ? (
            <>
              <p className="font-semibold">
                {subscribed
                  ? "Abonament activ: vezi toate contactele."
                  : "Plata abonamentului nu a reușit. Actualizează cardul."}
              </p>
              <button
                onClick={() => openStripe("/api/portal", {})}
                className="mt-3 rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
              >
                Gestionează abonamentul
              </button>
            </>
          ) : (
            <>
              <p className="font-semibold">
                Abonament lunar: {SUBSCRIPTION_PRICE_RON} RON / lună
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Contacte nelimitate cât timp abonamentul este activ. Se
                reînnoiește automat în fiecare lună și îl poți anula oricând.
              </p>
              <button
                onClick={() => openStripe("/api/checkout", { plan: "monthly" })}
                className="mt-3 rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-2 font-semibold text-white shadow-lg transition hover:scale-[1.02]"
              >
                Abonează-te
              </button>
            </>
          )}
        </div>

        <div className="grid gap-4">
          {shown.map((w) => (
            <div
              key={w.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-violet-500/20 px-3 py-1 text-sm font-semibold text-violet-200">
                  {w.field}
                </span>
                <span className="text-slate-300">{w.city}</span>
                <span className="text-slate-400">
                  · {w.experience_years} ani experiență
                </span>
              </div>
              <div className="mt-4">
                {contacts[w.id] ? (
                  <div className="rounded-xl bg-emerald-500/10 px-4 py-3 text-emerald-200">
                    <div className="font-semibold">{contacts[w.id].full_name}</div>
                    <div>{contacts[w.id].phone}</div>
                  </div>
                ) : (
                  <button
                    onClick={() => openStripe("/api/checkout", { workerId: w.id })}
                    className="rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-2 font-semibold text-white shadow-lg transition hover:scale-[1.02]"
                  >
                    Deblochează contactul ({CONTACT_PRICE_RON} RON)
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-slate-400">
          © WorkForceEurope ·{" "}
          <Link href="/privacy" className="underline">Confidențialitate</Link> ·{" "}
          <Link href="/termini" className="underline">Termeni</Link>
        </p>
      </div>
    </main>
  );
}