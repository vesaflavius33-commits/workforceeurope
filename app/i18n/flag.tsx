import { useId } from "react";
import type { Language } from "../languages";

// Steaguri mici desenate aici, pentru că pe Windows emoji-urile cu steaguri apar doar ca litere.
export function Flag({ language, className = "h-3.5 w-5" }: { language: Language; className?: string }) {
  const clip = useId();
  const box = `${className} shrink-0 overflow-hidden rounded-[3px] ring-1 ring-white/25`;
  switch (language) {
    case "ro":
      return (
        <svg aria-hidden viewBox="0 0 3 2" preserveAspectRatio="none" className={box}>
          <rect width="1" height="2" fill="#002B7F" />
          <rect x="1" width="1" height="2" fill="#FCD116" />
          <rect x="2" width="1" height="2" fill="#CE1126" />
        </svg>
      );
    case "it":
      return (
        <svg aria-hidden viewBox="0 0 3 2" preserveAspectRatio="none" className={box}>
          <rect width="1" height="2" fill="#009246" />
          <rect x="1" width="1" height="2" fill="#FFFFFF" />
          <rect x="2" width="1" height="2" fill="#CE2B37" />
        </svg>
      );
    case "de":
      return (
        <svg aria-hidden viewBox="0 0 5 3" preserveAspectRatio="none" className={box}>
          <rect width="5" height="1" fill="#000000" />
          <rect y="1" width="5" height="1" fill="#DD0000" />
          <rect y="2" width="5" height="1" fill="#FFCE00" />
        </svg>
      );
    case "en":
      return (
        <svg aria-hidden viewBox="0 0 60 30" preserveAspectRatio="none" className={box}>
          <clipPath id={clip}>
            <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
          </clipPath>
          <rect width="60" height="30" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${clip})`} stroke="#C8102E" strokeWidth="4" />
          <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
          <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
        </svg>
      );
  }
}
