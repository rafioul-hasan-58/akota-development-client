"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGrid, Users, ReceiptText, PieChart, LogOut, Search, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { BrandBadge } from "@/components/BrandBadge";
import { formatBDT, PORTFOLIO_INVESTMENTS } from "@/lib/mock-data";

const INITIAL_MEMBERS = [
  { id: "AKG-2024-018", name: "Rafioul Sourav", email: "member@akotagroup.org", shares: 2, deposited: 144000, status: "Active" },
  { id: "AKG-2024-019", name: "Nusrat Jahan", email: "nusrat@example.com", shares: 3, deposited: 216000, status: "Active" },
  { id: "AKG-2025-020", name: "Hasan Ahmed", email: "hasan@example.com", shares: 1, deposited: 48000, status: "Active" },
  { id: "AKG-2026-021", name: "Farhana Islam", email: "farhana@example.com", shares: 2, deposited: 0, status: "Pending" },
];
const INITIAL_DEPOSITS = [
  { id: "REVIEW-001", memberId: "AKG-2024-018", name: "Rafioul Sourav", amount: 4000, method: "bKash", reference: "DEMO-BK102", status: "Pending" },
  { id: "REVIEW-002", memberId: "AKG-2024-019", name: "Nusrat Jahan", amount: 6000, method: "Bank transfer", reference: "DEMO-BT203", status: "Pending" },
  { id: "REVIEW-003", memberId: "AKG-2025-020", name: "Hasan Ahmed", amount: 2000, method: "Nagad", reference: "DEMO-NG304", status: "Pending" },
];
const TABS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "members", label: "Members", icon: Users },
  { id: "deposits", label: "Deposits", icon: ReceiptText },
  { id: "investments", label: "Investments", icon: PieChart },
] as const;
type Tab = (typeof TABS)[number]["id"];
const panel = "rounded-3xl border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/50";
const action = "rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-800";

