"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authApi, errorMessage, validatePassword } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, UserPlus } from "lucide-react";

const inputClass = "h-12 w-full rounded-2xl border border-sky-200 bg-sky-50/40 px-4 text-sm text-[#07286d] placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100";

export function RegistrationForm() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const form = new FormData(event.currentTarget);
    setError(""); setSubmitting(true);
    try {
      const name = String(form.get("name") ?? "").trim();
      const password = String(form.get("password") ?? "");
      if (name.length < 2 || name.length > 100) throw new Error("নাম ২–১০০ অক্ষরের হতে হবে।");
      validatePassword(password);
      if (password !== form.get("confirmPassword")) throw new Error("পাসওয়ার্ড দুটি মেলেনি।");
      const result = await authApi.register(name, String(form.get("email") ?? ""), password);
      setSuccess(result.message || "নিবন্ধন হয়েছে। এখন লগইন করুন।");
      router.replace("/login");
    } catch (cause) { setError(errorMessage(cause)); }
    finally { setSubmitting(false); }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex h-16 w-full max-w-md items-center justify-between px-5">
        <Link href="/" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-sm font-semibold text-sky-700 ring-1 ring-sky-100"><ArrowLeft className="h-4 w-4" /> হোম</Link>
        <Link href="/login" className="text-sm font-semibold text-sky-700 hover:underline">লগইন</Link>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-5 pt-4 pb-12">
        <div className="auth-card rounded-[28px] border border-sky-100 bg-white/95 p-6 shadow-[0_22px_50px_-20px_rgba(14,165,233,0.3)]">
          <div className="text-center">
            <Image src="/images/akota-logo.jpg" width={64} height={64} alt="একতা ডেভেলপমেন্ট গ্রুপ" className="mx-auto rounded-2xl ring-2 ring-sky-100" priority />
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-sky-600"><UserPlus className="h-4 w-4" /> একসঙ্গে এগিয়ে চলুন</span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#07286d]">অ্যাকাউন্ট তৈরি করুন</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">একতা ডেভেলপমেন্ট গ্রুপের সঙ্গে পথচলা শুরু করুন।</p>
          </div>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div><label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-slate-600">পূর্ণ নাম (ইংরেজিতে)</label><input id="name" name="name" autoComplete="name" placeholder="আপনার পূর্ণ নাম" required minLength={2} maxLength={100} className={inputClass} /></div>
            <div><label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-600">ইমেইল ঠিকানা</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className={inputClass} /></div>
            <div>
              <label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold text-slate-600">পাসওয়ার্ড</label>
              <div className="relative">
                <input id="new-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="একটি পাসওয়ার্ড তৈরি করুন" required minLength={8} aria-describedby="password-hint" className={`${inputClass} pr-12`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-2xl text-slate-500 hover:text-sky-600">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
              <p id="password-hint" className="mt-1.5 text-xs text-slate-500">অন্তত ৮ অক্ষর, সর্বোচ্চ ৭২ UTF-8 বাইট।</p>
            </div>
            <div><label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold text-slate-600">পাসওয়ার্ড নিশ্চিত করুন</label><input id="confirm-password" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="পাসওয়ার্ড আবার লিখুন" required minLength={8} className={inputClass} /></div>
            {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-3 text-sm leading-relaxed text-rose-700">{error}</p>}
            <button type="submit" disabled={submitting || !!success} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-[#0a4db8] text-sm font-semibold text-white shadow-lg shadow-sky-200 transition hover:brightness-110 active:scale-[0.98]">{submitting ? "নিবন্ধন হচ্ছে..." : "অ্যাকাউন্ট তৈরি করুন"} <ArrowRight className="h-4 w-4" /></button>
            {success && <p role="status" className="text-sm text-emerald-700">{success}</p>}
          </form>
          <p className="mt-6 border-t border-sky-100 pt-5 text-center text-sm text-slate-500">ইতিমধ্যে সদস্য? <Link href="/login" className="font-semibold text-sky-700 hover:underline">লগইন</Link></p>
        </div>
      </main>
    </div>
  );
}
