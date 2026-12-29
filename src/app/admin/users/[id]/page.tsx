import { Suspense } from "react";
import { DashboardGuard } from "@/components/DashboardGuard";
import { ManagedUserDetails } from "@/components/ManagedUserDetails";

export default function UserDetailsPage() {
  return <DashboardGuard><Suspense fallback={<p className="p-6" role="status">প্রোফাইল লোড হচ্ছে…</p>}><ManagedUserDetails /></Suspense></DashboardGuard>;
}
