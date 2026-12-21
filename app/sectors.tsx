"use client";

import { useTexts } from "./i18n";
import { industryGroup } from "./industries";

// Culorile și desenele domeniilor, aceleași pe afișe și pe paginile de prezentare.
const ART = {
  crane: "M6 21V4M3 21h6M3 7h17M6 4l-3 3M6 4l11 3M16 7v5M14 12h4v3h-4zM6 11l3-4M6 16l3-5",
  bolt: "M13 2 5 13.5h6L10 22l9-12.5h-6.5z",
  factory: "M3 21V10l5.5 3.5V10l5.5 3.5V4h6v17zM7 17.5h1.5M11.5 17.5H13M16 17.5h1.5",
  truck: "M5 17H2.5V6h11v11H9M13.5 9.5h4l4 4V17h-2M15.5 17h-2M5 17.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15.5 17.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  wheel: "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21",
  leaf: "M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19l8-8M4 21l1-2",
  fork: "M6 3v6a2.5 2.5 0 0 0 5 0V3M8.5 3v18M17 21v-7M17 14c-2 0-3-2-3-5.5S15.5 3 17 3z",
  bag: "M5 8h14l1 13H4zM8.5 11V7a3.5 3.5 0 0 1 7 0v4",
  spark: "M10 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM18.5 15l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z",
  case: "M3 8h18v12H3zM8.5 8V5h7v3M3 13h18M12 12v2.5",
  screen: "M3 4h18v12H3zM9 20h6M12 16v4",
  ruler: "M3 16 16 3l5 5L8 21zM7 12l2 2M10 9l2.5 2.5M13 6l2 2",
  heart: "M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20zM12 10v5M9.5 12.5h5",
  star: "M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z",
} as const;

type Look = { bg: string; art: keyof typeof ART };

// În ordinea grupelor din app/industries.ts.
const GROUPS: Look[] = [
  { bg: "bg-sun", art: "crane" },
  { bg: "bg-sun", art: "bolt" },
  { bg: "bg-lilac", art: "factory" },
  { bg: "bg-mint", art: "truck" },
  { bg: "bg-mint", art: "wheel" },
  { bg: "bg-mint", art: "leaf" },
  { bg: "bg-clay", art: "fork" },
  { bg: "bg-clay", art: "bag" },
  { bg: "bg-mint", art: "spark" },
  { bg: "bg-lilac", art: "case" },
  { bg: "bg-lilac", art: "screen" },
  { bg: "bg-sun", art: "ruler" },
  { bg: "bg-clay", art: "heart" },
];
const OTHER: Look = { bg: "bg-sand", art: "star" };

export const industryLook = (id: string) => GROUPS[industryGroup(id)] ?? OTHER;

export function SectorArt({ art, className = "poster-art" }: { art: keyof typeof ART; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d={ART[art]} />
    </svg>
  );
}

const SECTORS = [
  { key: "constructii", bg: "bg-sun", art: "crane" },
  { key: "transport", bg: "bg-mint", art: "truck" },
  { key: "servicii", bg: "bg-clay", art: "fork" },
  { key: "productie", bg: "bg-lilac", art: "factory" },
] as const;

// Domeniile, ca patru afișe lipite unul de altul.
export function SectorTiles() {
  const t = useTexts();
  return (
    <div className="edge-card grid grid-cols-1 overflow-hidden rounded-3xl sm:grid-cols-2 lg:grid-cols-4">
      {SECTORS.map(({ key, bg, art }) => (
        <div key={key} className={`poster min-h-36 p-5 ${bg}`}>
          <SectorArt art={art} />
          <h3 className="max-w-[80%] text-balance text-xl font-bold leading-tight">{t.categories[key].label}</h3>
          <p className="mt-2 max-w-[85%] text-sm leading-relaxed">{t.categories[key].examples}</p>
        </div>
      ))}
    </div>
  );
}
