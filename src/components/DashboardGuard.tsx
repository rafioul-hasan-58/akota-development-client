"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export function DashboardGuard({ children }: { children: ReactNode }) {
  const { user, isHydrated, sessionError, reloadProfile } = useAuth();
  const router = useRouter();
  useEffect(() => { if (isHydrated && !user && !sessionError) router.replace("/login"); }, [isHydrated, user, sessionError, router]);
  if (sessionError && !user) return <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6"><p role="alert">{sessionError}</p><button onClick={() => void reloadProfile()} className="rounded-xl bg-sky-700 px-5 py-3 text-white">আবার চেষ্টা করুন</button></main>;
  if (!isHydrated || !user) return <p role="status" className="p-8 text-center text-sky-700">আপনার ড্যাশবোর্ড লোড হচ্ছে...</p>;
  return children;
}
