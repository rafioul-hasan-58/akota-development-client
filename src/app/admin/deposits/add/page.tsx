import { DashboardClient } from "@/components/DashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";

export default function AddDepositPage() {
  return <DashboardGuard><DashboardClient initialAdminTab="deposits" depositForm /></DashboardGuard>;
}
