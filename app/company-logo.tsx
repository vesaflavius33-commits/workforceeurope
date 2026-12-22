"use client";

import Image from "next/image";
import { useState } from "react";

export function CompanyLogo({ src, fallback }: {
  src: string | null;
  fallback: React.ReactNode;
}) {
  const [failed, setFailed] = useState(!src);
  if (!src || failed) return <>{fallback}</>;

  return (
    <Image
      src={src}
      alt=""
      width={36}
      height={36}
      unoptimized
      onError={() => setFailed(true)}
      className="size-full rounded-lg bg-white p-1 object-contain"
    />
  );
}
