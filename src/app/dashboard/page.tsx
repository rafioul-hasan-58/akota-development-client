import { DashboardClient } from "@/components/DashboardClient";
import { DashboardGuard } from "@/components/DashboardGuard";
import { Suspense } from "react";
import { redirect } from "next/navigation";

type DashboardPageProps = { searchParams: Promise<{ tab?: string; admin?: string }> };

export default function DashboardPage(props: DashboardPageProps) {
  return <Suspense fallback={<p role="status" className="p-8 text-center text-sky-700">ড্যাশবোর্ড লোড হচ্ছে…</p>}><DashboardContent {...props} /></Suspense>;
}

async function DashboardContent({ searchParams }: DashboardPageProps) {
  const { tab, admin } = await searchParams;
  if (admin === "members") redirect("/admin/users");
  const initialTab = tab === "activity" ? "deposits" : tab === "deposits" || tab === "investments" || tab === "profile" ? tab : "overview";
  const initialAdminTab = admin === "overview" || admin === "members" || admin === "investments" || admin === "loans" || admin === "settings" ? admin : null;
  if (!initialAdminTab) redirect(`/dashboard/${initialTab}`);
  return <DashboardGuard><DashboardClient key={`${initialTab}:${initialAdminTab}`} initialTab={initialTab} initialAdminTab={initialAdminTab} /></DashboardGuard>;
}
