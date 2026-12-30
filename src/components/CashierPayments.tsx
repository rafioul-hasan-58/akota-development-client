"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, ReceiptText } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { errorMessage } from "@/lib/api";
import { bdt, MONTHS, paymentsApi, type RecentPaymentsPage } from "@/lib/payments";
import { displayDate, formatNumber } from "@/lib/locale";
import { dhakaNow } from "@/lib/payment-calculation";

export function CashierPayments() {
  const { user } = useAuth();
  const allowed = !!user && ["ADMIN", "SUPER_ADMIN"].includes(user.role);
  if (!allowed) return <p role="alert">শুধু অ্যাডমিন মাসিক জমা দেখতে পারবেন।</p>;
  return <RecentDeposits key={user.id} />;
}

function RecentDeposits() {
  const [year, setYear] = useState(() => Number(dhakaNow().slice(0, 4)));
  const [retry, setRetry] = useState(0);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<{ key: string; data: RecentPaymentsPage | null; error: string } | null>(null);
  const requestKey = `${year}:${page}:${retry}`;
  const current = result?.key === requestKey ? result : null;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { data } = await paymentsApi.recent(year, page);
        if (cancelled) return;
        if (page > Math.max(1, data.totalPages)) { setPage(Math.max(1, data.totalPages)); return; }
        setResult({ key: requestKey, data, error: "" });
      } catch (cause) {
        if (!cancelled) setResult({ key: requestKey, data: null, error: errorMessage(cause) });
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [year, page, requestKey]);

  return <section className="mx-auto max-w-2xl space-y-5 text-[#07286d]" aria-labelledby="monthly-deposits-title">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 id="monthly-deposits-title" className="text-xl font-extrabold">মাসিক ডিপোজিট</h1><p className="mt-1 text-xs text-slate-500">সদস্যদের সাম্প্রতিক জমার তালিকা</p></div>
      <Link href="/admin/deposits/add" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-sky-800"><Plus aria-hidden="true" className="h-5 w-5" />Add Deposit</Link>
    </div>
    <div className="rounded-3xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/40 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">সাম্প্রতিক জমা</h2><label className="flex items-center gap-2 text-sm">বছর<input type="number" min={1900} max={9999} value={year} onChange={event => { const value = Number(event.target.value); if (Number.isInteger(value) && value >= 1900 && value <= 9999) { setYear(value); setPage(1); } }} className="min-h-11 w-24 rounded-xl border border-sky-200 px-3 outline-none focus:border-sky-500" /></label></div>
      {!current ? <p role="status" className="py-8 text-center text-sm text-slate-500">জমার তথ্য লোড হচ্ছে…</p> : current.error ? <div role="alert" className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700"><p>{current.error}</p><button type="button" onClick={() => setRetry(value => value + 1)} className="mt-2 min-h-11 font-semibold underline">আবার চেষ্টা করুন</button></div> : (current.data?.items.length ?? 0) === 0 ? <div className="flex flex-col items-center gap-3 py-10 text-center"><ReceiptText aria-hidden="true" className="h-9 w-9 text-sky-300" /><p className="text-sm text-slate-500">{formatNumber(year)} সালে কোনো জমা পাওয়া যায়নি।</p></div> : <ul className="space-y-3">{current.data?.items.map(deposit => <li key={deposit.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sky-50/60 p-4">
        <div className="min-w-0"><p className="break-words text-sm font-bold">{deposit.user.name}</p><p className="mt-1 text-xs text-slate-500">{deposit.user.membershipNumber ?? "সদস্য নম্বর দেওয়া হয়নি"}</p><p className="mt-2 text-xs font-semibold text-sky-700">{MONTHS[deposit.month - 1]} {formatNumber(deposit.year)}</p></div>
        <div className="text-right"><p className="font-bold">{bdt(deposit.amount + deposit.fine)}</p><p className="mt-1 text-xs text-slate-500">{displayDate(deposit.paidOn)}</p><p className="mt-1 text-xs text-emerald-700">পরিশোধিত</p></div>
      </li>)}</ul>}
      {current?.data && current.data.total > 0 && <nav aria-label="জমার তালিকার পৃষ্ঠা" className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-sky-100 pt-4">
        <button type="button" disabled={page <= 1} onClick={() => setPage(value => value - 1)} className="min-h-11 rounded-xl border border-sky-100 px-3 text-sm font-semibold text-sky-700 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40">আগের</button>
        <p role="status" className="text-xs text-slate-500">{formatNumber(current.data.page)} / {formatNumber(current.data.totalPages)} · {formatNumber(current.data.total)}টি জমা</p>
        <button type="button" disabled={page >= current.data.totalPages} onClick={() => setPage(value => value + 1)} className="min-h-11 rounded-xl border border-sky-100 px-3 text-sm font-semibold text-sky-700 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40">পরের</button>
      </nav>}
    </div>
  </section>;
}
