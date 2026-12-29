"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, authApi, errorMessage, validatePassword } from "@/lib/api";
import { latinDigits } from "@/lib/profile";
import { motion, MotionConfig } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import { OtpInput } from "@/components/OtpInput";
import { formatNumber } from "@/lib/locale";
import { useAuth } from "@/components/AuthProvider";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [email, setEmail] = useState("");
  const [credential, setCredential] = useState<{ token: string; expires: number } | null>(null);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(0);
  const [otpInvalid, setOtpInvalid] = useState(false);
  const [otpAttempt, setOtpAttempt] = useState(0);
  const [otpVersion, setOtpVersion] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { clearSession } = useAuth();
  const router = useRouter();
  const remaining = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const expired = !!credential && now >= credential.expires;
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  function waitForResend(seconds = 60) { const current = Date.now(); setNow(current); setResendAt(current + seconds * 1000); }
  function showError(cause: unknown) { setError(errorMessage(cause)); if (cause instanceof ApiError && cause.status === 429) waitForResend(cause.retryAfter); }
  async function resend() {
    if (busy || remaining) return;
    setBusy(true); setError("");
    try {
      const result = await authApi.sendOtp(email);
      setCredential(null); setStep("otp"); setOtpVersion(value => value + 1); setOtpInvalid(false); waitForResend(); setMessage(result.message || "অ্যাকাউন্টটি উপযুক্ত হলে কোড পাঠানো হবে।");
    } catch (cause) { showError(cause); }
    finally { setBusy(false); }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setError(""); setBusy(true);
    try {
      if (step === "email") {
        const normalized = email.trim().toLowerCase();
        const result = await authApi.forgotPassword(normalized);
        setEmail(normalized); setCredential(null); setStep("otp"); waitForResend();
        setMessage(result.message || "অ্যাকাউন্টটি উপযুক্ত হলে কোড পাঠানো হবে।");
      } else if (step === "otp") {
        const otp = latinDigits(String(form.get("otp") ?? "").trim());
        if (!/^\d{6}$/.test(otp)) throw new Error("৬ সংখ্যার কোড লিখুন।");
        const result = await authApi.verifyOtp(email, otp);
        if (!result.data.resetToken || !result.data.expiresInSeconds) throw new Error("কোড যাচাইয়ের উত্তর সঠিক নয়। আবার কোড নিন।");
        setCredential({ token: result.data.resetToken, expires: Date.now() + result.data.expiresInSeconds * 1000 });
        setStep("password"); setMessage(result.message || "কোড যাচাই হয়েছে।");
      } else {
        if (!credential || Date.now() >= credential.expires) throw new Error("সময়সীমা শেষ। নতুন কোড নিন।");
        const password = String(form.get("newPassword") ?? "");
        validatePassword(password);
        if (password !== form.get("confirmPassword")) throw new Error("পাসওয়ার্ড দুটি মেলেনি।");
        const result = await authApi.resetPassword(email, credential.token, password);
        setCredential(null); clearSession(); setMessage(result.message || "পাসওয়ার্ড পরিবর্তিত হয়েছে।");
        router.replace("/login");
      }
    } catch (cause) {
      if (step === "otp" && (!(cause instanceof ApiError) || [400, 401, 422].includes(cause.status))) { setOtpInvalid(true); setOtpAttempt(value => value + 1); }
      showError(cause);
    }
    finally { setBusy(false); }
  }
  const titles = { email: "পাসওয়ার্ড ভুলে গেছেন?", otp: "কোড যাচাই করুন", password: "নতুন করে শুরু করুন" };
  const inputClass = "mt-2 h-12 w-full rounded-xl border border-sky-200 bg-slate-50/60 px-4 text-sm text-[#07286d] outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100";
  return <MotionConfig reducedMotion="user"><main className="relative mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-5 py-6">
    <Link href="/login" className="mb-6 inline-flex min-h-11 items-center gap-2 self-start rounded-full px-3 text-sm font-semibold text-sky-700 transition hover:bg-white">লগইনে ফিরুন</Link>
    <section className="overflow-hidden rounded-[28px] border border-sky-100 bg-white shadow-[0_24px_60px_-24px_rgba(7,40,109,0.25)]">
      <div className="h-1.5 bg-gradient-to-r from-sky-300 via-sky-500 to-blue-700" />
      <div className="p-5 sm:p-7">
        <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#07286d]">{titles[step]}</h1>
          {message && step === "email" && <p role="status" className="mt-4 text-xs leading-5 text-sky-700">{message}</p>}
          <form onSubmit={submit} className="mt-6" aria-busy={busy}>
            <fieldset disabled={busy} className="space-y-5 disabled:opacity-70">
              {step === "email" && <label className="block text-sm font-semibold text-[#07286d]">ইমেইল ঠিকানা<input type="email" required maxLength={254} autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} className={inputClass} /></label>}
              {step === "otp" && <OtpInput key={otpVersion} invalid={otpInvalid} attempt={otpAttempt} onEdit={() => { setOtpInvalid(false); setError(""); }} />}
              {step === "password" && <>{["newPassword", "confirmPassword"].map(name => <label key={name} className="block text-sm font-semibold text-[#07286d]">{name === "newPassword" ? "নতুন পাসওয়ার্ড" : "পাসওয়ার্ড নিশ্চিত করুন"}<div className="relative"><input name={name} type={showPassword ? "text" : "password"} required minLength={8} maxLength={72} autoFocus={name === "newPassword"} autoComplete="new-password" aria-describedby="password-help" className={inputClass + " pr-12"} /><button type="button" aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)} className="absolute right-1 bottom-0 flex h-12 w-11 items-center justify-center rounded-xl text-slate-400 hover:text-sky-700">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></label>)}<p id="password-help" className="text-xs leading-5 text-slate-500">অন্তত ৮ অক্ষর ব্যবহার করুন। আগের পাসওয়ার্ডের চেয়ে আলাদা হতে হবে।</p>{expired && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">সময়সীমা শেষ। নিচের বোতাম থেকে নতুন কোড নিন।</p>}</>}
              {error && <div id="recovery-error" role="alert" className="flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-700"><span>{error}</span></div>}
              <button disabled={busy || expired || (step === "email" && remaining > 0)} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-3 text-sm font-bold text-white shadow-lg shadow-sky-200/60 transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-50">{busy ? <>অপেক্ষা করুন...</> : <>{step === "email" ? "কোড পাঠান" : step === "otp" ? "কোড যাচাই করুন" : "পাসওয়ার্ড সংরক্ষণ করুন"}</>}</button>
            </fieldset>
          </form>
          {(step === "otp" || (step === "password" && expired)) && <div className="mt-5 border-t border-slate-100 pt-3"><button type="button" disabled={busy || remaining > 0} onClick={() => void resend()} className="flex min-h-11 w-full items-center justify-center gap-2 text-sm font-semibold text-sky-700 disabled:text-slate-400">{remaining ? `${formatNumber(remaining)} সেকেন্ড পরে আবার কোড নিন` : "আবার কোড পাঠান"}</button><button type="button" disabled={busy} onClick={() => { setStep("email"); setCredential(null); setError(""); setMessage(""); setOtpInvalid(false); }} className="min-h-11 w-full text-xs text-slate-500 hover:text-sky-700">অন্য ইমেইল ব্যবহার করুন</button></div>}
          {step === "email" && remaining > 0 && <p role="status" className="mt-3 text-xs text-slate-500">আবার চেষ্টা করার আগে {formatNumber(remaining)} সেকেন্ড অপেক্ষা করুন।</p>}
        </motion.div>
      </div>
    </section>
  </main></MotionConfig>;
}
