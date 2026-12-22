"use client";

import { useEffect, useState } from "react";
import { availabilityColor, availabilityText, birthDateLimits, today, type Availability } from "../availability";
import { AvailabilityDot } from "../availability-dot";
import { useHash, useHashTarget } from "../account";
import { ChangePassword } from "../change-password";
import { ChangeRequest, useAccountPost } from "../change-request";
import { capitalize, Field, PHONE_PATTERN, TextInput } from "../field";
import { categoryLabel, useLanguage, useTexts } from "../i18n";
import { MAX_WORKER_INDUSTRIES, splitIndustries } from "../industries";
import { IndustryPicker } from "../industry-picker";
import { openSection } from "../back";
import { JOBS } from "../i18n/jobs";
import { MESSAGES } from "../i18n/messages";
import { PUSH } from "../i18n/push";
import { Notifications } from "../notifications";
import { Messages, type ChatStart } from "../messages";
import { supabase } from "../supabase";
import { AccountWelcome, MobileOnly, cardClass, inputClass, primaryButton } from "../ui";
import { JobFeed } from "./job-feed";
import { PUBLIC_PROFILE } from "../i18n/public-profile";
import { PublicProfileToggle } from "../public-profile-toggle";

export type MyWorker = Availability & {
  full_name: string;
  phone: string;
  city: string;
  category: string;
  field: string;
  experience_years: number;
  certificates: string;
  available: boolean;
  birth_date: string | null; // AAAA-LL-ZZ; lipsește la cine s-a înscris înainte
};

const labelClass = "grid gap-1 text-sm text-ink-soft";

// Omul de exemplu al adminului: ce schimbă la el se ține minte doar în browserul lui.
const SAMPLE_KEY = "fidelis-admin-sample";

export function loadSample(sample: MyWorker): MyWorker {
  try {
    return { ...sample, ...JSON.parse(localStorage.getItem(SAMPLE_KEY) ?? "{}") };
  } catch {
    return sample;
  }
}

function saveSample(worker: MyWorker) {
  try {
    localStorage.setItem(SAMPLE_KEY, JSON.stringify(worker));
  } catch {}
}

