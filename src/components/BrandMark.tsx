import Image from "next/image";

export function BrandMark({
  size = 48,
  decorative = false,
  className = "",
}: {
  size?: number;
  decorative?: boolean;
  className?: string;
}) {
  return (
    <span className={`brand-mark inline-flex shrink-0 align-middle ${className}`}>
      <Image
        src="/images/akota-mark.png"
        alt={decorative ? "" : "একতা ডেভেলপমেন্ট গ্রুপ"}
        width={size}
        height={size}
        className="brand-mark-image h-full w-full object-contain"
      />
    </span>
  );
}
