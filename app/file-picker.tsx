"use client";

import { useState } from "react";
import { useTexts } from "./i18n";

// Câmpul de fișiere în stilul site-ului. Butonul browserului apare alb și
// în limba browserului, așa că îl ascundem și arătăm doar această casetă.
export function FilePicker({
  name,
  accept,
  label,
}: {
  name: string;
  accept: string;
  label: string;
}) {
  const t = useTexts();
  const [files, setFiles] = useState<string[]>([]);

  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/25 bg-white/5 p-3 transition hover:bg-white/10 focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-500/40">
      <input
        name={name}
        type="file"
        multiple
        accept={accept}
        aria-label={label}
        onChange={(e) => setFiles([...(e.target.files ?? [])].map((f) => f.name))}
        className="sr-only"
      />
      <span className="flex shrink-0 items-center gap-2 rounded-lg bg-gradient-to-r from-violet-500 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-lg">
        <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
        </svg>
        {t.chooseFiles}
      </span>
      <span className="min-w-0 flex-1 text-sm text-slate-300">
        {files.length === 0 ? (
          t.noFilesChosen
        ) : (
          <span className="block truncate text-white" title={files.join(", ")}>
            {files.length === 1 ? files[0] : t.filesChosen(files.length)}
          </span>
        )}
      </span>
    </label>
  );
}
