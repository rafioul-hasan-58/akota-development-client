import { DashboardClient } from "@/components/DashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";

export default function DepositsPage() {
  return <DashboardGuard><DashboardClient initialTab="deposits" /></DashboardGuard>;
}
