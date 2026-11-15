"use client";

import { useState } from "react";
import Image from "next/image";
import { Globe2 } from "lucide-react";

const FLAG_FALLBACK_SOURCES: Record<string, string> = {
  ac: "https://upload.wikimedia.org/wikipedia/commons/6/65/Flag_of_Ascension_Island.svg",
  ta: "https://upload.wikimedia.org/wikipedia/commons/8/89/Flag_of_Tristan_da_Cunha.svg",
};

type CountryFlagProps = {
  iso2?: string | null;
  name: string;
  className: string;
};

export function CountryFlag({ iso2, name, className }: CountryFlagProps) {
  const code = (iso2 ?? "").trim().toLowerCase();
  const [failedCode, setFailedCode] = useState<string | null>(null);
  const valid = /^[a-z]{2}$/.test(code);
  const flagSource = FLAG_FALLBACK_SOURCES[code] ?? "https://flagcdn.com/" + code + ".svg";

  if (!valid || failedCode === code) {
    return (
      <span
        className={className + " inline-flex shrink-0 items-center justify-center overflow-hidden bg-slate-100 text-slate-500"}
        role="img"
        aria-label={name + " flag unavailable"}
      >
        <Globe2 size={16} aria-hidden="true" />
      </span>
    );
  }

  return (
    <span className={className + " relative inline-block shrink-0 overflow-hidden"} role="img" aria-label={name + " flag"}>
      <Image
        src={flagSource}
        alt={name + " flag"}
        width={24}
        height={16}
        unoptimized
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-contain"
        onError={() => setFailedCode(code)}
      />
    </span>
  );
}
