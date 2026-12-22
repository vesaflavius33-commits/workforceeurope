"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { availabilityColor, availabilityText, birthDateLimits, type Availability } from "../availability";
import { AvailabilityDot } from "../availability-dot";
import { Dropdown } from "../dropdown";
import { capitalize, Field, PHONE_PATTERN, TextInput } from "../field";
import { ro } from "../i18n/ro";
import { IndustryPicker } from "../industry-picker";
import { PLANS } from "../i18n/plans";
import { industryName, MAX_WORKER_INDUSTRIES, splitIndustries } from "../industries";
import type { Plan } from "../prices";
import { supabase } from "../supabase";
import { cardClass, inputClass } from "../ui";
import { cleanVat, COUNTRIES, countryName, validVat } from "../vat";
import { day, LABELS, LogRows, shown, type LogEntry } from "./log";
import { ViesCheck } from "./vies-check";

// Firmele și muncitorii, pentru administrator. Cine ce are voie hotărăște baza de date
// (supabase/panou-firme-muncitori.sql).
type Kind = "company" | "worker";

type Row = {
  id: string; name: string; city: string; fields: string[] | null; field: string; created_at: string;
  test: boolean; verified: boolean | null; subscription: string | null; non_eu: boolean | null;
  start_type: Availability["start_type"]; blocked: boolean;
};

type Account = {
  id: string; email: string | null; last_sign_in: string | null; created_at: string; admin: boolean;
  block: { reason: string; at: string } | null; history: LogEntry[];
};
type Company = Account & {
  name: string; country: string; vat: string; address: string; postal_code: string; city: string;
  contact_person: string; phone: string; fields: string[]; field: string;
  verified: boolean; subscription: string | null; plan: Plan | null; trial_end: string | null; cancel_at: string | null; ads: string[];
};
type Worker = Account & Availability & {
  full_name: string; phone: string; city: string; birth_date: string | null; non_eu: boolean;
  category: string; field: string; experience_years: number | null; certificates: string; files: number;
};

const TEXTS = {
  company: {
    title: "Firme",
    search: "Nume, oraș, telefon, e-mail sau cod fiscal",
    filters: [["", "Toate firmele"], ["unverified", "Neaprobate"], ["verified", "Aprobate"], ["subscribed", "Cu abonament activ"], ["blocked", "Blocate"]],
    block: "Firma nu se mai poate conecta, colegii ei nu mai au acces, anunțurile ei dispar, iar cererile ei fără răspuns se închid. Datele nu se șterg.",
  },
  worker: {
    title: "Muncitori",
    search: "Nume, meserie, oraș, telefon sau e-mail",
    filters: [["", "Toți muncitorii"], ["non_eu", "Din afara UE"], ["unavailable", "Indisponibili"], ["blocked", "Blocați"]],
    block: "Muncitorul nu se mai poate conecta și nicio firmă nu îl mai vede. Datele nu se șterg.",
  },
} as const;

const SUBSCRIPTIONS: Record<string, string> = {
  active: "Activ", trialing: "În lunile gratuite", past_due: "Neplătit", unpaid: "Neplătit", canceled: "Oprit",
};
const isActive = (status: string | null) => status === "active" || status === "trialing";
const FAILED = "Nu a mers. Verifică internetul și încearcă din nou.";
const GONE = "Între timp s-a schimbat ceva. Am încărcat datele din nou.";

// Aprobarea trece prin server, care trimite și e-mailul către firmă.
export const verifyCompany = (id: string) => postAsAdmin({ action: "verify", id });

export async function postAsAdmin(body: Record<string, unknown>): Promise<string | undefined> {
  const { data } = await supabase.auth.getSession(); // reînnoiește singură o sesiune expirată
  const res = await fetch("/api/partners", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, accessToken: data.session?.access_token }),
  });
  return (await res.json()).result;
}

