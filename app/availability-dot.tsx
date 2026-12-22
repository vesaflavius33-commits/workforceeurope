import type { AvailabilityColor } from "./availability";

const DOT_COLORS: Record<AvailabilityColor, string> = {
  green: "bg-emerald-600 shadow-emerald-400/70",
  yellow: "bg-yellow-300 shadow-yellow-300/70",
  red: "bg-red-500 shadow-red-500/70",
};

export function AvailabilityDot({ color, label }: { color: AvailabilityColor; label?: string }) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      title={label}
      className={`inline-block size-3.5 shrink-0 rounded-full border-2 border-cream shadow-[0_0_8px] ring-1 ring-ink/40 ${DOT_COLORS[color]}`}
    />
  );
}
