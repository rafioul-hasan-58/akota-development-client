"use client";

import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Clock3, CircleDashed, ReceiptText, Wallet } from "lucide-react";
import { errorMessage } from "@/lib/api";
import { bdt, MONTHS, paymentsApi, type PaymentOverview } from "@/lib/payments";
import { paymentStatus } from "@/lib/payment-calculation";
import { displayDate, formatNumber } from "@/lib/locale";
import { DepositYearPicker } from "./DepositYearPicker";

const panel = "rounded-3xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/50";
const PAGE_SIZE = 6;
const METHODS = { CASH: "ক্যাশ", BKASH: "বিকাশ", NOGOD: "নগদ", BANK: "ব্যাংক" };
const STATUS = {
  upcoming: { label: "আসন্ন", icon: Clock3, color: "border-sky-200 bg-gradient-to-br from-sky-50 to-white text-sky-700", badge: "bg-sky-100 text-sky-600" },
  paid: { label: "সময়ে পরিশোধিত", icon: Check, color: "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white text-emerald-700", badge: "bg-emerald-100 text-emerald-600" },
  unpaid: { label: "অপরিশোধিত", icon: CircleDashed, color: "border-rose-200 bg-gradient-to-br from-rose-50 to-white text-rose-700", badge: "bg-rose-100 text-rose-500" },
  late: { label: "বিলম্বিত", icon: Clock3, color: "border-amber-200 bg-gradient-to-br from-amber-50 to-white text-amber-700", badge: "bg-amber-100 text-amber-600" },
  latePaid: { label: "বিলম্বে পরিশোধিত", icon: Check, color: "border-amber-200 bg-gradient-to-br from-amber-50 to-white text-amber-700", badge: "bg-amber-100 text-amber-600" },
};

