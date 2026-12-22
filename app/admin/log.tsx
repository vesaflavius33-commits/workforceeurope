"use client";

import { useCallback, useEffect, useState } from "react";
import { ro, type CategoryKey } from "../i18n/ro";
import { industryName } from "../industries";
import { supabase } from "../supabase";
import { cardClass } from "../ui";
import { countryName } from "../vat";

// Jurnalul: ce s-a schimbat din panou, când și la cine. Se scrie în baza de date, nu de aici.
export type LogEntry = {
  action: "edit" | "block" | "unblock" | "verify" | "ad_kept" | "ad_removed" | "offer_on" | "change_refused" | "offer_off";
  kind: "company" | "worker";
  name: string;
  details: Record<string, unknown>;
  at: string;
};

const ACTIONS: Record<LogEntry["action"], string> = {
  edit: "Date corectate",
  block: "Blocat",
  unblock: "Deblocat",
  verify: "Firmă aprobată",
  change_refused: "Cerere de modificare, refuzată",
  ad_kept: "Anunț raportat, păstrat",
  ad_removed: "Anunț raportat, scos",
  offer_on: "Oferta de lansare, pornită",
  offer_off: "Oferta de lansare, oprită",
};

export const LABELS: Record<string, string> = {
  name: "Numele firmei",
  website: "Site web",
  country: "Țara",
  vat: "Partita IVA / CUI",
  address: "Adresa",
  postal_code: "Codul poștal",
  city: "Orașul",
  contact_person: "Persoana de contact",
  phone: "Telefonul",
  fields: "Domeniile",
  full_name: "Numele",
  birth_date: "Data nașterii",
  non_eu: "Cetățenia",
  category: "Categoria",
  field: "Meseria",
  experience_years: "Ani de experiență",
  certificates: "Atestatele",
  seats: "Conturi pentru colegi",
};

export const day = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T00:00` : iso).toLocaleDateString("ro-RO", { day: "numeric", month: "short", year: "numeric" });
const dayTime = (iso: string) =>
  new Date(iso).toLocaleString("ro-RO", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

// O valoare din baza de date, scrisă pe înțeles.
export function shown(key: string, value: unknown) {
  if (Array.isArray(value)) return value.map((id) => industryName(String(id), "ro")).join(", ") || "gol";
  if (key === "seats" && value === null) return "cât include abonamentul";
  if (key === "non_eu") return value ? "În afara UE" : "UE";
  if (value === null || value === undefined || value === "") return "gol";
  if (key === "country") return countryName(String(value), "ro");
  if (key === "category") return ro.categories[value as CategoryKey]?.label ?? String(value).split(",").map((id) => industryName(id, "ro")).join(", ");
  if (key === "birth_date") return day(String(value));
  return String(value);
}

export function LogRows({ rows, names = true }: { rows: LogEntry[]; names?: boolean }) {
  return (
    <ul className="divide-y divide-ink/15 text-sm">
      {rows.map((r, i) => (
        <li key={i} className="py-3">
          <div className="flex flex-wrap justify-between gap-x-4">
            <span className="min-w-0 break-words font-semibold">
              {ACTIONS[r.action] ?? r.action}
              {names && r.name && <span className="font-normal text-ink">: {r.name}</span>}
            </span>
            <span className="text-xs text-ink-soft">{dayTime(r.at)}</span>
          </div>
          {r.action === "edit" ? (
            <ul className="mt-1 grid gap-0.5 text-ink-soft">
              {Object.entries(r.details)
                // La firmă, „field” urmează singur primul domeniu.
                .filter(([key]) => r.kind === "worker" || key !== "field")
                .map(([key, value]) => {
                  const [before, after] = value as [unknown, unknown];
                  return (
                    <li key={key} className="break-words">
                      {LABELS[key] ?? key}: <s className="text-ink-soft">{shown(key, before)}</s> → {shown(key, after)}
                    </li>
                  );
                })}
            </ul>
          ) : (
            !!(r.details.reason || r.details.title) && (
              <p className="mt-1 break-words text-ink-soft">{String(r.details.reason ?? r.details.title)}</p>
            )
          )}
        </li>
      ))}
    </ul>
  );
}

export function Log() {
  const [rows, setRows] = useState<LogEntry[] | null>(null);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async (offset: number) => {
    const { data } = await supabase.rpc("admin_log_list", { p_offset: offset });
    setFailed(!data);
    if (!data) return;
    setTotal(data.total);
    setRows((old) => (offset && old ? [...old, ...data.rows] : data.rows));
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- jurnalul se cere la deschidere
    load(0);
  }, [load]);

  return (
    <section className={`${cardClass} mt-6`}>
      <h2 className="section-title no-toggle">Jurnal</h2>
      <p className="mt-3 text-sm text-ink-soft">Ce ai schimbat din panou. Se scrie singur și nu se poate modifica de aici.</p>
      {!rows && !failed && <p role="status" className="mt-4 text-ink-soft">Se încarcă…</p>}
      {rows?.length === 0 && <p className="mt-4 text-ink-soft">Încă nimic.</p>}
      {rows && <div className="mt-2"><LogRows rows={rows} /></div>}
      {failed && <p role="alert" className="mt-4 text-sm text-rose-800">Jurnalul nu s-a putut încărca. Verifică internetul.</p>}
      {(failed || (rows && rows.length < total)) && (
        <button type="button" onClick={() => load(rows?.length ?? 0)} className="btn btn-ghost mt-3 w-full px-4 py-2.5">
          {failed ? "Încearcă din nou" : "Arată mai multe"}
        </button>
      )}
    </section>
  );
}
