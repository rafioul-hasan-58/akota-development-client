"use client";

import { useId } from "react";
import Image from "next/image";
import akotaIcon from "@/app/icon.png";

export function BrandBadge() {
  const id = useId();

  return (
    <span role="img" aria-label="Akota Development Group" className="relative inline-flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-white via-sky-50 to-sky-100 shadow-[0_3px_14px_-5px_rgba(2,132,199,0.45)] ring-1 ring-sky-200/80 transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
      <span className="absolute inset-[15px] rounded-full border border-sky-200/70 bg-white shadow-inner shadow-sky-100/60" />
      <Image src={akotaIcon} alt="" width={36} height={36} className="relative h-9 w-9 object-contain" />
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible fill-[#0a3b9e]">
        <defs>
          <path id={`${id}-top`} d="M 17,50 A 33,33 0 0,1 83,50" />
          <path id={`${id}-bottom`} d="M 10,50 A 40,40 0 0,0 90,50" />
        </defs>
        <circle cx="50" cy="50" r="47" fill="none" stroke="#bae6fd" strokeWidth="0.7" />
        <text fontSize="12" fontWeight="800" letterSpacing="3">
          <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">AKOTA</textPath>
        </text>
        <text fontSize="8.3" fontWeight="700" letterSpacing="0.8">
          <textPath href={`#${id}-bottom`} startOffset="50%" textAnchor="middle">DEVELOPMENT GROUP</textPath>
        </text>
        <circle cx="11" cy="48" r="2" fill="#0ea5e9" />
        <circle cx="89" cy="48" r="2" fill="#0ea5e9" />
      </svg>
    </span>
  );
}
