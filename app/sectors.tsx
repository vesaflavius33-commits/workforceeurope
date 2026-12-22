"use client";

import type { KeyboardEventHandler, PointerEventHandler } from "react";
import { useLanguage, useTexts } from "./i18n";
import { INDUSTRIES, industryGroup } from "./industries";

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

type Look = { bg: string; cardBg: string; iconBg: string; art: keyof typeof ART };

// În ordinea grupelor din app/industries.ts.
const GROUPS: Look[] = [
  { bg: "bg-sun", cardBg: "bg-gradient-to-br from-[#fff7e0] to-[#fae6ae] border-[#e2be68]", iconBg: "bg-[#0d3b3e] border-[#0d3b3e] text-[#ffc629]", art: "crane" },
  { bg: "bg-sun", cardBg: "bg-gradient-to-br from-[#fff7e0] to-[#fae6ae] border-[#e2be68]", iconBg: "bg-[#0d3b3e] border-[#0d3b3e] text-[#ffc629]", art: "bolt" },
  { bg: "bg-lilac", cardBg: "bg-gradient-to-br from-[#f1edf9] to-[#dfd5f0] border-[#b7a7d6]", iconBg: "bg-[#4f3b78] border-[#4f3b78] text-white", art: "factory" },
  { bg: "bg-mint", cardBg: "bg-gradient-to-br from-[#e7f6f0] to-[#c7e6da] border-[#82baa5]", iconBg: "bg-[#0f6a68] border-[#0f6a68] text-white", art: "truck" },
  { bg: "bg-mint", cardBg: "bg-gradient-to-br from-[#e7f6f0] to-[#c7e6da] border-[#82baa5]", iconBg: "bg-[#0f6a68] border-[#0f6a68] text-white", art: "wheel" },
  { bg: "bg-mint", cardBg: "bg-gradient-to-br from-[#e7f6f0] to-[#c7e6da] border-[#82baa5]", iconBg: "bg-[#0f6a68] border-[#0f6a68] text-white", art: "leaf" },
  { bg: "bg-clay", cardBg: "bg-gradient-to-br from-[#fff1e9] to-[#f8d7c5] border-[#df9f7d]", iconBg: "bg-[#a84c2a] border-[#a84c2a] text-white", art: "fork" },
  { bg: "bg-clay", cardBg: "bg-gradient-to-br from-[#fff1e9] to-[#f8d7c5] border-[#df9f7d]", iconBg: "bg-[#a84c2a] border-[#a84c2a] text-white", art: "bag" },
  { bg: "bg-mint", cardBg: "bg-gradient-to-br from-[#e7f6f0] to-[#c7e6da] border-[#82baa5]", iconBg: "bg-[#0f6a68] border-[#0f6a68] text-white", art: "spark" },
  { bg: "bg-lilac", cardBg: "bg-gradient-to-br from-[#f1edf9] to-[#dfd5f0] border-[#b7a7d6]", iconBg: "bg-[#4f3b78] border-[#4f3b78] text-white", art: "case" },
  { bg: "bg-lilac", cardBg: "bg-gradient-to-br from-[#f1edf9] to-[#dfd5f0] border-[#b7a7d6]", iconBg: "bg-[#4f3b78] border-[#4f3b78] text-white", art: "screen" },
  { bg: "bg-sun", cardBg: "bg-gradient-to-br from-[#fff7e0] to-[#fae6ae] border-[#e2be68]", iconBg: "bg-[#0d3b3e] border-[#0d3b3e] text-[#ffc629]", art: "ruler" },
  { bg: "bg-clay", cardBg: "bg-gradient-to-br from-[#fff1e9] to-[#f8d7c5] border-[#df9f7d]", iconBg: "bg-[#a84c2a] border-[#a84c2a] text-white", art: "heart" },
];
const OTHER: Look = { bg: "bg-sand", cardBg: "bg-gradient-to-br from-[#f2eee4] to-[#e4dcc7] border-[#c4b99f]", iconBg: "bg-[#0d3b3e] border-[#0d3b3e] text-white", art: "star" };

export const industryLook = (id: string) => GROUPS[industryGroup(id)] ?? OTHER;

