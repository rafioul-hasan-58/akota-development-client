"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Banknote, ChartNoAxesCombined, Layers3, ReceiptText, RefreshCw, Users, Wallet, type LucideIcon } from "lucide-react";
import { errorMessage } from "@/lib/api";
import { formatNumber } from "@/lib/locale";
import { bdt, paymentsApi } from "@/lib/payments";
import { usersApi } from "@/lib/users";
import type { AdminTab } from "./AdminDashboardClient";

type Summary = {
  request: number;
  fund: number | null;
  members: number | null;
  shares: number | null;
  errors: string[];
};

export function AdminOverview({ setTab }: { setTab: (tab: AdminTab) => void }) {
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<Summary | null>(null);
  const current = result?.request === request ? result : null;
  const loading = !current;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [fund, members] = await Promise.allSettled([
        paymentsApi.own(new Date().getFullYear()),
        usersApi.listAll(),
      ]);
      if (cancelled) return;
      const users = members.status === "fulfilled" ? members.value : null;
      const errors: string[] = [];
      if (fund.status === "rejected") errors.push(`তহবিল: ${errorMessage(fund.reason)}`);
      if (members.status === "rejected") errors.push(`সদস্য: ${errorMessage(members.reason)}`);
      setResult({
        request,
        fund: fund.status === "fulfilled" ? fund.value.data.totalFund : null,
        members: users?.length ?? null,
        shares: users ? users.reduce((sum, user) => sum + (user.shares ?? 0), 0) : null,
        errors,
      });
    }
    void load();
    return () => { cancelled = true; };
  }, [request]);

  const number = (value: number | null | undefined) => value == null ? "—" : formatNumber(value);
  const detail = (value: number | null | undefined, description: string) => loading ? "লোড হচ্ছে…" : value == null ? "তথ্য লোড হয়নি" : description;

  return <section aria-labelledby="admin-overview-title" className="space-y-3 text-[#07286d] sm:space-y-4">
    <div className="flex items-center justify-between gap-3">
      <div><h1 id="admin-overview-title" className="text-xl font-extrabold">অ্যাডমিন ওভারভিউ</h1><p className="mt-1 text-xs text-slate-500">সমিতির আর্থিক ও সদস্যদের সারসংক্ষেপ</p></div>
      <button type="button" disabled={loading} onClick={() => setRequest(value => value + 1)} aria-label="সারসংক্ষেপ রিফ্রেশ করুন" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-soft text-sky-800 transition hover:bg-sky-soft-hover disabled:opacity-50"><RefreshCw aria-hidden="true" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /></button>
    </div>

    {current && current.errors.length > 0 && <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"><p className="font-semibold">কিছু তথ্য লোড হয়নি। আবার রিফ্রেশ করুন।</p><ul className="mt-2 space-y-1">{current.errors.map(error => <li key={error}>{error}</li>)}</ul></div>}

    <div aria-busy={loading} className="grid grid-cols-2 gap-2 sm:gap-3">
      <article className="relative col-span-2 min-w-0 overflow-hidden rounded-2xl bg-gradient-to-br from-sky-500 via-sky-600 to-[#0a3b9e] p-3 text-white shadow-md shadow-sky-200/60 sm:p-4">
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 h-44 w-44 rounded-full border-[24px] border-white/10" />
        <div className="relative flex items-center justify-between gap-2"><h2 className="text-xs font-semibold sm:text-sm">মোট তহবিল</h2><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:h-9 sm:w-9"><Wallet aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" /></span></div>
        <p className="relative mt-1 break-words text-2xl font-extrabold tabular-nums sm:text-3xl">{current?.fund == null ? "—" : bdt(current.fund)}</p>
        <p className="relative mt-1 text-[11px] leading-relaxed text-sky-50 sm:text-xs">{detail(current?.fund, "সব বছরের মোট জমাকৃত মূলধন · জরিমানা বাদে")}</p>
        <button type="button" onClick={() => setTab("deposits")} className="relative mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/15 px-3 text-xs font-semibold transition hover:bg-white/25">জমার তালিকা<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></button>
      </article>

      <MetricCard title="মোট লোন" value="—" description="লোন কার্যক্রম এখনো চালু হয়নি" icon={Banknote} />
      <MetricCard title="মোট রেভিনিউ" value="—" description="আয়ের তথ্য এখনো পাওয়া যায়নি" icon={ChartNoAxesCombined} />
      <MetricCard title="মোট সদস্য" value={number(current?.members)} description={detail(current?.members, "সকল নিবন্ধিত সদস্য")} icon={Users} />
      <MetricCard title="মোট শেয়ার" value={number(current?.shares)} description={detail(current?.shares, "সকল সদস্যের বর্তমান শেয়ার")} icon={Layers3} />
    </div>
    {loading && <p role="status" className="sr-only">সারসংক্ষেপ লোড হচ্ছে…</p>}

    <div className="rounded-2xl border border-sky-100 bg-white p-3 sm:p-4">
      <h2 className="text-sm font-bold">দ্রুত কার্যক্রম</h2>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setTab("members")} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-soft px-3 py-2 text-xs font-semibold text-sky-800 transition hover:bg-sky-soft-hover"><Users aria-hidden="true" className="h-4 w-4 shrink-0" />সদস্য তালিকা</button>
        <button type="button" onClick={() => setTab("deposits")} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-soft px-3 py-2 text-xs font-semibold text-sky-800 transition hover:bg-sky-soft-hover"><ReceiptText aria-hidden="true" className="h-4 w-4 shrink-0" />মাসিক পেমেন্ট</button>
      </div>
    </div>
  </section>;
}

function MetricCard({ title, value, description, icon: Icon }: { title: string; value: string; description: string; icon: LucideIcon }) {
  return <article className="min-w-0 rounded-2xl border border-sky-100 bg-white p-3 shadow-sm shadow-sky-100/50 sm:p-4">
    <div className="flex items-center gap-2">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-soft text-sky-800 sm:h-8 sm:w-8"><Icon aria-hidden="true" className="h-4 w-4" /></span>
      <h2 className="min-w-0 text-[11px] font-semibold text-slate-600 sm:text-xs">{title}</h2>
    </div>
    <p className="mt-2 break-words text-xl font-extrabold leading-tight tabular-nums sm:text-2xl">{value}</p>
    <p className="mt-1 text-[11px] leading-snug text-slate-500">{description}</p>
  </article>;
}