export function AdminDashboardClient() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [deposits, setDeposits] = useState(INITIAL_DEPOSITS);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const pending = deposits.filter((deposit) => deposit.status === "Pending");
  const totalDeposited = members.reduce((total, member) => total + member.deposited, 0);
  const filteredMembers = members.filter((member) => `${member.name} ${member.email} ${member.id}`.toLowerCase().includes(search.trim().toLowerCase()));

  function reviewDeposit(id: string, status: "Approved" | "Rejected") {
    const deposit = deposits.find((item) => item.id === id);
    if (!deposit || deposit.status !== "Pending") return;
    setDeposits((items) => items.map((item) => item.id === id ? { ...item, status } : item));
    if (status === "Approved") {
      setMembers((items) => items.map((member) => member.id === deposit.memberId ? { ...member, deposited: member.deposited + deposit.amount } : member));
    }
    setNotice(`${deposit.reference} ${status.toLowerCase()} in this demo. No real funds were moved.`);
  }

  return (
    <div className="min-h-screen pb-10">
      <header className="sticky top-0 z-30 border-b border-sky-100 bg-white/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href="/" className="group flex items-center gap-3 font-extrabold tracking-tight text-[#07286d]"><BrandBadge /><span className="rounded-lg bg-sky-100 px-2 py-1 text-xs text-sky-700">Admin</span></Link>
          <button type="button" onClick={() => { logout(); router.replace("/login"); }} className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700"><LogOut className="h-4 w-4" /> Log out</button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="mb-6 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-800">Demo workspace · Sample records only. Review actions reset when you leave or refresh this dashboard.</div>
        <div className="mb-7">
          <p className="text-sm font-medium text-sky-600">Welcome back, {user?.name}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#07286d]">Manage your community</h1>
          <p className="mt-2 text-sm text-slate-500">Members, contributions, and collective growth in one place.</p>
        </div>
        <nav aria-label="Admin dashboard" className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-sky-100 bg-white p-2 sm:grid-cols-4">
          {TABS.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold ${tab === id ? "bg-[#07286d] text-white" : "text-slate-500 hover:bg-sky-50"}`}><Icon className="h-4 w-4" />{label}</button>)}
        </nav>
        {notice && <p role="status" className="mb-5 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}

        {tab === "overview" && <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[["Active members", members.filter((member) => member.status === "Active").length], ["Recorded deposits", formatBDT(totalDeposited)], ["Pending reviews", pending.length], ["Total shares", members.filter((member) => member.status === "Active").reduce((sum, member) => sum + member.shares, 0)]].map(([label, value]) => <div key={label} className={panel}><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-3 text-2xl font-extrabold text-[#07286d]">{value}</p></div>)}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-3xl bg-gradient-to-br from-sky-500 to-[#07286d] p-6 text-white">
              <p className="text-sm text-sky-100">Contribution review queue</p><h2 className="mt-3 text-3xl font-extrabold">{formatBDT(pending.reduce((sum, item) => sum + item.amount, 0))}</h2><p className="mt-2 text-sm text-sky-100">Across {pending.length} pending sample deposits.</p>
              <button type="button" onClick={() => setTab("deposits")} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-sky-800">Review deposits <ArrowUpRight className="h-4 w-4" /></button>
            </section>
            <section className={panel}><h2 className="text-lg font-bold text-[#07286d]">Membership requests</h2><p className="mt-2 text-sm leading-relaxed text-slate-500">{members.filter((member) => member.status === "Pending").length} pending application. Review the member directory to activate a sample membership.</p><button type="button" onClick={() => setTab("members")} className={`${action} mt-6`}>View members</button></section>
          </div>
        </div>}

        {tab === "members" && <section className={panel}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><h2 className="text-lg font-bold text-[#07286d]">Member directory</h2><label className="flex items-center gap-2 rounded-xl border border-sky-200 px-3 py-2"><Search className="h-4 w-4 text-slate-400" /><input aria-label="Search members" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or ID" className="min-w-0 bg-transparent text-sm outline-none" /></label></div>
          <div className="mt-5 divide-y divide-sky-100">
            {filteredMembers.map((member) => <div key={member.id} className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"><div className="min-w-0"><h3 className="font-bold text-[#07286d]">{member.name}</h3><p className="mt-1 break-all text-xs text-slate-500">{member.id} · {member.email}</p><p className="mt-2 text-sm text-slate-600">{member.shares} shares · {formatBDT(member.deposited)} deposited</p></div><div className="flex shrink-0 items-center gap-3"><Status value={member.status} />{member.status === "Pending" && <button type="button" className={action} onClick={() => { setMembers((items) => items.map((item) => item.id === member.id ? { ...item, status: "Active" } : item)); setNotice(`${member.name}'s sample membership is now active.`); }}>Activate</button>}</div></div>)}
            {filteredMembers.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No members match your search.</p>}
          </div>
        </section>}

        {tab === "deposits" && <section className={panel}>
          <h2 className="text-lg font-bold text-[#07286d]">Review contributions</h2><p className="mt-1 text-sm text-slate-500">January 2027 sample submissions</p>
          <div className="mt-5 space-y-3">{deposits.map((deposit) => <article key={deposit.id} className="rounded-2xl border border-sky-100 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-[#07286d]">{deposit.name}</h3><p className="mt-1 text-xs text-slate-500">{deposit.method} · {deposit.reference}</p></div><p className="font-extrabold text-[#07286d]">{formatBDT(deposit.amount)}</p></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><Status value={deposit.status} />{deposit.status === "Pending" && <div className="flex gap-2"><button type="button" aria-label={`Reject ${deposit.reference}`} onClick={() => reviewDeposit(deposit.id, "Rejected")} className="rounded-xl bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700">Reject</button><button type="button" aria-label={`Approve ${deposit.reference}`} onClick={() => reviewDeposit(deposit.id, "Approved")} className={action}>Approve</button></div>}</div></article>)}</div>
          {pending.length === 0 && <p className="mt-5 text-sm font-medium text-emerald-700">All sample deposits have been reviewed.</p>}
        </section>}

        {tab === "investments" && <section><h2 className="mb-4 text-lg font-bold text-[#07286d]">Collective portfolio · Sample overview</h2><div className="grid gap-4 md:grid-cols-2">{PORTFOLIO_INVESTMENTS.map((investment) => <article key={investment.id} className={panel}><div className="flex items-start justify-between gap-3"><h3 className="font-bold text-[#07286d]">{investment.sector}</h3><Status value={investment.status} /></div><p className="mt-4 text-2xl font-extrabold text-sky-700">{investment.amount}</p><p className="mt-2 text-sm text-slate-500">{investment.note}</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-sky-100"><div className="h-full rounded-full bg-sky-500" style={{ width: `${investment.allocationPct}%` }} /></div><p className="mt-2 text-xs text-slate-500">{investment.allocationPct}% allocation · {investment.expectedReturn}</p></article>)}</div></section>}
      </div>
    </div>
  );
}

function Status({ value }: { value: string }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${value === "Rejected" ? "bg-rose-50 text-rose-700" : value === "Pending" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>{value}</span>;
}
