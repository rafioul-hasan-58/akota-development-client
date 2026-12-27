"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, authApi, errorMessage, validatePassword } from "@/lib/api";
import { latinDigits } from "@/lib/profile";
import { formatNumber } from "@/lib/locale";
import { useAuth } from "@/components/AuthProvider";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [email, setEmail] = useState("");
  const [credential, setCredential] = useState<{ token: string; expires: number } | null>(null);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(0);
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
      setCredential(null); setStep("otp"); waitForResend(); setMessage(result.message || "অ্যাকাউন্টটি উপযুক্ত হলে কোড পাঠানো হবে।");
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
    } catch (cause) { showError(cause); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10"><Link href="/login" className="mb-5 text-sm font-semibold text-sky-700">← লগইনে ফিরুন</Link><section className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm"><h1 className="text-xl font-bold text-[#07286d]">পাসওয়ার্ড পুনরুদ্ধার</h1><p className="mt-2 text-sm text-slate-500">{step === "email" ? "আপনার অ্যাকাউন্টের ইমেইল লিখুন।" : step === "otp" ? "ইমেইলে পাওয়া ৬ সংখ্যার কোড লিখুন। কোডের মেয়াদ ১০ মিনিট।" : "নতুন পাসওয়ার্ড লিখুন।"}</p>{message && <p role="status" className="mt-4 rounded-xl bg-sky-50 p-3 text-sm text-sky-800">{message}</p>}<form key={step} onSubmit={submit} className="mt-5 space-y-4"><fieldset disabled={busy} className="space-y-4">{step === "email" ? <label className="block text-sm">ইমেইল<input type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} className="mt-1 h-12 w-full rounded-xl border border-sky-200 px-3" /></label> : <p className="break-all text-sm text-slate-500">{email}</p>}{step === "otp" && <label className="block text-sm">যাচাইকরণ কোড<input name="otp" inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={6} className="mt-1 h-12 w-full rounded-xl border border-sky-200 px-3" /></label>}{step === "password" && <>{["newPassword", "confirmPassword"].map(name => <label key={name} className="block text-sm">{name === "newPassword" ? "নতুন পাসওয়ার্ড" : "পাসওয়ার্ড নিশ্চিত করুন"}<input name={name} type="password" required minLength={8} autoComplete="new-password" className="mt-1 h-12 w-full rounded-xl border border-sky-200 px-3" /></label>)}{expired && <p role="alert" className="text-sm text-rose-700">সময়সীমা শেষ। নতুন কোড নিন।</p>}</>}{error && <p role="alert" className="text-sm text-rose-700">{error}</p>}<button disabled={busy || expired || (step === "email" && remaining > 0)} className="h-12 w-full rounded-xl bg-sky-700 font-semibold text-white disabled:opacity-50">{busy ? "অপেক্ষা করুন..." : step === "email" ? "কোড পাঠান" : step === "otp" ? "কোড যাচাই করুন" : "পাসওয়ার্ড সংরক্ষণ করুন"}</button></fieldset></form>{step !== "email" && <><button type="button" disabled={busy || remaining > 0} onClick={() => void resend()} className="mt-4 min-h-11 w-full text-sm font-semibold text-sky-700 disabled:opacity-50">{remaining ? `${formatNumber(remaining)} সেকেন্ড পরে আবার কোড নিন` : "আবার কোড পাঠান"}</button><button type="button" disabled={busy} onClick={() => { setStep("email"); setCredential(null); setError(""); setMessage(""); }} className="min-h-11 w-full text-sm text-slate-500">অন্য ইমেইল ব্যবহার করুন</button></>}{step === "email" && remaining > 0 && <p className="mt-3 text-sm text-slate-500">আবার চেষ্টা করার আগে {formatNumber(remaining)} সেকেন্ড অপেক্ষা করুন।</p>}</section></main>;
}
