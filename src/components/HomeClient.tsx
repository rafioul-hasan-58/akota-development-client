"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  CalendarCheck2,
  LogIn,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { CycleIllustration } from "@/components/CycleIllustration";
import { useAuth } from "@/components/AuthProvider";
import { dashboardPath } from "@/lib/mock-data";

const PILLARS = [
  {
    icon: CalendarCheck2,
    title: "Monthly Saving",
    bengali: "সঞ্চয়",
    text: "Consistent monthly shareholder deposits",
  },
  {
    icon: TrendingUp,
    title: "Smart Investing",
    bengali: "বিনিয়োগ",
    text: "Pooled capital placed in real ventures",
  },
  {
    icon: ShieldCheck,
    title: "Shared Growth",
    bengali: "উন্নয়ন",
    text: "Transparent records & member progress",
  },
];

export function HomeClient() {
  const { user, isHydrated } = useAuth();

  return (
    <MotionConfig reducedMotion="user">
    <div className="home-page flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Minimal Mobile-First Hero */}
        <section className="relative isolate mx-auto flex w-full max-w-lg flex-col items-center px-5 pt-9 pb-8 text-center sm:max-w-2xl sm:pt-14 sm:pb-10">
          {/* Decorative soft sky ring */}
          <div
            aria-hidden="true"
            className="animate-halo-pulse pointer-events-none absolute top-10 left-1/2 -z-10 h-56 w-56 -translate-x-1/2 rounded-full bg-sky-300/35 blur-3xl sm:h-72 sm:w-72"
          />

          <div aria-hidden="true" className="hero-orbit pointer-events-none absolute top-8 -z-10 h-64 w-64 rounded-full border border-sky-200/60 sm:h-80 sm:w-80">
            <span className="absolute top-7 left-7 h-3 w-3 rounded-full bg-sky-300 ring-4 ring-white/80" />
            <span className="absolute right-5 bottom-10 h-2 w-2 rounded-full bg-blue-400 ring-4 ring-white/80" />
          </div>
          {/* Uploaded Brand Logo Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="relative mb-6"
          >
            <div className="animate-float-slow rounded-[28px] bg-white p-1.5 shadow-[0_22px_50px_-18px_rgba(14,165,233,0.42)] ring-1 ring-sky-200/90">
              <div className="relative h-44 w-44 overflow-hidden rounded-[22px] sm:h-52 sm:w-52">
                <Image
                  src="/images/akota-logo.jpg"
                  alt="একতা ডেভেলপমেন্ট গ্রুপ — সঞ্চয় • বিনিয়োগ • উন্নয়ন"
                  fill
                  sizes="(max-width: 640px) 176px, 208px"
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          </motion.div>

          {/* Bengali Motto Pill */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="font-bengali inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-white/90 px-4 py-1 text-[13px] font-semibold text-sky-700 shadow-sm shadow-sky-100"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
            <span>একতা ডেভেলপমেন্ট গ্রুপ</span>
          </motion.div>

          {/* Minimal Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 text-[30px] font-extrabold leading-[1.15] tracking-tight text-[#07286d] sm:text-5xl"
          >
            Save Monthly.
            <br />
            <span className="hero-gradient bg-gradient-to-r from-sky-500 via-sky-600 to-[#0a4db8] bg-clip-text text-transparent">
              Invest Together.
            </span>
          </motion.h1>

          {/* Short Description */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28 }}
            className="mt-3.5 max-w-sm text-[14.5px] leading-relaxed text-slate-600 sm:max-w-md sm:text-base"
          >
            A shareholder-driven financial group where monthly deposits unite
            into smart collective investments for lasting growth.
          </motion.p>

          {/* Primary Action */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.36 }}
            className="mt-6 flex w-full max-w-xs flex-col gap-2.5 sm:max-w-none sm:flex-row sm:justify-center"
          >
            {isHydrated && user ? (
              <Link
                href={dashboardPath(user.accountRole)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-[#0a4db8] px-7 text-[15px] font-semibold text-white shadow-lg shadow-sky-300/60 transition-all duration-200 hover:brightness-105 active:scale-[0.98]"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-[#0a4db8] px-7 text-[15px] font-semibold text-white shadow-lg shadow-sky-300/60 transition-all duration-200 hover:brightness-105 active:scale-[0.98]"
              >
                <LogIn className="h-4 w-4" strokeWidth={2.3} />
                <span>Shareholder Login</span>
              </Link>
            )}

            <a
              href="#how-it-works"
              className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-sky-200 bg-white/90 px-6 text-[14.5px] font-semibold text-[#0a3b9e] transition-colors hover:bg-sky-50 active:scale-[0.98]"
            >
              <span>See the Cycle</span>
              <ArrowDown className="h-4 w-4 text-sky-500" />
            </a>
          </motion.div>
          {(!isHydrated || !user) && (
            <p className="mt-5 text-sm text-slate-500">
              A shared future starts here.{" "}
              <Link href="/register" className="font-semibold text-sky-700 underline decoration-sky-200 underline-offset-4 hover:decoration-sky-600">Become a member</Link>
            </p>
          )}
        </section>

        {/* Signature Animated Deposit -> Pool -> Invest -> Growth Illustration */}
        <CycleIllustration />

        {/* Ultra-Minimal 3-Pillar Strip */}
        <section className="mx-auto w-full max-w-lg px-4 pb-12 sm:max-w-2xl sm:px-6">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="flex flex-col items-center rounded-2xl border border-sky-100 bg-white/90 px-2.5 py-4 text-center shadow-sm shadow-sky-100/70"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100/80 text-sky-600">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <span className="font-bengali mt-2.5 text-[12px] font-semibold text-sky-600">
                    {item.bengali}
                  </span>
                  <h3 className="mt-0.5 text-[12.5px] font-bold leading-tight text-[#07286d]">
                    {item.title}
                  </h3>
                  <p className="mt-1 hidden text-[11.5px] leading-snug text-slate-500 sm:block">
                    {item.text}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-sky-100 bg-white/70">
        <div className="mx-auto flex max-w-lg flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:max-w-5xl sm:flex-row sm:px-6">
          <p className="text-[12.5px] font-medium text-slate-500">
            © 2026{" "}
            <span className="font-semibold text-[#07286d]">
              Akota Development Group
            </span>
          </p>
          <p className="font-bengali text-[12px] font-medium text-sky-600">
            সঞ্চয় • বিনিয়োগ • উন্নয়ন
          </p>
        </div>
      </footer>
    </div>
    </MotionConfig>
  );
}
