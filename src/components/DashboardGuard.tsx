"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";


// Demo navigation guard only. Real authorization must be enforced on the server.
export function DashboardGuard({ children }: { children: ReactNode }) {
  const { user, isHydrated } = useAuth();
  const router = useRouter();
  const destination = !user ? "/login" : null;

  useEffect(() => {
    if (isHydrated && destination) router.replace(destination);
  }, [isHydrated, destination, router]);

  if (!isHydrated || destination) {
    return <div role="status" className="flex min-h-screen items-center justify-center text-sm text-sky-700">আপনার ড্যাশবোর্ড লোড হচ্ছে...</div>;
  }
  return children;
}
