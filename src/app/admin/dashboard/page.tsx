import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";

export default function AdminDashboardPage() {
  return <DashboardGuard role="admin"><AdminDashboardClient /></DashboardGuard>;
}
