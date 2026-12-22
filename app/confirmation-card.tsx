"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PageShell, secondaryButton } from "./ui";

// Cardul cu bifa verde de după crearea unui cont (muncitor sau firmă).
export function ConfirmationCard({
  title,
  notice,
  text,
  href,
  linkText,
}: {
  title: string;
  notice?: string;
  text: string;
  href: string;
  linkText: string;
}) {
  const card = useRef<HTMLDivElement>(null);

  // Confirmarea ajunge pe ecran și este citită de cititoarele de ecran.
  useEffect(() => {
    card.current?.focus({ preventScroll: true });
    card.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <PageShell width="max-w-md" wide>
      <div className="registration-page">
        <div
          ref={card}
          tabIndex={-1}
          className="edge-card rounded-3xl border border-[#82baa5] bg-gradient-to-br from-[#eef7f4] to-[#d9ece4] p-8 text-center shadow-sm shadow-ink/10 outline-none"
        >
          <span className="mx-auto flex size-20 items-center justify-center rounded-full border border-emerald-700/30 bg-emerald-600/20 text-emerald-800">
            <svg aria-hidden viewBox="0 0 24 24" className="size-10">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h1 className="mt-6 text-3xl font-bold">{title}</h1>
          {notice && (
            <p className="mt-4 rounded-xl border border-amber-600/40 bg-sun/25 px-4 py-3 font-semibold text-amber-950">
              {notice}
            </p>
          )}
          <p className="mt-4 text-ink">{text}</p>
          <Link href={href} className={`${secondaryButton} mt-8 block lg:mx-auto lg:max-w-md`}>
            {linkText}
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
