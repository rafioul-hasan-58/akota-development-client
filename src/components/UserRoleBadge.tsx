import { ShieldCheck } from "lucide-react";
import type { UserProfile } from "@/lib/api";

export function UserRoleBadge({ role }: { role: UserProfile["role"] }) {
  const admin = role === "ADMIN" || role === "SUPER_ADMIN";
  return <span className="inline-flex max-w-full items-center justify-center gap-1 rounded-full bg-sky-soft px-2 py-1 text-[11px] font-semibold text-sky-800">
    {admin && <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
    {role === "SUPER_ADMIN" ? "সুপার অ্যাডমিন" : role === "ADMIN" ? "অ্যাডমিন" : "সদস্য"}
  </span>;
}
