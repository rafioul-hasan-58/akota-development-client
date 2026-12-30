import { DashboardClient } from "@/components/DashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";

export default function AdmissionsPage() {
  return <DashboardGuard><DashboardClient initialAdminTab="admissions" /></DashboardGuard>;
}