function Tag({ tone = "plain", children }: { tone?: "plain" | "good" | "warn" | "bad"; children: React.ReactNode }) {
  const color = {
    plain: "border-ink/15 text-ink",
    good: "border-emerald-700/30 bg-emerald-600/10 text-emerald-800",
    warn: "border-amber-600/40 bg-sun/25 text-amber-950",
    bad: "border-rose-600/40 bg-rose-500/15 text-rose-800",
  }[tone];
  return <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${color}`}>{children}</span>;
}

export function People({ kind, initialId, onChanged }: { kind: Kind; initialId?: string; onChanged: () => void }) {
  const t = TEXTS[kind];
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [test, setTest] = useState(false);
  const [list, setList] = useState<{ total: number; rows: Row[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<string | null>(initialId ?? null);
  const last = useRef(0);

  const load = useCallback(async (offset: number) => {
    const turn = ++last.current;
    const { data } = await supabase.rpc("admin_people", {
      p_kind: kind, p_search: search, p_filter: filter, p_test: test, p_offset: offset,
    });
    if (turn !== last.current) return; // între timp s-a căutat altceva
    setFailed(!data);
    if (data) setList((old) => (offset && old ? { total: data.total, rows: [...old.rows, ...data.rows] } : data));
  }, [kind, search, filter, test]);

  // Așteaptă puțin, ca să nu caute la fiecare literă.
  useEffect(() => {
    const timer = setTimeout(() => load(0), 300);
    return () => clearTimeout(timer);
  }, [load]);

  if (openId) {
    return (
      <Card
        key={openId}
        kind={kind}
        id={openId}
        onBack={() => {
          setOpenId(null);
          load(0);
        }}
        onChanged={onChanged}
      />
    );
  }

  return (
    <section className={`${cardClass} mt-6`}>
      <h2 className="section-title no-toggle">{t.title}{list ? ` (${list.total.toLocaleString("ro-RO")})` : ""}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-[3fr_2fr]">
        <input
          type="search"
          autoComplete="off"
          value={search}
          maxLength={100}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.search}
          aria-label={`Caută: ${t.search}`}
          className={inputClass}
        />
        <Dropdown label="Arată" value={filter} onChange={setFilter} options={t.filters.map(([value, label]) => ({ value, label }))} />
      </div>
      <label className="mt-3 flex w-fit items-center gap-2 text-sm text-ink-soft">
        <input type="checkbox" checked={test} onChange={(e) => setTest(e.target.checked)} className="size-4" />
        Arată și conturile TEST
      </label>

      {!list && !failed && <p role="status" className="mt-5 text-ink-soft">Se încarcă…</p>}
      {list?.rows.length === 0 && <p role="status" className="mt-5 text-ink-soft">Nu am găsit nimic.</p>}
      <ul className="mt-5 grid gap-2 md:grid-cols-2">
        {list?.rows.map((r) => (
          <li key={r.id} className="min-w-0">
            <button
              type="button"
              onClick={() => setOpenId(r.id)}
              className="h-full w-full min-w-0 rounded-xl border border-ink/15 bg-cream px-4 py-3 text-left transition hover:border-petrol/40 hover:bg-ink/10"
            >
              <span className="block break-words font-semibold">{r.name}</span>
              <span className="block break-words text-sm text-ink-soft">
                {[r.fields?.map((f) => industryName(f, "ro")).join(", ") || r.field, r.city].filter(Boolean).join(" · ")}
              </span>
              <span className="mt-2 flex flex-wrap items-center gap-1.5">
                {r.blocked && <Tag tone="bad">{kind === "company" ? "Blocată" : "Blocat"}</Tag>}
                {r.verified === true && <Tag tone="good">✓ Aprobată</Tag>}
                {r.verified === false && !r.blocked && <Tag tone="warn">Neaprobată</Tag>}
                {isActive(r.subscription) && <Tag tone="good">Abonament</Tag>}
                {r.non_eu && <Tag>Din afara UE</Tag>}
                {r.start_type === "unavailable" && <Tag tone="warn">Indisponibil</Tag>}
                {r.test && <Tag>TEST</Tag>}
                <span className="text-xs text-ink-soft">din {day(r.created_at)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {failed && <p role="alert" className="mt-4 text-sm text-rose-800">{FAILED}</p>}
      {(failed || (list && list.rows.length < list.total)) && (
        <button type="button" onClick={() => load(failed ? 0 : list!.rows.length)} className="btn btn-ghost mt-4 w-full px-4 py-2.5">
          {failed ? "Încearcă din nou" : "Arată mai multe"}
        </button>
      )}
    </section>
  );
}

function Card({ kind, id, onBack, onChanged }: { kind: Kind; id: string; onBack: () => void; onChanged: () => void }) {
  const [card, setCard] = useState<Company | Worker | null>(null);
  const [mode, setMode] = useState<"view" | "edit" | "block">("view");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null);
  const [files, setFiles] = useState<string[] | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.rpc("admin_card", { p_kind: kind, p_id: id });
    if (data) setCard(data);
    else setMessage({ good: false, text: FAILED });
    setBusy(false);
  }, [kind, id]);
  useEffect(() => {
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fișa se cere la deschidere
    load();
  }, [load]);

  async function run(step: () => Promise<string | null | undefined>, done: string) {
    setBusy(true);
    setMessage(null);
    const result = await step().catch(() => null);
    if (result === "ok" || result === "gone") {
      setMode("view");
      setReason("");
      setMessage(result === "ok" ? { good: true, text: done } : { good: false, text: GONE });
      await load();
      onChanged();
      return;
    }
    setMessage({ good: false, text: result === "invalid" ? "Datele nu sunt scrise corect. Verifică-le și încearcă din nou." : FAILED });
    setBusy(false);
  }
  const rpc = async (name: string, args: object) => (await supabase.rpc(name, { p_kind: kind, p_id: id, ...args })).data as string | null;

  async function openFiles() {
    setBusy(true);
    setMessage(null);
    const { data } = await supabase.auth.getSession();
    const json = await fetch("/api/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workerId: id, accessToken: data.session?.access_token }),
    }).then((res) => res.json()).catch(() => ({}));
    if (json.urls) setFiles(json.urls);
    else setMessage({ good: false, text: "Atestatele nu s-au putut deschide. Încearcă din nou." });
    setBusy(false);
  }

  const back = <button type="button" onClick={onBack} className="text-sm text-petrol underline">← Înapoi la listă</button>;
  const note = message && (
    <p
      role={message.good ? "status" : "alert"}
      className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
        message.good ? "border-emerald-700/30 bg-emerald-600/10 text-emerald-800" : "border-rose-600/40 bg-rose-500/10 text-rose-800"
      }`}
    >
      {message.text}
    </p>
  );
  if (!card) {
    return (
      <section className={`${cardClass} mt-6`}>
        {back}
        {busy ? <p role="status" className="mt-4 text-ink-soft">Se încarcă…</p> : note}
      </section>
    );
  }

  const company = kind === "company" ? (card as Company) : null;
  const worker = kind === "worker" ? (card as Worker) : null;
  const workerAvailabilityColor = worker ? availabilityColor(worker) : null;
  const name = company?.name ?? worker!.full_name;
  const keys = company
    ? ["vat", "country", "address", "postal_code", "city", "contact_person", "phone"]
    : ["phone", "city", "birth_date", "non_eu", "category", "field", "experience_years", "certificates"];
  const details: [string, string][] = [
    ...keys.map((key): [string, string] => [LABELS[key], shown(key, card[key as keyof typeof card])]),
    ...(company
      ? ([
          ["Domeniile", company.fields.map((f) => industryName(f, "ro")).join(", ") || company.field],
          ["Abonament", company.subscription
            ? [
                company.plan && PLANS.ro.names[company.plan],
                SUBSCRIPTIONS[company.subscription] ?? company.subscription,
                company.subscription === "trialing" && company.trial_end && `până la ${day(company.trial_end)}`,
                company.cancel_at && `anulat, se oprește la ${day(company.cancel_at)}`,
              ].filter(Boolean).join(", ")
            : "Fără"],
          ["Anunțuri", company.ads.join("; ") || "Niciunul"],
        ] as [string, string][])
      : ([
          ["Disponibilitate", availabilityText(ro, "ro", worker!) ?? "Nu a ales încă"],
          ["Are contract acum", worker!.start_type ? (worker!.employed ? "Da" : "Nu") : "Nu a ales încă"],
          ["Fișiere", String(worker!.files)],
        ] as [string, string][])),
    ["E-mail", card.email ?? "Fără cont"],
    ["Înscris din", day(card.created_at)],
    ["Ultima conectare", card.last_sign_in ? day(card.last_sign_in) : "Niciodată"],
  ];

  return (
    <section className={`${cardClass} mt-6`}>
      {back}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <h2 className="min-w-0 break-words text-xl font-bold">{name}</h2>
        {card.block && <Tag tone="bad">{company ? "Blocată" : "Blocat"}</Tag>}
        {company && !card.block && (company.verified ? <Tag tone="good">✓ Aprobată</Tag> : <Tag tone="warn">Neaprobată</Tag>)}
      </div>
      {note}

      {card.block && (
        <div className="mt-4 rounded-xl border border-rose-600/40 bg-rose-500/10 p-4 text-sm text-rose-800">
          <p className="break-words">
            Cont blocat din {day(card.block.at)}. {card.block.reason ? `Motiv: ${card.block.reason}` : "Fără motiv scris."}
          </p>
          <button type="button" disabled={busy} onClick={() => run(() => rpc("admin_block", { p_block: false, p_reason: "" }), "Contul este deblocat.")} className="btn btn-ghost mt-3 w-full px-4 py-2.5 sm:w-auto">
            Deblochează
          </button>
        </div>
      )}

      {mode === "edit" ? (
        <EditForm
          company={company}
          worker={worker}
          busy={busy}
          onCancel={() => setMode("view")}
          onSave={(p_data) => run(() => rpc("admin_save", { p_data }), "Datele au fost salvate.")}
        />
      ) : (
        <>
          <dl className="mt-4 grid gap-2 rounded-xl border border-ink/15 bg-cream p-4 text-sm">
            {details.map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-4">
                <dt className="text-ink-soft">{label}</dt>
                <dd className="flex min-w-0 items-center gap-2 break-words font-semibold">
                  {label === "Disponibilitate" && workerAvailabilityColor && (
                    <AvailabilityDot color={workerAvailabilityColor} />
                  )}
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {company && (
            <CompanyTeam
              id={id}
              busy={busy}
              onSave={(p_seats) => run(async () => (await supabase.rpc("admin_set_seats", { p_company: id, p_seats })).data, "Numărul de conturi este salvat.")}
            />
          )}
          {company && <ViesCheck key={`${company.country}${company.vat}`} id={id} name={company.name} country={company.country} vat={company.vat} auto={false} />}
          {worker && worker.files > 0 && (
            files ? (
              <ul className="mt-3 flex flex-wrap gap-3 text-sm">
                {files.map((url, i) => (
                  <li key={url}><a href={url} target="_blank" rel="noreferrer" className="text-petrol underline">Fișierul {i + 1}</a></li>
                ))}
              </ul>
            ) : (
              <button type="button" disabled={busy} onClick={openFiles} className="btn btn-ghost mt-3 w-full px-4 py-2.5">Deschide atestatele</button>
            )
          )}

          {mode === "block" ? (
            <div className="mt-4 rounded-xl border border-rose-600/40 bg-rose-500/10 p-4 text-sm">
              <p className="font-semibold">Blochezi contul „{name}”?</p>
              <p className="mt-1 text-ink">{TEXTS[kind].block}</p>
              {company && isActive(company.subscription) && (
                <p className="mt-2 text-amber-950">⚠ Are abonament. Plata nu se oprește de aici: oprește abonamentul din Stripe.</p>
              )}
              <input
                type="text"
                autoFocus
                value={reason}
                maxLength={300}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Motivul (îl vezi doar tu)"
                aria-label="Motivul"
                className={`${inputClass} mt-3`}
              />
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setMode("view")} className="btn btn-ghost px-3 py-2.5">Renunță</button>
                <button type="button" disabled={busy} onClick={() => run(() => rpc("admin_block", { p_block: true, p_reason: reason }), "Contul este blocat.")} className="btn btn-primary px-3 py-2.5">
                  Da, blochează
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {company && !company.verified && !card.block && (
                <button type="button" disabled={busy} onClick={() => run(() => verifyCompany(id), "Firma este aprobată.")} className="btn btn-primary px-4 py-2.5">Aprobă firma</button>
              )}
              <button type="button" disabled={busy} onClick={() => { setMessage(null); setMode("edit"); }} className="btn btn-ghost px-4 py-2.5">Corectează datele</button>
              {!card.block && !card.admin && (
                <button type="button" disabled={busy} onClick={() => { setMessage(null); setMode("block"); }} className="btn btn-ghost px-4 py-2.5">Blochează</button>
              )}
            </div>
          )}

          <h3 className="mt-6 font-semibold">Schimbări făcute din panou</h3>
          {card.history.length ? <LogRows rows={card.history} names={false} /> : <p className="mt-2 text-sm text-ink-soft">Încă nimic.</p>}
        </>
      )}
    </section>
  );
}

