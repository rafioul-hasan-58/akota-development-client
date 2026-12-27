"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  CalendarCheck2,
  Users,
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
        <section aria-labelledby="hero-title" className="relative mx-auto grid w-full max-w-5xl items-center gap-10 px-5 py-10 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left"
          >
            <div className="flex items-center gap-4">
              <Image
                src="/images/akota-logo.jpg"
                alt="একতা ডেভেলপমেন্ট গ্রুপ"
                width={80}
                height={80}
                className="h-20 w-20 rounded-2xl border border-sky-100 bg-white object-cover shadow-sm"
              />
              <div className="text-left">
                <p className="font-bengali text-sm font-semibold text-[#07286d] sm:text-base">একতা ডেভেলপমেন্ট গ্রুপ</p>
                <p className="mt-1 text-xs font-medium tracking-wide text-sky-700">Small steps. Shared possibilities.</p>
              </div>
            </div>

            <h1 id="hero-title" className="mt-7 text-[clamp(1.875rem,5vw,3.5rem)] font-extrabold leading-[1.12] tracking-tight text-[#07286d]">
              Save Monthly.
              <br />
              <span className="text-sky-600">Invest Together.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-600">
              Pool your monthly savings with fellow members and invest together
              in real ventures.
            </p>

            <div className="mt-7 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center lg:justify-start">
              <Link
                href={isHydrated && user ? dashboardPath(user.accountRole) : "/register"}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0a3b9e] px-6 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition-colors hover:bg-[#07286d]"
              >
                {isHydrated && user ? "Go to Dashboard" : "Become a Member"}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-sky-200 bg-white/80 px-5 text-sm font-semibold text-[#0a3b9e] transition-colors hover:bg-sky-50"
              >
                How It Works
                <ArrowDown aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
            {(!isHydrated || !user) && (
              <p className="mt-5 text-sm text-slate-500">
                Already a shareholder?{" "}
                <Link href="/login" className="font-semibold text-sky-700 underline decoration-sky-200 underline-offset-4 hover:decoration-sky-600">Log in</Link>
              </p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="relative mx-auto w-full max-w-md"
          >
            <div aria-hidden="true" className="pointer-events-none absolute -inset-4 -z-10 rounded-full bg-sky-200/40 blur-3xl" />
            <div className="overflow-hidden rounded-[28px] border border-sky-200/80 bg-white shadow-[0_24px_60px_-30px_rgba(7,40,109,0.25)]">
              <div className="border-b border-sky-100 px-6 py-5 sm:px-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700">The power of together</p>
                <h2 className="mt-2 text-xl font-bold tracking-tight text-[#07286d]">Individual savings.<br />Collective possibilities.</h2>
              </div>
              <ol className="space-y-0 px-6 py-6 sm:px-7">
                {[
                  { icon: CalendarCheck2, title: "Save each month", text: "Build a consistent saving habit." },
                  { icon: Users, title: "Pool our contributions", text: "Bring members’ savings together." },
                  { icon: TrendingUp, title: "Invest in real ventures", text: "Put shared capital to work." },
                ].map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.title} className="relative flex gap-4 pb-7 last:pb-0">
                      {index < 2 && <span aria-hidden="true" className="absolute top-12 bottom-0 left-6 border-l border-dashed border-sky-200" />}
                      <span className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${index === 2 ? "bg-[#0a3b9e] text-white" : "bg-sky-50 text-sky-600"}`}>
                        <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <div className="pt-0.5">
                        <h3 className="text-sm font-bold text-[#07286d]">{step.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">{step.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <div className="flex items-center justify-between gap-3 border-t border-sky-100 bg-sky-50/70 px-6 py-4 sm:px-7">
                <span className="text-xs font-medium text-slate-600">A shared journey, one month at a time.</span>
                <span aria-hidden="true" className="font-bengali text-sm font-semibold text-sky-700">একতা</span>
              </div>
            </div>
          </motion.div>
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
