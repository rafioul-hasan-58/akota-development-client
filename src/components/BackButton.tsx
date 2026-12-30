"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type BackButtonProps = {
  className?: string;
  disabled?: boolean;
  autoFocus?: boolean;
} & ({ href: string; onClick?: never } | { href?: never; onClick: () => void });

export function BackButton({ href, onClick, className = "", disabled, autoFocus }: BackButtonProps) {
  const style = `inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl border border-sky-100 bg-white px-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-40 ${className}`;
  const content = <><ArrowLeft aria-hidden="true" className="h-4 w-4" />ফিরে যান</>;
  return href !== undefined ? <Link href={href} className={style}>{content}</Link> : <button type="button" onClick={onClick} disabled={disabled} autoFocus={autoFocus} className={style}>{content}</button>;
}
