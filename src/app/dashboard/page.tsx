import { DashboardClient } from "@/components/DashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";

export default function DashboardPage() {
  return <DashboardGuard role="user"><DashboardClient /></DashboardGuard>;
}
