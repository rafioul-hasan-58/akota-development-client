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
import { dashboardPath, type AccountRole } from "@/lib/mock-data";

export default function LoginPage() {
  const router = useRouter();
  const { user, login } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [role, setRole] = useState<AccountRole>("user");

  const signIn = (selectedRole: AccountRole, value?: string) => {
    setError("");
    setSubmitting(true);
    if (!login(value, selectedRole)) {
      setError("Browser storage is unavailable. Enable site storage and try again.");
      setSubmitting(false);
      return;
    }
    router.replace(dashboardPath(selectedRole));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError("Please enter your member email or phone number.");
      return;
    }
    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }
    signIn(role, identifier);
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
          <span>Home</span>
        </Link>
        {user && (
          <Link
            href={dashboardPath(user.accountRole)}
            className="text-[13px] font-semibold text-sky-600 hover:underline"
          >
            Go to Dashboard →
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
                alt="Akota Development Group"
                fill
                sizes="80px"
                className="object-cover"
                priority
              />
            </div>
            <h1 className="mt-4 text-[22px] font-extrabold tracking-tight text-[#07286d]">
              {role === "admin" ? "Admin Login" : "Shareholder Login"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">Welcome back. Grow together with Akota.</p>
            <p className="font-bengali mt-0.5 text-[13px] font-medium text-sky-600">
              একতা ডেভেলপমেন্ট গ্রুপ
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-sky-100 bg-sky-50 p-4">
            <p className="text-sm font-bold text-sky-900">Explore the demo</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">Use a demo account below, or select a role and enter any email or phone and any password. No real account is created.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" disabled={submitting} onClick={() => signIn("user")} className="rounded-xl bg-white px-3 py-3 text-sm font-semibold text-sky-800 ring-1 ring-sky-200 disabled:opacity-50">Demo user</button>
              <button type="button" disabled={submitting} onClick={() => signIn("admin")} className="rounded-xl bg-[#07286d] px-3 py-3 text-sm font-semibold text-white disabled:opacity-50">Demo admin</button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <fieldset className="grid grid-cols-2 gap-2">
              <legend className="mb-2 text-sm font-semibold text-slate-600">Sign in as</legend>
              {(["user", "admin"] as const).map((option) => (
                <label key={option} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-semibold ${role === option ? "border-sky-500 bg-sky-50 text-sky-800" : "border-slate-200 text-slate-500"}`}>
                  <input type="radio" name="role" value={option} checked={role === option} onChange={() => setRole(option)} />
                  {option === "user" ? "Shareholder" : "Admin"}
                </label>
              ))}
            </fieldset>
            <div>
              <label
                htmlFor="identifier"
                className="mb-1.5 block text-[12.5px] font-semibold text-slate-600"
              >
                Member Email or Phone
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sky-500" />
                <input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Email or phone number"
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
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sky-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                  className="h-12 w-full rounded-2xl border border-sky-200/90 bg-sky-50/40 pr-11 pl-10 text-[14px] text-[#07286d] placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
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
              <span>{submitting ? "Signing in..." : "Sign In"}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
            </button>
          </form>

          <p className="mt-6 border-t border-sky-100 pt-5 text-center text-sm text-slate-500">
            New to Akota Group?{" "}
            <Link href="/register" className="font-semibold text-sky-700 hover:underline">
              Create an account
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
