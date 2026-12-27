"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authApi, errorMessage, validatePassword } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export function ChangePassword() {
  const { clearSession } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      const current = String(form.get("currentPassword") ?? "");
      const next = String(form.get("newPassword") ?? "");
      validatePassword(next);
      if (next === current) throw new Error("নতুন পাসওয়ার্ড আগেরটি থেকে আলাদা হতে হবে।");
      if (next !== form.get("confirmPassword")) throw new Error("পাসওয়ার্ড দুটি মেলেনি।");
      setBusy(true);
      await authApi.changePassword(current, next);
      clearSession();
      router.replace("/login");
    } catch (cause) { setError(errorMessage(cause)); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-5 space-y-3 rounded-2xl border border-sky-100 bg-white p-5"><h2 className="font-bold text-[#07286d]">পাসওয়ার্ড পরিবর্তন</h2><p className="text-xs leading-relaxed text-slate-500">পাসওয়ার্ড পরিবর্তন হলে সব ডিভাইস থেকে লগআউট হবে। নতুন পাসওয়ার্ড দিয়ে আবার লগইন করুন।</p><fieldset disabled={busy} className="space-y-3">{[["currentPassword", "বর্তমান পাসওয়ার্ড"], ["newPassword", "নতুন পাসওয়ার্ড"], ["confirmPassword", "নতুন পাসওয়ার্ড নিশ্চিত করুন"]].map(([name, label]) => <label key={name} className="block text-sm text-slate-600">{label}<input type="password" name={name} required minLength={name === "currentPassword" ? undefined : 8} autoComplete={name === "currentPassword" ? "current-password" : "new-password"} className="mt-1 min-h-11 w-full rounded-xl border border-sky-200 px-3" /></label>)}{error && <p role="alert" className="text-sm text-rose-700">{error}</p>}<button type="submit" className="min-h-11 rounded-xl bg-sky-700 px-4 font-semibold text-white">{busy ? "অপেক্ষা করুন..." : "পাসওয়ার্ড পরিবর্তন করুন"}</button></fieldset></form>;
}
