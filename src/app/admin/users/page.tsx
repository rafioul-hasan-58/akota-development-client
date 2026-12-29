import Link from "next/link";
import { DashboardGuard } from "@/components/DashboardGuard";
import { UserManagement } from "@/components/UserManagement";

export default function UsersPage() {
  return <DashboardGuard><main className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6"><Link href="/dashboard" className="inline-flex min-h-11 items-center text-sm font-semibold text-sky-700">← অ্যাডমিন ড্যাশবোর্ড</Link><UserManagement /></main></DashboardGuard>;
}
