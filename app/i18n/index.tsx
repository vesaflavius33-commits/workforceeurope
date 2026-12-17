"use client";

import { useEffect, useSyncExternalStore } from "react";
import { DEFAULT_LANGUAGE, isLanguage, LANGUAGES, type Language } from "../languages";
import { de } from "./de";
import { en } from "./en";
import { it } from "./it";
import { ro, type CategoryKey, type Texts } from "./ro";

const TEXTS: Record<Language, Texts> = { ro, en, it, de };
const STORAGE_KEY = "language";

const listeners = new Set<() => void>();
let chosen: Language | null = null; // rezervă, dacă browserul blochează localStorage

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// Limba aleasă, altfel prima limbă a browserului pe care o avem, altfel româna.
function currentLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch {}
  if (chosen) return chosen;
  return (
    navigator.languages.map((l) => l.slice(0, 2).toLowerCase()).find(isLanguage) ??
    DEFAULT_LANGUAGE
  );
}

function setLanguage(language: Language) {
  chosen = language;
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {}
  listeners.forEach((listener) => listener());
}

export function useLanguage() {
  return useSyncExternalStore(subscribe, currentLanguage, () => DEFAULT_LANGUAGE);
}

export function useTexts() {
  return TEXTS[useLanguage()];
}

export function categoryLabel(t: Texts, key: string) {
  return (t.categories[key as CategoryKey] ?? t.categories.altele).label;
}

export function LanguageSwitcher() {
  const language = useLanguage();

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <select
      aria-label={TEXTS[language].language}
      value={language}
      onChange={(e) => setLanguage(e.target.value as Language)}
      className="rounded-full border border-white/20 bg-black/30 px-3 py-2 text-sm text-white"
    >
      {Object.entries(LANGUAGES).map(([key, name]) => (
        <option key={key} value={key} className="text-black">{name}</option>
      ))}
    </select>
  );
}
