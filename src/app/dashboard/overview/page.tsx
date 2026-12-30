import { DashboardClient } from "@/components/DashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";

export default function OverviewPage() {
  return <DashboardGuard><DashboardClient initialTab="overview" /></DashboardGuard>;
}
