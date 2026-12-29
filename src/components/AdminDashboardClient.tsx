"use client";

import { displayStatus, formatNumber } from "@/lib/locale";

import { MonthlyDeposits } from "./MonthlyDeposits";
import { UserManagement } from "./UserManagement";

import { useState } from "react";


import { ArrowUpRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

import { formatBDT, PORTFOLIO_INVESTMENTS } from "@/lib/mock-data";

const INITIAL_MEMBERS = [
  { id: "AKG-2024-018", name: "Rafioul Sourav", email: "member@akotagroup.org", shares: 2, deposited: 144000, status: "Active", createdAt: "2024-02-10T09:00:00+06:00" },
  { id: "AKG-2024-019", name: "Nusrat Jahan", email: "nusrat@example.com", shares: 3, deposited: 216000, status: "Active", createdAt: "2024-07-15T10:00:00+06:00" },
  { id: "AKG-2025-020", name: "Hasan Ahmed", email: "hasan@example.com", shares: 1, deposited: 48000, status: "Active", createdAt: "2025-03-20T11:00:00+06:00" },
  { id: "AKG-2026-021", name: "Farhana Islam", email: "farhana@example.com", shares: 2, deposited: 0, status: "Pending", createdAt: "2026-11-05T12:00:00+06:00" },
];
const INITIAL_DEPOSITS = [
  { id: "REVIEW-001", memberId: "AKG-2024-018", name: "Rafioul Sourav", amount: 4000, method: "বিকাশ", reference: "BK102", status: "Pending" },
  { id: "REVIEW-002", memberId: "AKG-2024-019", name: "Nusrat Jahan", amount: 6000, method: "ব্যাংক স্থানান্তর", reference: "BT203", status: "Pending" },
  { id: "REVIEW-003", memberId: "AKG-2025-020", name: "Hasan Ahmed", amount: 2000, method: "নগদ", reference: "NG304", status: "Pending" },
];
export type AdminTab = "overview" | "members" | "deposits" | "investments" | "loans" | "settings";
const panel = "rounded-3xl border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/50";
const action = "rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-800";

export function AdminDashboardClient({ tab, setTab }: { tab: AdminTab; setTab: (tab: AdminTab) => void }) {
  const { user } = useAuth();
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [savedUpdates, setSavedUpdates] = useState(true);
  const [members] = useState(INITIAL_MEMBERS);
  const [deposits] = useState(INITIAL_DEPOSITS);
  const [notice, setNotice] = useState("");
  const pending = deposits.filter((deposit) => deposit.status === "Pending");
  const totalDeposited = members.reduce((total, member) => total + member.deposited, 0);

  if (user?.accountRole !== "admin") return null;

  return (
    <div>
        {notice && <p role="status" className="mb-5 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}

        {tab === "settings" && <section className={panel}><h1 className="text-lg font-bold text-[#07286d]">সেটিংস</h1><p className="mt-2 text-sm text-slate-500">এই সেশনের অ্যাডমিন বিজ্ঞপ্তির পছন্দ।</p><form onSubmit={event => { event.preventDefault(); setSavedUpdates(emailUpdates); setNotice("এই সেশনে পছন্দ সংরক্ষিত হয়েছে। কোনো ইমেইল পাঠানো হবে না।"); }}><label className="my-5 flex items-center gap-3 text-sm text-slate-700"><input type="checkbox" checked={emailUpdates} onChange={event => setEmailUpdates(event.target.checked)} className="h-5 w-5 accent-sky-700" />জমা যাচাইয়ের বিজ্ঞপ্তি গ্রহণ করুন</label><button type="submit" disabled={emailUpdates === savedUpdates} className={action + " disabled:opacity-50"}>পছন্দ সংরক্ষণ করুন</button></form></section>}
        {tab === "overview" && <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {[["সক্রিয় সদস্য", members.filter((member) => member.status === "Active").length], ["নথিভুক্ত জমা", formatBDT(totalDeposited)], ["যাচাইয়ের অপেক্ষায়", pending.length], ["মোট শেয়ার", members.filter((member) => member.status === "Active").reduce((sum, member) => sum + member.shares, 0)]].map(([label, value]) => <div key={label} className={panel}><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-3 text-2xl font-extrabold text-[#07286d]">{typeof value === "number" ? formatNumber(value) : value}</p></div>)}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-3xl bg-gradient-to-br from-sky-500 to-[#07286d] p-6 text-white">
              <p className="text-sm text-sky-100">জমা যাচাইয়ের তালিকা</p><h2 className="mt-3 text-3xl font-extrabold">{formatBDT(pending.reduce((sum, item) => sum + item.amount, 0))}</h2><p className="mt-2 text-sm text-sky-100">মোট {formatNumber(pending.length)}  টি জমা অপেক্ষমাণ।</p>
              <button type="button" onClick={() => setTab("deposits")} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-sky-800">জমা যাচাই করুন <ArrowUpRight className="h-4 w-4" /></button>
            </section>
            <section className={panel}><h2 className="text-lg font-bold text-[#07286d]">সদস্যপদের আবেদন</h2><p className="mt-2 text-sm leading-relaxed text-slate-500">{formatNumber(members.filter((member) => member.status === "Pending").length)}  টি আবেদন অপেক্ষমাণ। সদস্য তালিকা থেকে সদস্যপদ সক্রিয় করুন।</p><button type="button" onClick={() => setTab("members")} className={`${action} mt-6`}>সদস্য তালিকা দেখুন</button></section>
          </div>
        </div>}

        {tab === "members" && <UserManagement />}

        {tab === "deposits" && <MonthlyDeposits />}

        {tab === "loans" && <section className={panel}><h2 className="text-lg font-bold text-[#07286d]">লোন ম্যানেজমেন্ট</h2><p className="mt-2 text-sm text-slate-500">লোন ম্যানেজমেন্ট এখনো চালু হয়নি।</p></section>}

        {tab === "investments" && <section><h2 className="mb-4 text-lg font-bold text-[#07286d]">সম্মিলিত বিনিয়োগ</h2><div className="grid gap-4 md:grid-cols-2">{PORTFOLIO_INVESTMENTS.map((investment) => <article key={investment.id} className={panel}><div className="flex items-start justify-between gap-3"><h3 className="font-bold text-[#07286d]">{investment.sector}</h3><Status value={investment.status} /></div><p className="mt-4 text-2xl font-extrabold text-sky-700">{investment.amount}</p><p className="mt-2 text-sm text-slate-500">{investment.note}</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-sky-100"><div className="h-full rounded-full bg-sky-500" style={{ width: `${investment.allocationPct}%` }} /></div><p className="mt-2 text-xs text-slate-500">{formatNumber(investment.allocationPct)}% বরাদ্দ · {investment.expectedReturn}</p></article>)}</div></section>}
    </div>
  );
}

function Status({ value }: { value: string }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${value === "Rejected" ? "bg-rose-50 text-rose-700" : value === "Pending" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>{displayStatus(value)}</span>;
}
