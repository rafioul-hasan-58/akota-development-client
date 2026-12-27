"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { dashboardPath, type AccountRole } from "@/lib/mock-data";

// Demo navigation guard only. Real authorization must be enforced on the server.
export function DashboardGuard({ role, children }: { role: AccountRole; children: ReactNode }) {
  const { user, isHydrated } = useAuth();
  const router = useRouter();
  const destination = !user ? "/login" : user.accountRole !== role ? dashboardPath(user.accountRole) : null;

  useEffect(() => {
    if (isHydrated && destination) router.replace(destination);
  }, [isHydrated, destination, router]);

  if (!isHydrated || destination) {
    return <div role="status" className="flex min-h-screen items-center justify-center text-sm text-sky-700">Loading your portal...</div>;
  }
  return children;
}
