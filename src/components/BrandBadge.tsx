import Image from "next/image";
import akotaIcon from "@/app/icon.png";

export function BrandBadge({ wordmark = false }: { wordmark?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5 sm:gap-3">
      <Image src={akotaIcon} alt={wordmark ? "" : "একতা ডেভেলপমেন্ট গ্রুপ"} width={48} height={48} className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12" />
      {wordmark && <span className="flex min-w-0 flex-col text-left">
        <span className="text-[23px] leading-tight font-extrabold tracking-tight text-[#07286d] transition-colors group-hover:text-sky-700 sm:text-[27px]">একতা</span>
        <span className="mt-0.5 whitespace-nowrap text-[10px] leading-relaxed font-semibold text-sky-700 sm:text-xs">ডেভেলপমেন্ট গ্রুপ</span>
      </span>}
    </span>
  );
}
