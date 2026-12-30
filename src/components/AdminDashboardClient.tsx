"use client";

import { displayStatus, formatNumber } from "@/lib/locale";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AddPayment } from "./AddPayment";
import { CashierPayments } from "./CashierPayments";
import { UserManagement } from "./UserManagement";

import { useState } from "react";


import { useAuth } from "@/components/AuthProvider";

import { PORTFOLIO_INVESTMENTS } from "@/lib/mock-data";

export type AdminTab = "overview" | "members" | "deposits" | "investments" | "loans" | "settings";
const panel = "rounded-3xl border border-sky-100 bg-white p-5 shadow-sm shadow-sky-100/50";
const action = "rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-800";

export function AdminDashboardClient({ tab, setTab, depositForm = false }: { tab: AdminTab; setTab: (tab: AdminTab) => void; depositForm?: boolean }) {
  const router = useRouter();
  const { user } = useAuth();
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [savedUpdates, setSavedUpdates] = useState(true);
  const [notice, setNotice] = useState("");

  if (user?.accountRole !== "admin") return null;

  return (
    <div>
        {notice && <p role="status" className="mb-5 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}

        {tab === "settings" && <section className={panel}><h1 className="text-lg font-bold text-[#07286d]">সেটিংস</h1><p className="mt-2 text-sm text-slate-500">এই সেশনের অ্যাডমিন বিজ্ঞপ্তির পছন্দ।</p><form onSubmit={event => { event.preventDefault(); setSavedUpdates(emailUpdates); setNotice("এই সেশনে পছন্দ সংরক্ষিত হয়েছে। কোনো ইমেইল পাঠানো হবে না।"); }}><label className="my-5 flex items-center gap-3 text-sm text-slate-700"><input type="checkbox" checked={emailUpdates} onChange={event => setEmailUpdates(event.target.checked)} className="h-5 w-5 accent-sky-700" />জমা যাচাইয়ের বিজ্ঞপ্তি গ্রহণ করুন</label><button type="submit" disabled={emailUpdates === savedUpdates} className={action + " disabled:opacity-50"}>পছন্দ সংরক্ষণ করুন</button></form></section>}
        {tab === "overview" && <section className={panel}><h1 className="text-lg font-bold">অ্যাডমিন ড্যাশবোর্ড</h1><div className="mt-4 flex gap-3"><button className={action} onClick={() => setTab("members")}>সদস্য তালিকা</button><button className={action} onClick={() => setTab("deposits")}>মাসিক পেমেন্ট</button></div></section>}

        {tab === "members" && <UserManagement />}

        {tab === "deposits" && (depositForm ? <div className="mx-auto max-w-lg space-y-4"><button type="button" onClick={() => { if (window.history.length > 1) router.back(); else router.replace("/admin/deposits"); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-sky-100 bg-white px-3 text-sm font-semibold text-sky-700 transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-sky-500"><ArrowLeft aria-hidden="true" className="h-4 w-4" />ফিরে যান</button><AddPayment /></div> : <CashierPayments />)}

        {tab === "loans" && <section className={panel}><h2 className="text-lg font-bold text-[#07286d]">লোন ম্যানেজমেন্ট</h2><p className="mt-2 text-sm text-slate-500">লোন ম্যানেজমেন্ট এখনো চালু হয়নি।</p></section>}

        {tab === "investments" && <section><h2 className="mb-4 text-lg font-bold text-[#07286d]">সম্মিলিত বিনিয়োগ</h2><div className="grid gap-4 md:grid-cols-2">{PORTFOLIO_INVESTMENTS.map((investment) => <article key={investment.id} className={panel}><div className="flex items-start justify-between gap-3"><h3 className="font-bold text-[#07286d]">{investment.sector}</h3><Status value={investment.status} /></div><p className="mt-4 text-2xl font-extrabold text-sky-700">{investment.amount}</p><p className="mt-2 text-sm text-slate-500">{investment.note}</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-sky-100"><div className="h-full rounded-full bg-sky-500" style={{ width: `${investment.allocationPct}%` }} /></div><p className="mt-2 text-xs text-slate-500">{formatNumber(investment.allocationPct)}% বরাদ্দ · {investment.expectedReturn}</p></article>)}</div></section>}
    </div>
  );
}

function Status({ value }: { value: string }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${value === "Rejected" ? "bg-rose-50 text-rose-700" : value === "Pending" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>{displayStatus(value)}</span>;
}
