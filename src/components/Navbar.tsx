"use client";

import Image from "next/image";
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
        className={`mx-auto flex h-16 items-center justify-between px-4 sm:px-6 ${
          compact ? "max-w-lg" : "max-w-5xl"
        }`}
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-xl ring-1 ring-sky-200/80 shadow-sm shadow-sky-200/50 transition-transform duration-200 group-active:scale-95">
            <Image
              src="/images/akota-logo.jpg"
              alt="Akota Development Group logo"
              fill
              sizes="36px"
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[15px] font-bold tracking-tight text-[#07286d]">
              Akota Group
            </span>
            <span className="font-bengali text-[10.5px] font-medium text-sky-600">
              সঞ্চয় • বিনিয়োগ • উন্নয়ন
            </span>
          </div>
        </Link>

        {/* Minimal nav action: Login or Go to Dashboard */}
        <div className="flex items-center gap-3">
          {isHydrated && !user && <Link href="/register" className="text-[13px] font-semibold text-sky-700 hover:underline">Register</Link>}
          {!isHydrated ? (
            <div className="h-9 w-20 rounded-full bg-sky-100/70 animate-pulse" />
          ) : user ? (
            <Link
              href={dashboardPath(user.accountRole)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-500 to-[#0a4db8] px-4 py-2 text-[13px] font-semibold text-white shadow-md shadow-sky-300/50 transition-all duration-200 hover:brightness-105 active:scale-95"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-500 px-4 py-2 text-[13px] font-semibold text-white shadow-md shadow-sky-200/80 transition-all duration-200 hover:bg-sky-600 active:scale-95"
            >
              <LogIn className="h-3.5 w-3.5" strokeWidth={2.3} />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
