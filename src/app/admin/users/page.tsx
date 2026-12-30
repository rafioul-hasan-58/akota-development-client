import { DashboardClient } from "@/components/DashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";

export default function UsersPage() {
  return <DashboardGuard><DashboardClient initialAdminTab="members" /></DashboardGuard>;
}
