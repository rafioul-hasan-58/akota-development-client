"use client";

import { useEffect, useState } from "react";
import { Check, Clock3, CircleDashed, ReceiptText, Wallet } from "lucide-react";
import { errorMessage } from "@/lib/api";
import { bdt, MONTHS, paymentsApi, type PaymentOverview } from "@/lib/payments";
import { paymentStatus } from "@/lib/payment-calculation";
import { displayDate, formatNumber } from "@/lib/locale";

const panel = "rounded-3xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/50";
const METHODS = { CASH: "ক্যাশ", BKASH: "বিকাশ", NOGOD: "নগদ", BANK: "ব্যাংক" };
const STATUS = {
  paid: { label: "পরিশোধিত", icon: Check, color: "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white text-emerald-700", badge: "bg-emerald-100 text-emerald-600" },
  unpaid: { label: "অপরিশোধিত", icon: CircleDashed, color: "border-rose-200 bg-gradient-to-br from-rose-50 to-white text-rose-700", badge: "bg-rose-100 text-rose-500" },
  late: { label: "বিলম্বিত", icon: Clock3, color: "border-amber-200 bg-gradient-to-br from-amber-50 to-white text-amber-700", badge: "bg-amber-100 text-amber-600" },
};

export function MemberPayments() {
  const [year, setYear] = useState(2027);
  const [retry, setRetry] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState<{ year: number; attempt: number; data: PaymentOverview | null; error: string } | null>(null);
  const current = result?.year === year && result.attempt === retry ? result : null;
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    let cancelled = false;
    paymentsApi.own(year).then(({ data }) => {
      if (!cancelled) setResult({ year, attempt: retry, data, error: "" });
    }).catch(cause => {
      if (!cancelled) setResult({ year, attempt: retry, data: null, error: errorMessage(cause) });
    });
    return () => { cancelled = true; };
  }, [year, retry]);
  const overview = current?.data;
  const months = (overview?.months ?? []).map(item => ({ ...item, status: paymentStatus(year, item.month, item.paid, now) }));
  const recent = (overview?.months ?? []).flatMap(({ payment }) => payment ? [payment] : [])
    .sort((a, b) => Date.parse(b.paidOn) - Date.parse(a.paidOn) || b.month - a.month || b.id.localeCompare(a.id));

  return <section className="space-y-4 text-[#07286d]" aria-labelledby="member-deposits-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 id="member-deposits-title" className="text-xl font-extrabold">আমার জমা</h1><label className="flex items-center gap-2 text-sm">বছর<select value={year} onChange={event => setYear(Number(event.target.value))} className="min-h-11 w-24 rounded-xl border border-sky-200 bg-white px-3 font-semibold text-sky-700 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100">{[2027, 2028, 2029, 2030, 2031, 2032].map(value => <option key={value} value={value}>{value}</option>)}</select></label></div>
    {!current ? <p role="status" className={`${panel} py-10 text-center text-sm text-slate-500`}>জমার তথ্য লোড হচ্ছে…</p> : current.error ? <div role="alert" className={`${panel} text-sm text-rose-700`}><p>{current.error}</p><button type="button" onClick={() => setRetry(value => value + 1)} className="mt-2 min-h-11 font-semibold underline">আবার চেষ্টা করুন</button></div> : overview && <>
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-800 p-5 text-white shadow-lg shadow-emerald-200/60">
        <div className="flex items-center gap-2 text-xs text-emerald-100"><Wallet aria-hidden="true" className="h-4 w-4" />{formatNumber(year)} সালের মোট জমা</div>
        <p className="mt-2 text-3xl font-extrabold">{bdt(overview.totalAmount)}</p>
        <div className="mt-5 flex items-center justify-between text-xs"><span>পরিশোধিত মাস</span><strong>{formatNumber(overview.paidMonths)} / {formatNumber(12)}</strong></div>
        <div role="progressbar" aria-label="পরিশোধিত মাস" aria-valuenow={overview.paidMonths} aria-valuemin={0} aria-valuemax={12} className="mt-2 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-white" style={{ width: `${Math.min(100, overview.paidMonths / 12 * 100)}%` }} /></div>
      </div>
      <div className="grid grid-cols-3 gap-2">{(Object.keys(STATUS) as (keyof typeof STATUS)[]).map(status => {
        const { label, icon: Icon, color, badge } = STATUS[status];
        return <div key={status} className={`min-w-0 rounded-2xl border p-3 ${color}`}><span className={`mb-2 flex h-8 w-8 items-center justify-center rounded-xl ${badge}`}><Icon aria-hidden="true" className="h-4 w-4" /></span><p className="text-2xl font-extrabold">{formatNumber(months.filter(month => month.status === status).length)}</p><p className="mt-1 text-[10px] font-semibold sm:text-xs">{label}</p></div>;
      })}</div>
      <div className="grid grid-cols-2 gap-3">
        <div className={panel}><p className="text-xs text-slate-500">মাসিক জমা</p><p className="mt-2 text-lg font-extrabold">{bdt(overview.user.shares * overview.sharePrice)}</p></div>
        <div className={panel}><p className="text-xs text-slate-500">মোট জরিমানা</p><p className="mt-2 text-lg font-extrabold">{bdt(overview.totalFine)}</p></div>
      </div>
      <div className={panel}><h2 className="mb-3 text-sm font-bold">মাসভিত্তিক জমা</h2><div className="grid grid-cols-3 gap-2">{months.map(({ month, status }) => {
        const { label, icon: Icon, color, badge } = STATUS[status];
        return <div key={month} aria-label={`${MONTHS[month - 1]}: ${label}`} className={`flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border px-1 py-3 ${color}`}><span className={`flex h-6 w-6 items-center justify-center rounded-full ${badge}`}><Icon aria-hidden="true" className="h-3.5 w-3.5" /></span><span className="text-xs font-bold">{MONTHS[month - 1]}</span><span className="text-[10px] font-medium">{label}</span></div>;
      })}</div></div>
      <div className={panel}><h2 className="mb-3 text-sm font-bold">সাম্প্রতিক জমা</h2>{recent.length === 0 ? <div className="flex flex-col items-center gap-2 py-7 text-center text-slate-400"><ReceiptText aria-hidden="true" className="h-7 w-7 text-sky-200" /><p className="text-xs">এ বছরে কোনো জমা পাওয়া যায়নি।</p></div> : <ul className="divide-y divide-sky-100">{recent.map(payment => <li key={payment.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold">{MONTHS[payment.month - 1]} {formatNumber(payment.year)}</p><p className="mt-1 text-[11px] text-slate-500">{displayDate(payment.paidOn)} · {METHODS[payment.method]}</p></div><div className="text-right"><p className="text-sm font-bold">{bdt(payment.amount + payment.fine)}</p><p className="mt-1 text-[10px] font-medium text-emerald-600">পরিশোধিত</p></div></li>)}</ul>}</div>
    </>}
  </section>;
}
