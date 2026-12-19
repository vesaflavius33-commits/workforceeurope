"use client";

import { useTexts } from "./i18n";

// Fraza despre site de pe prima pagină, într-un chenar, între două linii colorate.
export function Offer() {
  const t = useTexts();
  const line = "mx-auto block h-1 w-16 rounded-full bg-gradient-to-r from-violet-400 to-sky-400";
  return (
    <section className="mx-auto mb-10 mt-8 max-w-2xl app:my-3 app:w-full app:py-4 app-low:hidden lg:my-3 lg:max-w-4xl rounded-2xl border border-white/10 bg-slate-950/50 px-6 py-7 lg:py-4 text-center shadow-xl backdrop-blur">
      <span aria-hidden className={line} />
      <p className="mx-auto my-5 app:my-3 app:text-lg lg:my-4 max-w-xl text-balance text-xl font-semibold leading-snug text-white sm:text-2xl">
        {t.offerIntro}
      </p>
      <span aria-hidden className={line} />
    </section>
  );
}
