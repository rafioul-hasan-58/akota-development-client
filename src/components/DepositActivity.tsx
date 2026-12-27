"use client";

import { displayStatus, formatNumber } from "@/lib/locale";

import { useState } from "react";
import { CalendarDays, Check, Clock3, Minus } from "lucide-react";
import { formatBDT, type DepositRecord } from "@/lib/mock-data";

const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const COLORS = {
  Paid: "border-emerald-600 bg-emerald-500 text-white",
  Upcoming: "border-amber-300 bg-amber-100 text-amber-800",
  "No record": "border-slate-200 bg-slate-100 text-slate-400",
};

export function DepositActivity({ records }: { records: DepositRecord[] }) {
  const years = [...new Set(records.map((record) => record.period.slice(0, 4)))].sort().reverse();
  const latestPaid = records.filter((record) => record.status === "Paid").map((record) => record.period).sort().at(-1);
  const initialPeriod = latestPaid ?? records.map((record) => record.period).sort().at(-1) ?? "";
  const [selectedPeriod, setSelectedPeriod] = useState(initialPeriod);
  const year = selectedPeriod.slice(0, 4);
  const annualRecords = records.filter((record) => record.period.startsWith(`${year}-`));
  const paidRecords = annualRecords.filter((record) => record.status === "Paid");
  const paidMonths = new Set(paidRecords.map((record) => record.period)).size;
  const selectedRecords = records.filter((record) => record.period === selectedPeriod);
  const selectedMonth = MONTHS[Number(selectedPeriod.slice(5, 7)) - 1];

  return (
    <section aria-labelledby="deposit-activity-title" className="mt-5 w-full rounded-2xl border border-sky-100 p-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="deposit-activity-title" className="flex items-center gap-2 text-sm font-bold text-[#07286d]"><CalendarDays className="h-4 w-4 text-sky-600" />জমার বিবরণ</h2>
          <p className="mt-1 text-xs text-slate-500">প্রতি মাসে আপনার সঞ্চয়ের অগ্রগতি।</p>
        </div>
        {years.length > 0 && <label className="text-xs font-semibold text-slate-600">
          <span className="sr-only">জমার বছর</span>
          <select value={year} onChange={(event) => setSelectedPeriod(`${event.target.value}-${selectedPeriod.slice(5, 7)}`)} className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-2 text-sky-800">
            {years.map((option) => <option key={option} value={option}>{formatNumber(option)}</option>)}
          </select>
        </label>}
      </div>

      {years.length === 0 ? <p className="mt-5 text-sm text-slate-500">প্রথম জমার পর মাসিক বিবরণ দেখা যাবে।</p> : <>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs text-slate-500"><strong className="text-lg font-extrabold text-[#07286d]">{formatNumber(paidMonths)}</strong> মাসের জমা পরিশোধিত · {formatNumber(year)}</p>
          <p className="text-sm font-bold text-emerald-700">{formatBDT(paidRecords.reduce((sum, record) => sum + record.amount, 0))} জমা হয়েছে</p>
        </div>

        <div aria-label={`${formatNumber(year)} সালের মাসিক জমা`} className="mt-4 grid grid-cols-4 sm:grid-cols-6 gap-x-2 gap-y-3">
          {MONTHS.map((month, index) => {
            const period = `${year}-${String(index + 1).padStart(2, "0")}`;
            const monthlyRecords = annualRecords.filter((record) => record.period === period);
            const paid = monthlyRecords.filter((record) => record.status === "Paid");
            const status = paid.length > 0 ? "Paid" : monthlyRecords.length > 0 ? "Upcoming" : "No record";
            const amount = paid.reduce((sum, record) => sum + record.amount, 0);
            const label = `${month} ${formatNumber(year)}: ${displayStatus(status)}${paid.length ? `, ${formatBDT(amount)} জমা হয়েছে` : ""}`;
            const Icon = status === "Paid" ? Check : status === "Upcoming" ? Clock3 : Minus;
            return <button key={period} type="button" onClick={() => setSelectedPeriod(period)} aria-pressed={selectedPeriod === period} aria-label={label} title={label} className="group flex min-h-14 min-w-0 flex-col items-center gap-1.5 rounded-lg py-1">
              <span className={`flex h-8 w-full max-w-10 items-center justify-center rounded-md border transition-transform group-hover:-translate-y-0.5 ${COLORS[status]} ${selectedPeriod === period ? "ring-2 ring-sky-700 ring-offset-2" : ""}`}><Icon aria-hidden="true" className="h-3.5 w-3.5" /></span>
              <span className={`text-[10px] font-semibold ${selectedPeriod === period ? "text-sky-800" : "text-slate-500"}`}>{month}</span>
            </button>;
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-[10px] text-slate-500">
          {(Object.keys(COLORS) as (keyof typeof COLORS)[]).map((status) => <span key={displayStatus(status)} className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm border ${COLORS[status]}`} />{displayStatus(status)}</span>)}
        </div>

        <div aria-live="polite" aria-atomic="true" className="mt-4 rounded-xl bg-sky-50/70 p-3">
          <h3 className="text-xs font-bold text-[#07286d]">{selectedMonth} {formatNumber(year)}</h3>
          {selectedRecords.length === 0 ? <p className="mt-2 text-xs leading-relaxed text-slate-500">এই মাসে কোনো জমার তথ্য নেই।</p> : <ul className="mt-2 space-y-3">
            {selectedRecords.map((record) => <li key={record.id}>
              <div className="flex flex-wrap justify-between gap-2 text-xs"><span className="font-semibold text-[#07286d]">{formatBDT(record.amount)}</span><span className={record.status === "Paid" ? "font-semibold text-emerald-700" : "font-semibold text-amber-700"}>{displayStatus(record.status)}</span></div>
              <p className="mt-1 text-[11px] text-slate-500">{record.date} · {record.method}</p>
              {record.status === "Paid" && <p className="mt-1 break-all font-mono text-[10px] text-slate-500">রেফারেন্স: {record.reference}</p>}
            </li>)}
          </ul>}
        </div>
        <p className="mt-3 text-[10px] leading-relaxed text-slate-400">নমুনা তথ্য দেখানো হয়েছে। খালি মাস মানেই বকেয়া নয়।</p>
      </>}
    </section>
  );
}
