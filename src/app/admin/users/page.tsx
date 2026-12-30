import { BackButton } from "@/components/BackButton";

import { DashboardGuard } from "@/components/DashboardGuard";
import { UserManagement } from "@/components/UserManagement";

export default function UsersPage() {
  return <DashboardGuard><main className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6"><BackButton href="/dashboard" /><UserManagement /></main></DashboardGuard>;
}
