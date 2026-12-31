import { BrandMark } from "@/components/BrandMark";

export function BrandBadge({ wordmark = false }: { wordmark?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5 sm:gap-3">
      <BrandMark decorative={wordmark} className="h-11 w-11 sm:h-12 sm:w-12" />
      {wordmark && <span className="flex min-w-0 flex-col text-left">
        <span className="text-[23px] leading-tight font-extrabold tracking-tight text-[#07286d] transition-colors group-hover:text-sky-700 sm:text-[27px]">একতা</span>
        <span className="mt-0.5 whitespace-nowrap text-[10px] leading-relaxed font-semibold text-sky-700 sm:text-xs">ডেভেলপমেন্ট গ্রুপ</span>
      </span>}
    </span>
  );
}
