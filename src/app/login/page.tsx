"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { dashboardPath } from "@/lib/mock-data";

export default function LoginPage() {
  const router = useRouter();
  const { user, login } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);


  const signIn = (value: string) => {
    setError("");
    setSubmitting(true);
    if (!login(value)) {
      setError("ব্রাউজারের স্টোরেজ চালু করে আবার চেষ্টা করুন।");
      setSubmitting(false);
      return;
    }
    router.replace(dashboardPath());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError("আপনার ইমেইল বা মোবাইল নম্বর লিখুন।");
      return;
    }
    if (!password.trim()) {
      setError("আপনার পাসওয়ার্ড লিখুন।");
      return;
    }
    signIn(identifier);
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Minimal top return bar */}
      <header className="mx-auto flex h-16 w-full max-w-md items-center justify-between px-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-semibold text-[#0a3b9e] ring-1 ring-sky-100 transition-colors hover:bg-sky-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>হোম</span>
        </Link>
        {user && (
          <Link
            href={dashboardPath()}
            className="text-[13px] font-semibold text-sky-600 hover:underline"
          >
            ড্যাশবোর্ডে যান →
          </Link>
        )}
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 pt-2 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="overflow-hidden rounded-[28px] border border-sky-100 bg-white/95 p-6 shadow-[0_22px_50px_-20px_rgba(14,165,233,0.3)]"
        >
          <div className="flex flex-col items-center text-center">
            <div className="relative h-20 w-20 overflow-hidden rounded-2xl ring-2 ring-sky-100 shadow-md shadow-sky-200/60">
              <Image
                src="/images/akota-logo.jpg"
                alt="একতা ডেভেলপমেন্ট গ্রুপ"
                fill
                sizes="80px"
                className="object-cover"
                priority
              />
            </div>
            <h1 className="mt-4 text-[22px] font-extrabold tracking-tight text-[#07286d]">
              লগইন করুন
            </h1>
            <p className="mt-2 text-sm text-slate-500">স্বাগতম। একতার সঙ্গে এগিয়ে চলুন।</p>
            <p className="font-bengali mt-0.5 text-[13px] font-medium text-sky-600">
              একতা ডেভেলপমেন্ট গ্রুপ
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-sky-100 bg-sky-50 p-4">
            <p className="text-sm font-bold text-sky-900">ডেমো ব্যবহার করুন</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">যেকোনো পাসওয়ার্ড দিয়ে member@akotagroup.org বা admin@akotagroup.org ব্যবহার করুন। একই লগইনে ভূমিকা অনুযায়ী সুবিধা দেখাবে। এটি শুধু ডেমো।</p>

          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="identifier"
                className="mb-1.5 block text-[12.5px] font-semibold text-slate-600"
              >
                ইমেইল বা মোবাইল
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sky-500" />
                <input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="ইমেইল বা মোবাইল নম্বর"
                  autoComplete="username"
                  required
                  className="h-12 w-full rounded-2xl border border-sky-200/90 bg-sky-50/40 pr-4 pl-10 text-[14px] text-[#07286d] placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[12.5px] font-semibold text-slate-600"
              >
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sky-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="পাসওয়ার্ড লিখুন"
                  autoComplete="current-password"
                  required
                  className="h-12 w-full rounded-2xl border border-sky-200/90 bg-sky-50/40 pr-11 pl-10 text-[14px] text-[#07286d] placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-sky-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] font-medium text-rose-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-[#0a4db8] text-[15px] font-semibold text-white shadow-lg shadow-sky-300/60 transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-70"
            >
              <span>{submitting ? "লগইন হচ্ছে..." : "লগইন করুন"}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
            </button>
          </form>

          <p className="mt-6 border-t border-sky-100 pt-5 text-center text-sm text-slate-500">
            একতা গ্রুপে নতুন?{" "}
            <Link href="/register" className="font-semibold text-sky-700 hover:underline">
              অ্যাকাউন্ট তৈরি করুন
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
