"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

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

type Contact = { full_name: string; phone: string };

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
    const loaded: Record<string, Contact> = {};
    for (const w of list) {
      const { data: c } = await supabase.rpc("get_worker_contact", {
        w_id: w.id,
      });
      if (c && (c as Contact[]).length > 0) {
        loaded[w.id] = (c as Contact[])[0];
      }
    }
    setContacts(loaded);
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

  async function signOut()