"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage, useTexts } from "./i18n";
import { INDUSTRIES, industryName } from "./industries";
import { inputClass } from "./ui";

// Fără diacritice și litere mari: „curatenie” găsește „Curățenie”.
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// Lista domeniilor, în stilul listelor site-ului, cu căutare și mai multe alegeri.
export function IndustryPicker({
  value,
  onChange,
  label,
  placeholder,
  name = "fields",
  count,
  max = Infinity,
  single = false,
  required = false,
  registration = false,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  label: string;
  placeholder?: string;
  name?: string;
  count?: (id: string) => number; // câte rezultate are fiecare domeniu, la filtre
  max?: number; // câte se pot alege cel mult
  single?: boolean; // o singură alegere: lista se închide singură
  required?: boolean;
  registration?: boolean; // ordinea alfabetică și titlurile îngroșate doar la înregistrare
}) {
  const t = useTexts();
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const words = plain(query).split(/\s+/).filter(Boolean);
  const groups = INDUSTRIES.map(({ group, items }) => ({
    group: group[language],
    items: items.filter(({ names }) => {
      const text = plain(`${names[language]} ${group[language]}`);
      return words.every((w) => text.includes(w));
    }),
  })).filter(({ items }) => items.length > 0);
  if (registration) {
    const locale = { ro: "ro", it: "it", en: "en", de: "de" }[language];
    groups.forEach(({ items }) => {
      items.sort((a, b) => a.names[language].localeCompare(b.names[language], locale, { sensitivity: "base" }));
    });
    groups.sort((a, b) => a.group.localeCompare(b.group, locale, { sensitivity: "base" }));
  }

  function toggle(id: string) {
    if (single) {
      onChange([id]);
      setOpen(false);
      button.current?.focus();
      return;
    }
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  }

  // Se închide la un clic în afară, la ieșirea cu Tab sau cu Escape; nu și după o alegere.
  useEffect(() => {
    if (!open) return;
    function closeOutside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    function closeOnEscape(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const full = !single && value.length >= max;
  const chosen = single && value[0] ? industryName(value[0], language) : t.industriesChosen(value.length);

  return (
    <div className="grid min-w-0 gap-2">
      <div ref={root} className={`relative text-base ${open ? "z-40" : "z-10"}`}>
        {/* Câmp ascuns: dacă nu s-a ales nimic, browserul arată aici mesajul. */}
        <input
          tabIndex={-1}
          aria-hidden
          name={name}
          required={required}
          value={value.join(",")}
          onChange={() => {}}
          onFocus={() => button.current?.focus()}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
        />
        <button
          ref={button}
          type="button"
          aria-label={value.length ? `${label}: ${chosen}` : label}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => {
            setQuery("");
            setOpen(!open);
          }}
          className={`${inputClass} flex items-center justify-between gap-3 text-left`}
        >
          <span className={value.length ? "" : "text-ink-soft"}>
            {value.length ? chosen : placeholder ?? t.industriesChoose}
          </span>
          <svg aria-hidden viewBox="0 0 12 12" className={`size-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}>
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {open && (
          <div className="absolute left-0 top-full mt-2 w-full overflow-hidden rounded-2xl border border-ink/15 bg-white shadow-2xl">
            <div className="border-b border-ink/15 p-1.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                // Enter nu trimite formularul.
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.preventDefault();
                }}
                autoComplete="off"
                placeholder={t.industriesSearch}
                aria-label={t.industriesSearch}
                className={inputClass}
              />
            </div>
            <div role="listbox" aria-multiselectable={!single} aria-label={label} className="scheme-dark max-h-64 overflow-y-auto p-1.5">
              {groups.map(({ group, items }) => (
                <div key={group || "alt"} role="group" aria-label={group || undefined} className="mb-1">
                  {group && (
                    <p
                      aria-hidden
                      className={`px-3 pb-1 pt-2 ${registration ? "text-sm font-bold text-ink" : "text-xs font-semibold text-ink-soft"}`}
                    >
                      {group}
                    </p>
                  )}
                  {items.map(({ id, names }) => (
                    <button
                      key={id}
                      type="button"
                      role="option"
                      aria-selected={value.includes(id)}
                      disabled={full && !value.includes(id)}
                      onClick={() => toggle(id)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-ink transition hover:bg-ink/10 focus:bg-ink/10 focus:outline-none disabled:opacity-40"
                    >
                      <span
                        aria-hidden
                        className={`grid size-5 shrink-0 place-items-center rounded-md border text-xs font-bold ${
                          value.includes(id) ? "silver border-ink/15" : "border-ink/15"
                        }`}
                      >
                        {value.includes(id) && "✓"}
                      </span>
                      {count ? (
                        <>
                          <span className={`min-w-0 flex-1 ${count(id) ? "" : "text-ink-soft"}`}>{names[language]}</span>
                          <span className={`tabular-nums ${count(id) ? "font-bold" : "text-ink-soft"}`}>{count(id)}</span>
                        </>
                      ) : (
                        names[language]
                      )}
                    </button>
                  ))}
                </div>
              ))}
              {groups.length === 0 && (
                <p role="status" className="px-3 py-3 text-sm text-ink-soft">{t.industriesNone}</p>
              )}
            </div>
            <div className={`border-t border-ink/15 p-1.5 ${single ? "hidden" : ""}`}>
              {full && <p role="status" className="px-2 pb-2 pt-1 text-center text-sm text-amber-950">{t.industriesMax(max)}</p>}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  button.current?.focus();
                }}
                className="btn btn-primary w-full px-4 py-2 text-sm"
              >
                {t.industriesDone}
              </button>
            </div>
          </div>
        )}
      </div>
      {!single && value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((id) => (
            <li key={id} className="max-w-full">
              <button
                type="button"
                onClick={() => toggle(id)}
                aria-label={t.industriesRemove(industryName(id, language))}
                className="flex max-w-full items-center gap-2 rounded-full border border-ink/15 bg-ink/10 px-3 py-1 text-left text-sm text-ink transition hover:bg-ink/10"
              >
                <span className="min-w-0 break-words">{industryName(id, language)}</span>
                <span aria-hidden>×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
