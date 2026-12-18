"use client";

import { useEffect, useRef, useState } from "react";
import { inputClass } from "./ui";

type Option = { value: string; label: string };

// Lista de alegere în stilul site-ului: înlocuiește <select>, a cărui listă
// deschisă apare albă în browser. Cu `name` trimite valoarea și într-un <form>.
export function Dropdown({
  options,
  value,
  defaultValue = "",
  onChange,
  placeholder,
  label,
  name,
  required = false,
}: {
  options: Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label: string;
  name?: string;
  required?: boolean;
}) {
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const current = value ?? inner;
  const selected = options.find((o) => o.value === current);

  function choose(next: string) {
    setInner(next);
    onChange?.(next);
    setOpen(false);
    button.current?.focus();
  }

  // Se închide la un clic în afară, la ieșirea cu Tab sau cu Escape.
  useEffect(() => {
    if (!open) return;
    const items = [...(list.current?.querySelectorAll("button") ?? [])];
    (items.find((b) => b.getAttribute("aria-selected") === "true") ?? items[0])?.focus();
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

  // Săgețile sus/jos mută alegerea prin listă.
  function moveFocus(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(list.current?.querySelectorAll("button") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === "ArrowDown" ? Math.min(at + 1, items.length - 1) : Math.max(at - 1, 0);
    items[next]?.focus();
  }

  return (
    <div ref={root} className={`relative text-base ${open ? "z-40" : "z-10"}`}>
      {name && (
        // Câmp ascuns pentru formular; dacă lipsește alegerea, browserul arată aici mesajul.
        <input
          tabIndex={-1}
          aria-hidden
          name={name}
          required={required}
          value={current}
          onChange={() => {}}
          onFocus={() => button.current?.focus()}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
        />
      )}
      <button
        ref={button}
        type="button"
        aria-label={selected ? `${label}: ${selected.label}` : label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`${inputClass} flex items-center justify-between gap-3 text-left`}
      >
        <span className={selected ? "" : "text-slate-400"}>
          {selected?.label ?? placeholder ?? label}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 12 12"
          className={`size-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          ref={list}
          role="listbox"
          aria-label={label}
          onKeyDown={moveFocus}
          className="absolute left-0 top-full mt-2 max-h-72 w-full space-y-1 overflow-y-auto rounded-2xl border border-white/15 bg-slate-900 p-1.5 shadow-2xl"
        >
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === current}
                onClick={() => choose(o.value)}
                className={`w-full rounded-xl px-3 py-2 text-left transition ${
                  o.value === current
                    ? "bg-gradient-to-r from-violet-500 to-sky-500 font-semibold text-white"
                    : "text-slate-200 hover:bg-white/10 focus:bg-white/10 focus:outline-none"
                }`}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