export function SectorArt({ art, className = "size-5" }: { art: keyof typeof ART; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={ART[art]} />
    </svg>
  );
}

const SECTORS = [
  { key: "constructii", cardBg: "border-[#e2be68] bg-gradient-to-br from-[#fff7e0] to-[#fae6ae]", iconBg: "bg-[#0d3b3e] text-[#ffc629]", art: "crane" },
  { key: "transport", cardBg: "border-[#82baa5] bg-gradient-to-br from-[#e7f6f0] to-[#c7e6da]", iconBg: "bg-[#0f6a68] text-white", art: "truck" },
  { key: "servicii", cardBg: "border-[#df9f7d] bg-gradient-to-br from-[#fff1e9] to-[#f8d7c5]", iconBg: "bg-[#a84c2a] text-white", art: "fork" },
  { key: "productie", cardBg: "border-[#b7a7d6] bg-gradient-to-br from-[#f1edf9] to-[#dfd5f0]", iconBg: "bg-[#4f3b78] text-white", art: "factory" },
] as const;

// Domeniile, în cartele colorate curat, cu contrast bun față de bara de meniu și fără desene în fundal.
export function SectorTiles({
  ticker = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
}: {
  ticker?: boolean;
  onPointerDown?: PointerEventHandler<HTMLDivElement>;
  onPointerMove?: PointerEventHandler<HTMLDivElement>;
  onPointerUp?: PointerEventHandler<HTMLDivElement>;
  onPointerCancel?: PointerEventHandler<HTMLDivElement>;
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
}) {
  const t = useTexts();
  const language = useLanguage();

  if (ticker) {
    const tones = [
      { cardBg: "border-[#d7bd72] bg-gradient-to-br from-[#fffaf0] to-[#f4e8c7]", iconBg: "bg-[#0d3b3e] text-[#ffc629]" },
      { cardBg: "border-[#9cbab5] bg-gradient-to-br from-[#f0f6f4] to-[#dcebe7]", iconBg: "bg-[#0f6a68] text-white" },
      { cardBg: "border-[#b8c9c4] bg-gradient-to-br from-[#e7f1ed] to-[#d4e4de]", iconBg: "bg-[#0d3b3e] text-white" },
      { cardBg: "border-[#e2be68] bg-gradient-to-br from-[#fff7e0] to-[#fae6ae]", iconBg: "bg-[#ffc629] text-[#0d3b3e]" },
    ] as const;
    const categories = INDUSTRIES.filter(({ items }) => items[0]?.id !== "alt").map(({ group, items }, index) => {
      const first = items[0];
      const label = group[language] || first.names[language];
      const { art } = industryLook(first.id);
      return { label, art, ...tones[index % tones.length] };
    });

    const renderGroup = (duplicate = false) => (
      <div className="sector-ticker-group" aria-hidden={duplicate || undefined}>
        {categories.map(({ label, cardBg, iconBg, art }) => (
          <div
            key={`${label}-${duplicate ? "copy" : "main"}`}
            className={`edge-card sector-ticker-card flex items-center gap-3.5 border p-4 sm:p-5 ${cardBg}`}
          >
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl shadow-xs ${iconBg}`}>
              <SectorArt art={art} className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-balance text-base font-bold leading-snug text-ink">{label}</h3>
            </div>
          </div>
        ))}
      </div>
    );

    return (
      <div
        className="sector-ticker"
        role="region"
        aria-label={categories.map(({ label }) => label).join(", ")}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onKeyDown={onKeyDown}
      >
        <div className="sector-ticker-track ticker-track" data-slide-count={categories.length} data-drag-direction="right">
          {renderGroup()}
          {renderGroup(true)}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {SECTORS.map(({ key, cardBg, iconBg, art }) => (
        <div
          key={key}
          className={`edge-card flex items-start gap-3.5 rounded-2xl border p-4 shadow-sm shadow-ink/10 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-ink/12 sm:p-5 ${cardBg}`}
        >
          <span className={`grid size-10 shrink-0 place-items-center rounded-xl shadow-xs ${iconBg}`}>
            <SectorArt art={art} className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-balance text-base font-bold leading-snug text-ink">{t.categories[key].label}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink/80">{t.categories[key].examples}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
