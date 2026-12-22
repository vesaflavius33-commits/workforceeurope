"use client";

export function PublicProfileToggle({
  checked,
  disabled = false,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/15 bg-cream p-4 text-sm">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.checked)}
        className="mt-0.5 size-4 shrink-0 accent-petrol"
      />
      <span className="grid gap-1">
        <span className="font-semibold text-ink">{label}</span>
        <span className="text-ink-soft">{description}</span>
      </span>
    </label>
  );
}