export function MemberPayments({ memberId, memberName }: { memberId?: string; memberName?: string } = {}) {
  const [year, setYear] = useState(2027);
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState<{ memberId?: string; year: number; attempt: number; data: PaymentOverview | null; error: string } | null>(null);
  const current = result?.memberId === memberId && result?.year === year && result.attempt === retry ? result : null;
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    let cancelled = false;
    const request = memberId ? paymentsApi.member(memberId, year) : paymentsApi.own(year);
    request.then(({ data }) => {
      if (!cancelled) setResult({ memberId, year, attempt: retry, data, error: "" });
    }).catch(cause => {
      if (!cancelled) setResult({ memberId, year, attempt: retry, data: null, error: errorMessage(cause) });
    });
    return () => { cancelled = true; };
  }, [memberId, year, retry]);
  const overview = current?.data;
  const months = (overview?.months ?? []).map(item => ({ ...item, status: paymentStatus(year, item.month, item.paid, now, item.payment) }));
  const recent = (overview?.months ?? []).flatMap(({ payment }) => payment ? [payment] : [])
    .sort((a, b) => Date.parse(b.paidOn) - Date.parse(a.paidOn) || b.month - a.month || b.id.localeCompare(a.id));
  const totalPages = Math.max(1, Math.ceil(recent.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visiblePayments = recent.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return <section className="space-y-4 text-[#07286d]" aria-labelledby="member-deposits-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="member-deposits-title" className="text-xl font-extrabold">{memberId ? `${memberName ?? "সদস্য"} — জমা` : "আমার জমা"}</h2><DepositYearPicker value={year} onChange={value => { setYear(value); setPage(1); }} /></div>
    {!current ? <p role="status" className={`${panel} py-10 text-center text-sm text-slate-500`}>জমার তথ্য লোড হচ্ছে…</p> : current.error ? <div role="alert" className={`${panel} text-sm text-rose-700`}><p>{current.error}</p><button type="button" onClick={() => setRetry(value => value + 1)} className="mt-2 min-h-11 font-semibold underline">আবার চেষ্টা করুন</button></div> : overview && <>
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-800 p-5 text-white shadow-lg shadow-emerald-200/60">
        <div className="flex items-center gap-2 text-xs text-emerald-100"><Wallet aria-hidden="true" className="h-4 w-4" />{formatNumber(year)} সালের মোট জমা</div>
        <p className="mt-2 text-3xl font-extrabold">{bdt(overview.totalAmount)}</p>
        <div className="mt-5 flex items-center justify-between text-xs"><span>পরিশোধিত মাস</span><strong>{formatNumber(overview.paidMonths)} / {formatNumber(12)}</strong></div>
        <div role="progressbar" aria-label="পরিশোধিত মাস" aria-valuenow={overview.paidMonths} aria-valuemin={0} aria-valuemax={12} className="mt-2 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-white" style={{ width: `${Math.min(100, overview.paidMonths / 12 * 100)}%` }} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className={panel}><p className="text-xs text-slate-500">মাসিক জমা</p><p className="mt-2 text-lg font-extrabold">{bdt(overview.user.shares * overview.sharePrice)}</p></div>
        <div className={panel}><p className="text-xs text-slate-500">মোট জরিমানা</p><p className="mt-2 text-lg font-extrabold">{bdt(overview.totalFine)}</p></div>
      </div>
      <div className={panel}><h2 className="mb-3 text-sm font-bold">মাসভিত্তিক জমা</h2><div className="grid grid-cols-3 gap-2">{months.map(({ month, status }) => {
        const { label, icon: Icon, color, badge } = STATUS[status];
        return <div key={month} aria-label={`${MONTHS[month - 1]}: ${label}`} className={`flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border px-1 py-3 ${color}`}><span className={`flex h-6 w-6 items-center justify-center rounded-full ${badge}`}><Icon aria-hidden="true" className="h-3.5 w-3.5" /></span><span className="text-xs font-bold">{MONTHS[month - 1]}</span><span className="text-[10px] font-medium">{label}</span></div>;
      })}</div></div>
      <div className={panel}><h2 className="mb-3 text-sm font-bold">সাম্প্রতিক জমা</h2>{recent.length === 0 ? <div className="flex flex-col items-center gap-2 py-7 text-center text-slate-400"><ReceiptText aria-hidden="true" className="h-7 w-7 text-sky-200" /><p className="text-xs">এ বছরে কোনো জমা পাওয়া যায়নি।</p></div> : <ul className="divide-y divide-sky-100">{visiblePayments.map(payment => { const status = STATUS[paymentStatus(payment.year, payment.month, true, now, payment)]; return <li key={payment.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold">{MONTHS[payment.month - 1]} {formatNumber(payment.year)}</p><p className="mt-1 text-[11px] text-slate-500">{displayDate(payment.paidOn)} · {METHODS[payment.method]}</p></div><div className="text-right"><p className="text-sm font-bold">{bdt(payment.amount + payment.fine)}</p><p className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${status.badge}`}>{status.label}</p></div></li>; })}</ul>}
        {recent.length > 0 && <div className="mt-4 border-t border-sky-100 pt-4">
          <p role="status" className="mb-3 text-center text-[11px] text-slate-500">{formatNumber((currentPage - 1) * PAGE_SIZE + 1)}–{formatNumber(Math.min(currentPage * PAGE_SIZE, recent.length))} / {formatNumber(recent.length)}টি জমা</p>
          {totalPages > 1 && <nav aria-label="সাম্প্রতিক জমার পৃষ্ঠা" className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" aria-label="আগের পৃষ্ঠা" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-soft text-sky-700 transition hover:bg-sky-soft-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft aria-hidden="true" className="h-4 w-4" /></button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(number => <button key={number} type="button" aria-label={`পৃষ্ঠা ${formatNumber(number)}`} aria-current={number === currentPage ? "page" : undefined} onClick={() => setPage(number)} className={`h-11 min-w-11 rounded-xl px-3 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${number === currentPage ? "bg-gradient-to-br from-sky-500 to-[#0a3b9e] text-white shadow-sm shadow-sky-200" : "bg-sky-soft text-sky-700 hover:bg-sky-soft-hover"}`}>{formatNumber(number)}</button>)}
            <button type="button" aria-label="পরের পৃষ্ঠা" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-soft text-sky-700 transition hover:bg-sky-soft-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-40"><ChevronRight aria-hidden="true" className="h-4 w-4" /></button>
          </nav>}
        </div>}
      </div>
    </>}
  </section>;
}
