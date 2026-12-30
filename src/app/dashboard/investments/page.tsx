import { DashboardClient } from "@/components/DashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";

export default function InvestmentsPage() {
  return <DashboardGuard><DashboardClient initialTab="investments" /></DashboardGuard>;
}
