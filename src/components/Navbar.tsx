"use client";

import { BrandBadge } from "@/components/BrandBadge";
import Link from "next/link";
import { ArrowRight, LogIn } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { dashboardPath } from "@/lib/mock-data";

interface NavbarProps {
  compact?: boolean;
}

export function Navbar({ compact = false }: NavbarProps) {
  const { user, isHydrated } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-sky-100/80 bg-white/80 backdrop-blur-lg">
      <div
        className={`mx-auto flex min-h-20 items-center justify-between gap-3 px-4 sm:px-6 ${
          compact ? "max-w-lg" : "max-w-5xl"
        }`}
      >
        <Link
          href="/"
          aria-label="একতা ডেভেলপমেন্ট গ্রুপের হোম"
          className="group inline-flex shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500"
        >
          <BrandBadge wordmark />
        </Link>

        {/* Minimal nav action: Login or Go to Dashboard */}
        <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
          {isHydrated && !user && <Link href="/register" className="text-[13px] font-semibold text-sky-700 hover:underline">নিবন্ধন</Link>}
          {!isHydrated ? (
            <div className="h-9 w-20 rounded-full bg-sky-100/70 animate-pulse" />
          ) : user ? (
            <Link
              href={dashboardPath()}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-500 to-[#0a4db8] px-4 py-2 text-[13px] font-semibold text-white shadow-md shadow-sky-300/50 transition-all duration-200 hover:brightness-105 active:scale-95"
            >
              <span>ড্যাশবোর্ডে যান</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-500 px-4 py-2 text-[13px] font-semibold text-white shadow-md shadow-sky-200/80 transition-all duration-200 hover:bg-sky-600 active:scale-95"
            >
              <LogIn className="h-3.5 w-3.5" strokeWidth={2.3} />
              <span>লগইন</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
