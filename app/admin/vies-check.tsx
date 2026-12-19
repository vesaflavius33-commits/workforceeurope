"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";

type Answer = {
  status: "valid" | "invalid" | "outside" | "missing" | "unavailable";
  name?: string;
  address?: string;
};
// Răspunsurile bune se țin minte cât e deschisă pagina, ca să nu întrebăm registrul de două ori.
const answers = new Map<string, Answer>();

// Cuvintele numelui, fără forma juridică și fără semne: „S.R.L.” și „SRL” nu contează.
function words(name: string) {
  const plain = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[.']/g, "");
  const legal = ["srl", "srls", "spa", "sa", "sas", "snc", "sc", "sl", "gmbh", "ag", "kg", "ug", "ltd", "sarl", "bv", "nv", "doo", "ood", "eood", "kft", "pfa", "di", "e", "co"];
  return plain.split(/[^a-z0-9]+/).filter((w) => w && !legal.includes(w)).sort().join(" ");
}

const box = "mt-3 rounded-xl border p-3 text-sm";

// Ce scrie în registrul european despre firmă, direct în caseta ei.
// Cu `change`, se caută codul nou din cererea de modificare.
export function ViesCheck({ id, change, name, country, vat, auto }: { id: string; change?: string; name: string; country: string; vat: string; auto: boolean }) {
  const key = `${id} ${country} ${vat}`;
  const [answer, setAnswer] = useState<Answer | null>(() => answers.get(key) ?? null);
  const [busy, setBusy] = useState(false);

  const check = useCallback(async () => {
    setBusy(true);
    const { data } = await supabase.auth.getSession();
    const result: Answer = await fetch("/api/admin/vies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, change, accessToken: data.session?.access_token }),
    })
      .then(async (res) => (res.ok ? await res.json() : { status: "unavailable" }))
      .catch(() => ({ status: "unavailable" }));
    if (result.status !== "unavailable") answers.set(key, result);
    setAnswer(result);
    setBusy(false);
  }, [id, change, key]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- registrul se întreabă la deschidere
    if (auto && !answers.has(key)) check();
  }, [auto, key, check]);

  const again = (label: string) => (
    <button type="button" disabled={busy} onClick={check} className="btn btn-ghost mt-2 w-full px-3 py-2 text-sm">{label}</button>
  );
  if (busy) return <p role="status" className={`${box} border-white/10 bg-black/20 text-slate-300`}>Caut în registrul european…</p>;
  if (!answer) return again("Caută în registrul european");

  if (answer.status === "valid") {
    const same = !!answer.name && words(answer.name) === words(name);
    return (
      <div className={`${box} border-emerald-300/30 bg-emerald-500/10`}>
        <p className="font-semibold text-emerald-200">✓ Codul există în registrul european</p>
        {answer.name ? (
          <>
            <p className="mt-1 break-words font-semibold">{answer.name}</p>
            {answer.address && <p className="break-words text-slate-200">{answer.address}</p>}
            <p className={`mt-2 ${same ? "text-emerald-200" : "text-amber-200"}`}>
              {same ? "✓ Numele este același. Compară și adresa." : "⚠ Numele nu este scris la fel. Compară-l cu cel de mai sus."}
            </p>
          </>
        ) : (
          <p className="mt-1 text-slate-200">Țara aceasta nu arată numele firmei. Compară datele cu un document de la firmă.</p>
        )}
      </div>
    );
  }
  return (
    <div className={`${box} border-amber-200/40 bg-amber-200/10 text-amber-50`}>
      {answer.status === "invalid" && (
        <>
          <p className="font-semibold">⚠ Codul nu apare în registrul european</p>
          <p className="mt-1">
            Nu înseamnă sigur că e fals: firmele care lucrează doar în țara lor pot lipsi de acolo.{" "}
            {country === "IT" ? (
              <a href="https://telematici.agenziaentrate.gov.it/VerificaPIVA/Scegli.do?parameter=verificaPiva" target="_blank" rel="noreferrer" className="underline">
                Verifică la Agenzia delle Entrate
              </a>
            ) : (
              "Cere firmei un document de înregistrare."
            )}
          </p>
        </>
      )}
      {answer.status === "outside" && <p>Țara aceasta nu este în registrul european. Cere firmei un document de înregistrare.</p>}
      {answer.status === "missing" && <p>Firma nu are codul fiscal completat. Cere-l prin e-mail înainte să o aprobi.</p>}
      {answer.status === "unavailable" && (
        <>
          <p>Registrul nu răspunde acum.</p>
          {again("Încearcă din nou")}
        </>
      )}
    </div>
  );
}
