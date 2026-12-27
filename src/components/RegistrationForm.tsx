"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, UserPlus } from "lucide-react";

const inputClass = "h-12 w-full rounded-2xl border border-sky-200 bg-sky-50/40 px-4 text-sm text-[#07286d] placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100";

export function RegistrationForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!String(form.get("name")).trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (form.get("password") !== form.get("confirmPassword")) {
      setError("Your passwords do not match. Please try again.");
      return;
    }
    // No account service is configured yet. Never store credentials locally
    // or report a successful registration without creating a real account.
    setError("Online registration is not available yet. Please contact Akota Group to arrange membership. Your details have not been submitted or saved.");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex h-16 w-full max-w-md items-center justify-between px-5">
        <Link href="/" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-sm font-semibold text-sky-700 ring-1 ring-sky-100"><ArrowLeft className="h-4 w-4" /> Home</Link>
        <Link href="/login" className="text-sm font-semibold text-sky-700 hover:underline">Sign in</Link>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-5 pt-4 pb-12">
        <div className="auth-card rounded-[28px] border border-sky-100 bg-white/95 p-6 shadow-[0_22px_50px_-20px_rgba(14,165,233,0.3)]">
          <div className="text-center">
            <Image src="/images/akota-logo.jpg" width={64} height={64} alt="Akota Development Group" className="mx-auto rounded-2xl ring-2 ring-sky-100" priority />
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-sky-600"><UserPlus className="h-4 w-4" /> Grow together</span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#07286d]">Create your account</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">Start your journey with Akota Development Group.</p>
          </div>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div><label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-slate-600">Full name</label><input id="name" name="name" autoComplete="name" placeholder="Your full name" required maxLength={100} className={inputClass} /></div>
            <div><label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-600">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className={inputClass} /></div>
            <div><label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-slate-600">Phone number <span className="font-normal text-slate-400">(optional)</span></label><input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="Your phone number" className={inputClass} /></div>
            <div>
              <label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold text-slate-600">Password</label>
              <div className="relative">
                <input id="new-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Create a password" required minLength={8} aria-describedby="password-hint" className={`${inputClass} pr-12`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide passwords" : "Show passwords"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-2xl text-slate-500 hover:text-sky-600">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
              <p id="password-hint" className="mt-1.5 text-xs text-slate-500">Use at least 8 characters.</p>
            </div>
            <div><label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold text-slate-600">Confirm password</label><input id="confirm-password" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Re-enter your password" required minLength={8} className={inputClass} /></div>
            {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-3 text-sm leading-relaxed text-rose-700">{error}</p>}
            <button type="submit" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-[#0a4db8] text-sm font-semibold text-white shadow-lg shadow-sky-200 transition hover:brightness-110 active:scale-[0.98]">Create account <ArrowRight className="h-4 w-4" /></button>
            <p className="text-center text-xs leading-relaxed text-slate-500">Online registration is coming soon. Account creation is currently unavailable.</p>
          </form>
          <p className="mt-6 border-t border-sky-100 pt-5 text-center text-sm text-slate-500">Already a member? <Link href="/login" className="font-semibold text-sky-700 hover:underline">Sign in</Link></p>
        </div>
      </main>
    </div>
  );
}
