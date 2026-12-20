"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { COUNTRY_LANGUAGE_COOKIE, DEFAULT_LANGUAGE, isLanguage, LANGUAGES, type Language } from "../languages";
import { de } from "./de";
import { en } from "./en";
import { Flag } from "./flag";
import { it } from "./it";
import { industryName } from "../industries";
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

// Limba aleasă de om, altfel a paginii pe care a intrat (/it), altfel a țării în care se află, altfel prima limbă a browserului pe care o avem.
// Aceeași ordine este și în app-intro.tsx, fără pagina pe care a intrat: aplicația pornește de la „/”.
function currentLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) return saved;
    const visited = sessionStorage.getItem(STORAGE_KEY);
    if (isLanguage(visited)) return visited;
  } catch {}
  if (chosen) return chosen;
  const country = document.cookie.split("; ").find((c) => c.startsWith(`${COUNTRY_LANGUAGE_COOKIE}=`))?.split("=")[1];
  if (isLanguage(country)) return country;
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

// Limba din adresă (/it/companii); lipsește pe paginile fără limbă și în conturi.
const RouteLanguageContext = createContext<Language | null>(null);

export function RouteLanguage({ language, children }: { language: Language; children: React.ReactNode }) {
  // Cine intră din Google pe /it rămâne în italiană și la conectare, dacă nu și-a ales altă limbă.
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, language);
    } catch {}
  }, [language]);
  return <RouteLanguageContext value={language}>{children}</RouteLanguageContext>;
}

export function useLanguage() {
  const route = useContext(RouteLanguageContext);
  const own = useSyncExternalStore(subscribe, currentLanguage, () => DEFAULT_LANGUAGE);
  return route ?? own;
}

// Legăturile dintre paginile publice păstrează limba din adresă.
export function usePublicLink() {
  const route = useContext(RouteLanguageContext);
  return (page: string) => (route ? `/${route}${page === "/" ? "" : page}` : page);
}

export function useTexts() {
  return TEXTS[useLanguage()];
}

// Domeniile unui muncitor sau, la înscrierile vechi, una din categoriile mari.
export function categoryLabel(t: Texts, language: Language, key: string) {
  return t.categories[key as CategoryKey]?.label ?? key.split(",").map((id) => industryName(id, language)).join(", ");
}

// `up`: lista se deschide în sus (în josul meniului lateral).
export function LanguageSwitcher({ up = false }: { up?: boolean }) {
  const language = useLanguage();
  const route = useContext(RouteLanguageContext);
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Se închide la un clic în afară, la ieșirea cu Tab sau cu Escape.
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

  // Deschisă, lista stă deasupra butonului „Conectat” (z-40).
  return (
    <div ref={root} className={`relative text-xs ${up ? "w-full" : "w-36"} ${open ? "z-50" : "z-30"}`}>
      <button
        ref={button}
        type="button"
        aria-label={`${TEXTS[language].language}: ${LANGUAGES[language]}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-white transition hover:bg-white/10"
      >
        <span className="flex items-center gap-2">
          <Flag language={language} />
          {LANGUAGES[language]}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 12 12"
          className={`size-3 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul className={`absolute left-0 ${up ? "bottom-full mb-2" : "top-full mt-2"} w-full space-y-1 rounded-2xl border border-white/15 bg-slate-900 p-1.5 shadow-2xl`}>
          {(Object.keys(LANGUAGES) as Language[]).map((key) => (
            <li key={key}>
              <button
                type="button"
                lang={key}
                aria-current={key === language}
                onClick={() => {
                  setLanguage(key);
                  if (route) router.replace(`/${key}${pathname.slice(route.length + 1)}`, { scroll: false });
                  setOpen(false);
                  button.current?.focus();
                }}
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left transition ${
                  key === language
                    ? "silver font-semibold"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                <Flag language={key} />
                {LANGUAGES[key]}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
