"use client";

import { BrandMark } from "@/components/BrandMark";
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
    title: "মাসিক সঞ্চয়",
    bengali: "সঞ্চয়",
    text: "সদস্যদের নিয়মিত মাসিক জমা",
  },
  {
    icon: TrendingUp,
    title: "পরিকল্পিত বিনিয়োগ",
    bengali: "বিনিয়োগ",
    text: "বাস্তব উদ্যোগে সম্মিলিত মূলধন",
  },
  {
    icon: ShieldCheck,
    title: "সম্মিলিত উন্নয়ন",
    bengali: "উন্নয়ন",
    text: "স্বচ্ছ হিসাব ও সদস্যদের অগ্রগতি",
  },
];

export function HomeClient() {
  const { user, isHydrated } = useAuth();

  return (
    <MotionConfig reducedMotion="user">
    <div className="home-page flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(186,230,253,0.55),transparent_65%)]" />
          <div className="mx-auto grid w-full max-w-5xl items-center gap-7 px-5 pt-8 pb-9 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-[1.12fr_1fr] lg:gap-12 lg:py-20">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-sky-800">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                ছোট পদক্ষেপে, একসঙ্গে এগিয়ে চলা
              </div>
              <h1 id="hero-title" className="mt-5 text-[clamp(2rem,8.8vw,3.5rem)] leading-[1.35] font-bold tracking-tight text-[#07286d] sm:mt-6">
                আজকের সঞ্চয়,
                <span className="block">আগামীর</span>
                <span className="block text-sky-600">সম্মিলিত সম্ভাবনা।</span>
              </h1>
              <p className="mt-4 max-w-md text-[15px] leading-[1.85] text-slate-600 sm:mt-5 sm:text-base">
                নিয়মিত সঞ্চয় থেকে যৌথ মূলধন। একতার সঙ্গে বাস্তব উদ্যোগে বিনিয়োগের পথে এগিয়ে চলুন।
              </p>

              <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:gap-3">
                <Link
                  href={isHydrated && user ? dashboardPath() : "/register"}
                  className="group inline-flex min-h-13 items-center justify-center gap-3 rounded-2xl bg-[#0a3b9e] px-6 text-base font-semibold text-white shadow-[0_8px_20px_-6px_rgba(10,59,158,0.4)] transition-colors hover:bg-[#07286d] sm:min-w-44"
                >
                  {isHydrated && user ? "ড্যাশবোর্ডে যান" : "সদস্য হোন"}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold text-sky-800 transition-colors hover:bg-sky-100/70 sm:border sm:border-sky-200 sm:bg-white/70"
                >
                  যেভাবে কাজ করে
                  <ArrowDown aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>
              {(!isHydrated || !user) && (
                <p className="mt-2 flex min-h-11 items-center justify-center gap-1 text-sm text-slate-500 sm:justify-start">
                  ইতিমধ্যে সদস্য?
                  <Link href="/login" className="inline-flex min-h-11 items-center px-1 font-semibold text-sky-800 underline decoration-sky-300 underline-offset-4 hover:decoration-sky-700">লগইন করুন</Link>
                </p>
              )}
            </div>

            <div className="relative min-w-0 rounded-[28px] bg-[#07286d] p-5 text-white shadow-[0_24px_60px_-30px_rgba(7,40,109,0.5)] sm:p-7 lg:py-8">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]">
                <div className="absolute -top-24 -right-20 h-64 w-64 rounded-full border border-white/10" />
                <div className="absolute -top-16 -right-12 h-48 w-48 rounded-full border border-white/10 bg-sky-400/5" />
              </div>
              <div className="relative flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white sm:h-16 sm:w-16">
                  <BrandMark size={56} decorative className="h-12 w-12 sm:h-14 sm:w-14" />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-bold sm:text-lg">একতা ডেভেলপমেন্ট গ্রুপ</p>
                  <p className="mt-1 text-xs text-sky-200">সঞ্চয় · বিনিয়োগ · উন্নয়ন</p>
                </div>
              </div>

              <div className="relative mt-6 sm:mt-8">
                <p className="text-xs font-medium text-sky-200">একতার শক্তি</p>
                <h2 className="mt-2 text-2xl leading-snug font-semibold sm:text-[28px]">আপনার ছোট সঞ্চয়।<br /><span className="text-sky-300">সবার বড় সম্ভাবনা।</span></h2>
              </div>

              <ol className="relative mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-3">
                {[
                  { icon: CalendarCheck2, title: "মাসিক সঞ্চয়", detail: "নিয়মিত জমা", number: "০১" },
                  { icon: Users, title: "যৌথ তহবিল", detail: "সবার অংশগ্রহণ", number: "০২" },
                  { icon: TrendingUp, title: "বিনিয়োগ", detail: "বাস্তব উদ্যোগ", number: "০৩" },
                ].map((step) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.title} className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] px-2.5 py-3.5 sm:px-3 sm:py-4">
                      <div className="flex items-center justify-between gap-1">
                        <Icon aria-hidden="true" className="h-5 w-5 text-sky-300" strokeWidth={1.7} />
                        <span aria-hidden="true" className="text-[10px] font-medium text-sky-200/80">{step.number}</span>
                      </div>
                      <h3 className="mt-3 text-xs leading-relaxed font-semibold sm:text-sm">{step.title}</h3>
                      <p className="mt-1 text-[10px] leading-relaxed text-sky-200 sm:text-xs">{step.detail}</p>
                    </li>
                  );
                })}
              </ol>
              <div className="relative mt-5 flex items-center gap-2 border-t border-white/15 pt-4 text-xs leading-relaxed text-sky-100 sm:mt-6">
                <Users aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-300" />
                একসঙ্গে সঞ্চয়, একসঙ্গে এগিয়ে চলা।
              </div>
            </div>
          </div>
        </section>
        {/* Signature Animated Deposit -> Pool -> Invest -> Growth Illustration */}
        <CycleIllustration />

        {/* Ultra-Minimal 3-Pillar Strip */}
        <section className="mx-auto w-full max-w-5xl px-4 pb-12 sm:px-6">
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
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:max-w-5xl sm:flex-row sm:px-6">
          <p className="text-[12.5px] font-medium text-slate-500">
            © ২০২৬{" "}
            <span className="font-semibold text-[#07286d]">
              একতা ডেভেলপমেন্ট গ্রুপ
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