type Part = "availability" | "details";
const PART_FIELDS = {
  availability: ["available", "employed", "start_type", "notice_days", "available_from"],
  details: ["category", "field", "experience_years", "certificates"],
} as const satisfies Record<Part, readonly (keyof MyWorker)[]>;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`size-5 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
      />
    </svg>
  );
}

// Un rând din chenarul cu date: textul salvat sau, la modificare, câmpul chiar în locul lui.
function DetailRow({
  label,
  value,
  editing = false,
  children,
}: {
  label: string;
  value: string;
  editing?: boolean;
  children?: React.ReactNode;
}) {
  if (editing && children) {
    return (
      <div className="grid gap-1 border-b border-ink/15 pb-2 last:border-0 last:pb-0">
        <dt className="text-ink-soft">{label}</dt>
        <dd>{children}</dd>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap justify-between gap-x-4 border-b border-ink/15 pb-2 last:border-0 last:pb-0">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="break-all text-right font-semibold">{value || "—"}</dd>
    </div>
  );
}

// Butonul „Modifică…”, care deschide în jos chenarul cu câmpuri.
function ExpandButton({ label, open, onClick }: { label: string; open: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onClick}
      className="btn btn-ghost w-full justify-between px-5 py-3"
    >
      {label}
      <Chevron open={open} />
    </button>
  );
}

// Se deschide și se închide lin, în jos. Când e închis, câmpurile nu se pot atinge.
function Collapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div
      inert={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}

export function WorkerProfile({ initial, preview = false }: { initial: MyWorker; preview?: boolean }) {
  const t = useTexts();
  const language = useLanguage();
  const publicCopy = PUBLIC_PROFILE[language];
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState<Part | null>(null);
  // Fiecare chenar de modificare are propriul „Salvează” și propriul mesaj.
  const [result, setResult] = useState<{ part: Part; ok: boolean } | null>(null);
  const [email, setEmail] = useState("");
  const [editing, setEditing] = useState(false);
  const [editingAvailability, setEditingAvailability] = useState(false);
  // Din meniul din stânga se alege ce parte a contului se vede; fără alegere, „Disponibilitate”.
  const hash = useHash();
  const section = ["contul-meu", "noutati", "mesaje", "notificari", "disponibilitate", "datele-mele", "parola"].includes(hash) ? hash : "acasa";
  useHashTarget(true);
  const post = useAccountPost();
  const [chatStart, setChatStart] = useState<ChatStart | null>(null); // firma căreia îi scrie dintr-un anunț
  const [publicProfile, setPublicProfile] = useState(false);
  const [publicProfileReady, setPublicProfileReady] = useState(preview);
  const [publicProfileBusy, setPublicProfileBusy] = useState(false);
  const [publicProfileMessage, setPublicProfileMessage] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? ""));
  }, []);

  useEffect(() => {
    if (preview) return;
    let active = true;
    supabase.rpc("my_worker_public_profile").then(({ data, error }) => {
      if (!active) return;
      if (error) setPublicProfileMessage(publicCopy.loadFailed);
      else setPublicProfile(data === true);
      setPublicProfileReady(true);
    });
    return () => {
      active = false;
    };
  }, [preview, publicCopy.loadFailed]);

  function change(changes: Partial<MyWorker>) {
    setForm({ ...form, ...changes });
    setResult(null);
  }

  // Salvează doar partea din chenarul apăsat; cealaltă rămâne cum era salvată.
  function saveSection(part: Part) {
    return async (e: React.FormEvent) => {
      e.preventDefault();
      const next: MyWorker = { ...saved };
      for (const key of PART_FIELDS[part]) Object.assign(next, { [key]: form[key] });
      if (preview) {
        // Adminul vede doar cum arată: se schimbă la el în browser, nu și în baza de date.
        saveSample(next);
        setSaved(next);
        setResult({ part, ok: true });
        if (part === "availability") setEditingAvailability(false);
        else setEditing(false);
        return;
      }
      setSaving(part);
      const { data, error } = await supabase.rpc("save_my_worker", {
        // Datele personale nu se mai schimbă (vezi supabase/date-blocate.sql).
        p_full_name: saved.full_name,
        p_phone: next.phone,
        p_city: next.city,
        p_category: next.category,
        p_field: next.field,
        p_experience_years: next.experience_years,
        p_certificates: next.certificates,
        p_available: next.available,
        p_employed: next.employed,
        p_start_type: next.start_type,
        p_notice_days: next.start_type === "notice" ? next.notice_days : null,
        p_available_from: next.start_type === "date" ? next.available_from : null,
      });
      setSaving(null);
      const ok = !error && data === true;
      setResult({ part, ok });
      if (ok) {
        setSaved(next);
        if (part === "availability") setEditingAvailability(false);
        else setEditing(false);
      }
    };
  }

  // „Renunță”: câmpurile revin la ce era salvat.
  function cancelDetails() {
    const back: Partial<MyWorker> = {};
    for (const key of PART_FIELDS.details) Object.assign(back, { [key]: saved[key] });
    setForm({ ...form, ...back });
    setEditing(false);
  }

  function status(part: Part) {
    if (result?.part !== part) return null;
    return (
      <p role="status" className="text-center text-sm">
        {result.ok ? (
          <span className="text-emerald-800">✓ {t.changesSaved}</span>
        ) : (
          <span className="text-rose-800">{t.messages.profileSaveFailed}</span>
        )}
      </p>
    );
  }

  function saveButton(part: Part) {
    return (
      <button type="submit" disabled={saving !== null} className={`${primaryButton} w-full`}>
        {saving === part ? t.saving : t.saveChanges}
      </button>
    );
  }

  async function setPublicVisibility(visible: boolean) {
    setPublicProfileBusy(true);
    setPublicProfileMessage("");
    const { data, error } = await supabase.rpc("set_worker_public_profile", { p_visible: visible });
    setPublicProfileBusy(false);
    if (error || data !== true) {
      setPublicProfileMessage(publicCopy.saveFailed);
      return;
    }
    setPublicProfile(visible);
    setPublicProfileMessage(visible ? publicCopy.publicOn : publicCopy.publicOff);
  }

  const statusColor = !saved.available
    ? "text-amber-950"
    : saved.start_type === "unavailable"
      ? "text-rose-800"
      : "text-emerald-800";

  const statusText = saved.available
    ? availabilityText(t, language, saved) ?? t.chooseAvailability
    : t.profileHidden;
  const statusAvailability = saved.available ? availabilityColor(saved) : null;

  return (
    <>
      {/* La „Mesaje”, locul este al discuției, ca să încapă pe ecran. „Contul meu” își arată singur numele. */}
      {!["mesaje", "noutati", "notificari", "contul-meu"].includes(section) && (
        <div className={section === "acasa" ? "lg:hidden" : ""}>
          <h1 className="text-3xl font-bold">{t.hello(saved.full_name)}</h1>
          <p className={`mb-6 mt-2 flex items-center gap-2 font-semibold ${statusColor} max-lg:text-cream`}>
            {statusAvailability && <AvailabilityDot color={statusAvailability} label={statusText} />}
            {statusText}
          </p>
        </div>
      )}

      {/* „grid-cols-1”: coloana nu se lățește după un nume lung, deci pagina rămâne cât telefonul. */}
      <div className="grid grid-cols-1 gap-6">
        {(section === "acasa" || section === "contul-meu") && (
          <div className={section === "acasa" ? "hidden lg:block" : ""}>
          <AccountWelcome
            title={t.workerWelcomeTitle}
            subtitle={
              <div className="relative my-3">
                <p className="text-xl font-bold [overflow-wrap:anywhere]">{t.hello(saved.full_name)}</p>
                <p className={`mt-1 flex items-center justify-center gap-2 font-semibold ${statusColor} max-lg:text-cream`}>
                  {statusAvailability && <AvailabilityDot color={statusAvailability} label={statusText} />}
                  {statusText}
                </p>
              </div>
            }
            intro={section === "acasa" ? t.workerWelcomeIntro : undefined}
            tiles={[
              { href: "#noutati", icon: "news", label: JOBS[language].menu, text: JOBS[language].tileWorker },
              { href: "#mesaje", icon: "chat", label: MESSAGES[language].menu, text: MESSAGES[language].tileWorker },
              { href: "#notificari", icon: "bell", label: PUSH[language].menu, text: PUSH[language].tile },
              { href: "#disponibilitate", icon: "calendar", label: t.availability, text: t.tileAvailability },
              { href: "#datele-mele", icon: "user", label: t.myDetails, text: t.tileDetails },
              { href: "#parola", icon: "key", label: t.changePassword, text: t.tilePassword },
              { href: "/contact", icon: "mail", label: t.contactShort, text: t.tileContact },
            ]}
          />
          </div>
        )}
        {section === "acasa" && (
          <MobileOnly>
            <JobFeed
              post={post}
              preview={preview}
              onWrite={(start) => {
                setChatStart(start);
                openSection("mesaje");
              }}
            />
          </MobileOnly>
        )}
        {section === "noutati" && (
          <JobFeed
            post={post}
            preview={preview}
            onWrite={(start) => {
              setChatStart(start);
              openSection("mesaje");
            }}
          />
        )}
        {section === "mesaje" && (
          <Messages post={post} role="worker" preview={preview} start={chatStart} onLeave={() => setChatStart(null)} />
        )}
        {section === "notificari" && <Notifications role="worker" />}
        {section === "disponibilitate" && (
        <section id="disponibilitate" className={`${cardClass} scroll-mt-4`}>
          <h2 className="section-title no-toggle">{t.availability}</h2>
          <div>
            <div className="grid gap-4 pt-4">
              {/* Situația de acum, într-un chenar. */}
              <div className="grid gap-2 rounded-xl border border-ink/15 bg-cream p-4 text-sm">
                <p className="flex items-center gap-2 rounded-lg bg-ink px-3 py-2 font-semibold text-cream">
                  {statusAvailability && <AvailabilityDot color={statusAvailability} label={statusText} />}
                  {saved.available
                    ? availabilityText(t, language, saved) ?? t.chooseAvailability
                    : t.profileHidden}
                </p>
                {saved.employed && <p className="text-ink-soft">✓ {t.employedNow}</p>}
              </div>
              <ExpandButton
                label={t.editAvailability}
                open={editingAvailability}
                onClick={() => setEditingAvailability(!editingAvailability)}
              />
              <Collapse open={editingAvailability}>
                <form
                  onSubmit={saveSection("availability")}
                  className="grid gap-4 rounded-xl border border-petrol/40 bg-mint/40 p-4"
                >
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={form.start_type !== "unavailable"}
                      onChange={(e) =>
                        change({
                          // La bifare revine alegerea dinainte; dacă nu era una, o alege acum.
                          start_type: !e.target.checked
                            ? "unavailable"
                            : saved.start_type === "unavailable"
                              ? null
                              : saved.start_type,
                        })
                      }
                      className="mt-0.5 size-5 shrink-0 accent-petrol"
                    />
                    <span>
                      {t.lookingForWork}
                      <span className="block text-sm text-ink-soft">{t.lookingForWorkHelp}</span>
                    </span>
                  </label>

                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={form.employed}
                      onChange={(e) => change({ employed: e.target.checked })}
                      className="size-5 shrink-0 accent-petrol"
                    />
                    {t.employedNow}
                  </label>

                  {form.start_type !== "unavailable" && (
                  <fieldset className="grid gap-3">
                    <legend className="mb-3 font-semibold">{t.whenCanYouStart}</legend>
                    {(
                      [
                        ["now", t.startNow],
                        ["notice", t.startAfterNotice],
                        ["date", t.startFromDate],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="start_type"
                          required
                          checked={form.start_type === key}
                          onChange={() => change({ start_type: key })}
                          className="size-5 shrink-0 accent-petrol"
                        />
                        {label}
                      </label>
                    ))}
                    {form.start_type === "notice" && (
                      <label className={labelClass}>
                        {t.noticeDays}
                        <input
                          type="number"
                          required
                          min={1}
                          max={180}
                          value={form.notice_days ?? ""}
                          onChange={(e) =>
                            change({ notice_days: e.target.value ? Number(e.target.value) : null })
                          }
                          className={inputClass}
                        />
                      </label>
                    )}
                    {form.start_type === "date" && (
                      <label className={labelClass}>
                        {t.startDate}
                        <input
                          type="date"
                          required
                          min={today()}
                          value={form.available_from ?? ""}
                          onChange={(e) => change({ available_from: e.target.value || null })}
                          className={`${inputClass} scheme-dark`}
                        />
                      </label>
                    )}
                  </fieldset>
                  )}

                  <label className="flex items-start gap-3 border-t border-ink/15 pt-4">
                    <input
                      type="checkbox"
                      checked={!form.available}
                      onChange={(e) => change({ available: !e.target.checked })}
                      className="mt-0.5 size-5 shrink-0 accent-petrol"
                    />
                    <span>
                      {t.hideProfile}
                      <span className="block text-sm text-ink-soft">{t.hideProfileHelp}</span>
                    </span>
                  </label>
                  {saveButton("availability")}
                </form>
              </Collapse>
              {status("availability")}
            </div>
          </div>
        </section>
        )}

        {section === "datele-mele" && (
        <section id="datele-mele" className={`${cardClass} scroll-mt-4`}>
          <h2 className="section-title no-toggle">{t.myDetails}</h2>
          <div>
            <div className="grid gap-4 pt-4">
              {/* Datele stau într-un chenar; la „Modifică datele” cele care se pot schimba devin câmpuri chiar acolo. */}
              <form onSubmit={saveSection("details")} className="grid gap-4">
                <div
                  className={`rounded-xl border p-4 text-sm transition-colors ${
                    editing ? "border-petrol/40 bg-mint/40" : "border-ink/15 bg-cream"
                  }`}
                >
                  <dl className="wide-facts grid gap-2">
                    <DetailRow label={t.fullName} value={saved.full_name} />
                    {saved.birth_date && (
                      <DetailRow
                        label={t.birthDate}
                        value={new Date(`${saved.birth_date}T00:00`).toLocaleDateString(language)}
                      />
                    )}
                    <DetailRow label={t.email} value={email} />
                    <DetailRow label={t.phone} value={saved.phone} />
                    <DetailRow label={t.city} value={saved.city} />
                    <DetailRow label={t.trade} value={saved.field} editing={editing}>
                      <TextInput
                        caps="first"
                        required
                        minLength={2}
                        maxLength={100}
                        pattern=".*\S.*\S.*"
                        title={t.minTwoCharacters}
                        aria-label={t.trade}
                        value={form.field}
                        onValue={(field) => change({ field })}
                      />
                    </DetailRow>
                    <DetailRow
                      label={t.category}
                      value={categoryLabel(t, language, saved.category)}
                      editing={editing}
                    >
                      <IndustryPicker
                        max={MAX_WORKER_INDUSTRIES}
                        required
                        label={t.category}
                        value={splitIndustries(form.category)}
                        onChange={(ids) => change({ category: ids.join(",") })}
                      />
                    </DetailRow>
                    <DetailRow label={t.experienceYears} value={String(saved.experience_years)} editing={editing}>
                      <input
                        type="number"
                        min={0}
                        max={70}
                        aria-label={t.experienceYears}
                        value={form.experience_years}
                        onChange={(e) => change({ experience_years: Number(e.target.value) })}
                        className={inputClass}
                      />
                    </DetailRow>
                    <DetailRow label={t.certificatesTitle} value={saved.certificates} editing={editing}>
                      <TextInput
                        caps="first"
                        maxLength={200}
                        placeholder={t.certificatesPlaceholder}
                        aria-label={t.certificatesTitle}
                        value={form.certificates}
                        onValue={(certificates) => change({ certificates })}
                      />
                    </DetailRow>
                  </dl>
                </div>

                {editing ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={cancelDetails} className="btn btn-ghost px-4 py-3">
                      {t.cancel}
                    </button>
                    {saveButton("details")}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setResult(null);
                      setEditing(true);
                    }}
                    className="btn btn-ghost w-full px-5 py-3"
                  >
                    {t.editDetails}
                  </button>
                )}
                {status("details")}
              </form>
              <PersonalChange saved={saved} preview={preview} />
              {!saved.birth_date && (
                <AddBirthDate onSaved={(birth_date) => setSaved({ ...saved, birth_date })} />
              )}
              {!preview && (
                <div className="grid gap-2">
                  <PublicProfileToggle
                    checked={publicProfile}
                    disabled={!publicProfileReady || publicProfileBusy}
                    onChange={setPublicVisibility}
                    label={publicCopy.publicSetting}
                    description={publicCopy.publicSettingHint}
                  />
                  {!publicProfileReady && <p role="status" className="text-sm text-ink-soft">{t.loading}</p>}
                  {publicProfileBusy && <p role="status" className="text-sm text-ink-soft">{t.saving}</p>}
                  {publicProfileMessage && <p role="status" className="text-sm text-ink-soft">{publicProfileMessage}</p>}
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {section === "parola" && <ChangePassword />}
      </div>
    </>
  );
}

const PERSONAL = ["full_name", "birth_date", "phone", "city"] as const;

// Numele, data nașterii, telefonul și orașul se schimbă doar cu acordul administratorului.
function PersonalChange({ saved, preview }: { saved: MyWorker; preview: boolean }) {
  const t = useTexts();
  const language = useLanguage();
  const labels = { full_name: t.fullName, birth_date: t.birthDate, phone: t.phone, city: t.city };
  const post = useAccountPost();
  return (
    <div className="rounded-xl border border-ink/15 bg-cream px-4 pb-4 text-sm">
      <ChangeRequest
        kind="worker"
        post={post}
        start={{ full_name: saved.full_name, birth_date: saved.birth_date ?? "", phone: saved.phone, city: saved.city }}
        toData={(form) => ({
          ...form,
          full_name: capitalize(form.full_name.trim(), "words"),
          phone: form.phone.trim(),
          city: capitalize(form.city.trim(), "words"),
        })}
        rows={(changes: { [key in (typeof PERSONAL)[number]]?: string }) =>
          PERSONAL.filter((key) => key in changes).map((key) => [
            labels[key],
            key === "birth_date" ? new Date(`${changes[key]}T00:00`).toLocaleDateString(language) : changes[key]!,
          ])
        }
        example={preview ? (data) =>
          Object.fromEntries(PERSONAL.filter((key) => data[key] !== (saved[key] ?? "")).map((key) => [key, data[key]])) : undefined}
      >
        {(form, onChange) => (
          <>
            <Field label={t.fullName} required>
              <TextInput name="full_name" caps="words" required minLength={2} maxLength={100} pattern=".*\S.*\S.*" title={t.minTwoCharacters} value={form.full_name} onValue={(full_name) => onChange({ ...form, full_name })} />
            </Field>
            {/* Cine nu are încă data nașterii o completează mai jos, o singură dată. */}
            {saved.birth_date && (
              <Field label={t.birthDate} required>
                <input name="birth_date" type="date" required {...birthDateLimits()} title={t.birthDateHint} value={form.birth_date} onChange={(e) => onChange({ ...form, birth_date: e.target.value })} className={`${inputClass} scheme-dark`} />
              </Field>
            )}
            <Field label={t.phone} required>
              <input name="phone" type="tel" required pattern={PHONE_PATTERN} title={t.phoneHint} maxLength={40} value={form.phone} onChange={(e) => onChange({ ...form, phone: e.target.value })} className={inputClass} />
            </Field>
            <Field label={t.city} required>
              <TextInput name="city" caps="words" required minLength={2} maxLength={100} pattern=".*\S.*\S.*" title={t.minTwoCharacters} value={form.city} onValue={(city) => onChange({ ...form, city })} />
            </Field>
          </>
        )}
      </ChangeRequest>
    </div>
  );
}

// Pentru cine s-a înscris înainte să fie obligatorie data nașterii. Se salvează o singură dată.
function AddBirthDate({ onSaved }: { onSaved: (birthDate: string) => void }) {
  const t = useTexts();
  const [value, setValue] = useState("");
  const [failed, setFailed] = useState(false);

  async function save() {
    const { data, error } = await supabase.rpc("set_my_birth_date", { p_birth_date: value });
    if (!error && data === true) onSaved(value);
    else setFailed(true);
  }

  return (
    <div className="grid gap-2 rounded-xl border border-amber-600/40 bg-sun/25 p-4 text-sm">
      <p className="font-semibold text-amber-950">{t.addBirthDate}</p>
      <label className="grid gap-1 text-ink-soft">
        {t.birthDate}
        <input
          type="date"
          {...birthDateLimits()}
          title={t.birthDateHint}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setFailed(false);
          }}
          className={`${inputClass} scheme-dark`}
        />
      </label>
      <button
        type="button"
        disabled={!value}
        onClick={save}
        className={`${primaryButton} disabled:opacity-50`}
      >
        {t.saveBirthDate}
      </button>
      {failed && <p className="text-rose-800">{t.birthDateFailed}</p>}
    </div>
  );
}
