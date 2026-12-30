import { DashboardClient } from "@/components/DashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";

export default function ProfilePage() {
  return <DashboardGuard><DashboardClient initialTab="profile" /></DashboardGuard>;
}
