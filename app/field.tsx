"use client";

import { inputClass } from "./ui";

// „words”: fiecare cuvânt cu literă mare (nume, orașe); „first”: doar prima literă.
type Caps = "words" | "first";

export function capitalize(text: string, caps: Caps) {
  const pattern = caps === "words" ? /(^|[\s'’-])(\p{Ll})/gu : /^(\s*)(\p{Ll})/u;
  return text.replace(pattern, (all, before: string, letter: string) => {
    const upper = letter.toUpperCase();
    return upper.length === letter.length ? before + upper : all;
  });
}

// Numele câmpului deasupra lui; steluța arată că este obligatoriu.
export function Field({
  label,
  required = false,
  group = false,
  children,
}: {
  label: string;
  required?: boolean;
  group?: boolean; // pentru listele de alegere, care nu pot sta într-un <label>
  children: React.ReactNode;
}) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className="grid min-w-0 gap-1.5 text-sm text-slate-200">
      <span>
        {label}
        {required && <RequiredMark />}
      </span>
      {children}
    </Tag>
  );
}

export function RequiredMark() {
  // Spațiu care nu se rupe: steluța nu rămâne niciodată singură pe rândul următor.
  return <span aria-hidden className="font-bold text-rose-400">{"\u00a0*"}</span>;
}

// Câmp de text care pune singur litera mare, fără să mute cursorul.
export function TextInput({
  caps,
  onValue,
  ...props
}: Omit<React.ComponentProps<"input">, "onChange" | "onBlur"> & {
  caps: Caps;
  onValue?: (value: string) => void;
}) {
  function tidy(el: HTMLInputElement) {
    const next = capitalize(el.value, caps);
    if (next === el.value) return;
    const at = el.selectionStart;
    el.value = next;
    if (document.activeElement === el) el.setSelectionRange(at, at);
  }
  return (
    <input
      type="text"
      autoCapitalize={caps === "words" ? "words" : "sentences"}
      {...props}
      onChange={(e) => {
        // Cât tastatura telefonului încă formează cuvântul, nu-l atingem; îl corectăm la ieșire.
        if (!(e.nativeEvent as InputEvent).isComposing) tidy(e.currentTarget);
        onValue?.(e.currentTarget.value);
      }}
      onBlur={(e) => {
        tidy(e.currentTarget);
        onValue?.(e.currentTarget.value);
      }}
      className={inputClass}
    />
  );
}

// Cifre, spații și semnele obișnuite dintr-un număr de telefon.
export const PHONE_PATTERN = "[0-9+ .\\(\\)\\/\\-]{6,40}";