type Team = { seats: number; included: number; custom: number | null; members: { name: string; email: string; joined: string | null }[] };

// Colegii firmei și câte conturi are voie. Numărul se schimbă după ce prețul e stabilit cu firma.
function CompanyTeam({ id, busy, onSave }: { id: string; busy: boolean; onSave: (seats: number | null) => Promise<void> }) {
  const [team, setTeam] = useState<Team | null>(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.rpc("admin_team", { p_company: id });
    setTeam(data);
    setFailed(!data);
  }, [id]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- echipa se cere la deschidere
    load();
  }, [load]);

  async function save(seats: number | null) {
    await onSave(seats);
    setEditing(false);
    await load();
  }

  return (
    <div className="mt-3 rounded-xl border border-ink/15 bg-cream p-4 text-sm">
      <h3 className="font-semibold">Echipa</h3>
      {!team && <p className="mt-2 text-ink-soft">{failed ? FAILED : "Se încarcă…"}</p>}
      {team && (
        <>
          <p className="mt-1 text-ink-soft">
            Conturi pentru colegi: {team.members.length} din {team.seats}
            {team.custom !== null ? ` (stabilit de tine: ${team.custom}, abonamentul include ${team.included})` : " (cât include abonamentul)"}
          </p>
          <ul className="mt-2 grid gap-1">
            {team.members.map((m) => (
              <li key={m.email} className="break-words">
                {m.name} · <span className="break-all text-ink-soft">{m.email}</span>
                <span className="text-ink-soft"> · {m.joined ? `din ${day(m.joined)}` : "invitat"}</span>
              </li>
            ))}
          </ul>
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save(Number(new FormData(e.currentTarget).get("seats")));
              }}
              className="mt-3 grid gap-3"
            >
              <Field label="Câți colegi are voie firma, în total" required>
                <input name="seats" type="number" inputMode="numeric" required min={0} max={500} step={1} defaultValue={team.custom ?? team.seats} className={inputClass} />
              </Field>
              <p className="text-ink-soft">Prețul pentru conturile în plus nu se încasează de aici. Stabilește-l cu firma.</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="submit" disabled={busy} className="btn btn-primary px-3 py-2.5">Salvează</button>
                <button type="button" onClick={() => setEditing(false)} className="btn btn-ghost px-3 py-2.5">Renunță</button>
              </div>
            </form>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" disabled={busy} onClick={() => setEditing(true)} className="btn btn-ghost px-4 py-2">Schimbă numărul</button>
              {team.custom !== null && (
                <button type="button" disabled={busy} onClick={() => save(null)} className="text-ink-soft underline">Înapoi la cât include abonamentul</button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EditForm({ company, worker, busy, onCancel, onSave }: {
  company: Company | null; worker: Worker | null; busy: boolean; onCancel: () => void; onSave: (data: object) => void;
}) {
  const [form, setForm] = useState<Record<string, string>>((): Record<string, string> =>
    company
      ? {
          name: company.name, country: company.country, vat: company.vat, address: company.address,
          postal_code: company.postal_code, city: company.city, contact_person: company.contact_person, phone: company.phone,
        }
      : {
          full_name: worker!.full_name, phone: worker!.phone, city: worker!.city, birth_date: worker!.birth_date ?? "",
          non_eu: String(worker!.non_eu), category: worker!.category, field: worker!.field,
          experience_years: String(worker!.experience_years ?? 0), certificates: worker!.certificates,
        }
  );
  const [fields, setFields] = useState(company?.fields ?? []);
  const set = (key: string) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  // Firmele vechi nu au toate datele, deci sunt obligatorii doar numele, orașul și telefonul.
  const text = (key: string, caps: "words" | "first", max: number, required = false) => (
    <Field label={LABELS[key]} required={required}>
      <TextInput caps={caps} required={required} minLength={required ? 2 : undefined} maxLength={max} autoComplete="off" value={form[key]} onValue={set(key)} />
    </Field>
  );
  const phone = (
    <Field label={LABELS.phone} required>
      <input type="tel" required pattern={PHONE_PATTERN} title="Cifre, spații și semnul +" maxLength={40} autoComplete="off" value={form.phone} onChange={(e) => set("phone")(e.target.value)} className={inputClass} />
    </Field>
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (company) {
      onSave({
        ...form,
        name: capitalize(form.name, "first"),
        vat: cleanVat(form.vat, form.country),
        postal_code: form.postal_code.toUpperCase(),
        fields,
        field: fields.length ? industryName(fields[0], "ro") : company.field, // coloana veche
      });
    } else {
      onSave({ ...form, non_eu: form.non_eu === "true", experience_years: Number(form.experience_years) });
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
      {company ? (
        <>
          {text("name", "first", 100, true)}
          <Field label={LABELS.country} group>
            <Dropdown label={LABELS.country} value={form.country} onChange={set("country")} options={COUNTRIES.map((code) => ({ value: code, label: countryName(code, "ro") }))} />
          </Field>
          <Field label={LABELS.vat}>
            <input
              ref={(el) => el?.setCustomValidity(
                !form.vat || (form.country && validVat(form.vat, form.country)) ? "" : form.country ? "Codul nu este scris corect pentru această țară." : "Alege întâi țara."
              )}
              type="text"
              maxLength={25}
              autoCapitalize="characters"
              autoComplete="off"
              value={form.vat}
              onChange={(e) => set("vat")(e.target.value)}
              className={inputClass}
            />
          </Field>
          {text("address", "words", 150)}
          {text("postal_code", "words", 12)}
          {text("city", "words", 100, true)}
          {text("contact_person", "words", 100)}
          {phone}
          <div className="sm:col-span-2">
            <Field label={LABELS.fields} group>
              <IndustryPicker label={LABELS.fields} value={fields} onChange={setFields} />
            </Field>
          </div>
        </>
      ) : (
        <>
          {text("full_name", "words", 100, true)}
          {phone}
          {text("city", "words", 100, true)}
          <Field label={LABELS.birth_date}>
            <input type="date" {...birthDateLimits()} value={form.birth_date} onChange={(e) => set("birth_date")(e.target.value)} className={inputClass} />
          </Field>
          <Field label={LABELS.non_eu} group>
            <Dropdown label={LABELS.non_eu} value={form.non_eu} onChange={set("non_eu")} options={[{ value: "false", label: "UE" }, { value: "true", label: "În afara UE" }]} />
          </Field>
          <Field label={LABELS.category} group>
            <IndustryPicker max={MAX_WORKER_INDUSTRIES} required label={LABELS.category} value={splitIndustries(form.category)} onChange={(ids) => set("category")(ids.join(","))} />
          </Field>
          {text("field", "first", 100, true)}
          <Field label={LABELS.experience_years} required>
            <input type="number" required min={0} max={70} step={1} value={form.experience_years} onChange={(e) => set("experience_years")(e.target.value)} className={inputClass} />
          </Field>
          <div className="sm:col-span-2">{text("certificates", "first", 200)}</div>
        </>
      )}
      <p className="text-sm text-ink-soft sm:col-span-2">E-mailul de conectare nu se schimbă de aici. Ce modifici rămâne scris în jurnal.</p>
      <button type="button" onClick={onCancel} className="btn btn-ghost px-4 py-2.5">Renunță</button>
      <button type="submit" disabled={busy} className="btn btn-primary px-4 py-2.5">Salvează</button>
    </form>
  );
}
