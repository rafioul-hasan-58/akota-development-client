"use client";

import { ChevronDown } from "lucide-react";
import { MONTHS } from "@/lib/payments";
import { formatNumber } from "@/lib/locale";

const pad = (value: number) => String(value).padStart(2, "0");

export function PaymentDateTime({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [date, time] = value.split("T");
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const update = (parts: { year?: number; month?: number; day?: number; hour?: number; minute?: number }) => {
    const nextYear = parts.year ?? year;
    const nextMonth = parts.month ?? month;
    const nextDay = Math.min(parts.day ?? day, new Date(Date.UTC(nextYear, nextMonth, 0)).getUTCDate());
    onChange(`${nextYear}-${pad(nextMonth)}-${pad(nextDay)}T${pad(parts.hour ?? hour)}:${pad(parts.minute ?? minute)}`);
  };
  const select = (label: string, selected: number, options: { value: number; label: string }[], change: (value: number) => void) => <label className="relative min-w-0"><span className="sr-only">{label}</span><select value={selected} onChange={event => change(Number(event.target.value))} className="min-h-12 w-full min-w-0 appearance-none rounded-xl border border-sky-100 bg-sky-50/60 py-2 pl-3 pr-7 text-sm font-semibold text-[#07286d] outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100">{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2 top-4 h-4 w-4 text-sky-600" /></label>;
  return <div className="space-y-4">
    <fieldset className="min-w-0"><legend className="mb-3 text-sm font-bold">তারিখ</legend><div className="grid grid-cols-[0.8fr_1.3fr_1fr] gap-2">
      {select("দিন", day, Array.from({ length: days }, (_, i) => ({ value: i + 1, label: formatNumber(i + 1) })), day => update({ day }))}
      {select("মাস", month, MONTHS.map((label, i) => ({ value: i + 1, label })), month => update({ month }))}
      {select("বছর", year, Array.from({ length: Math.max(2028, year) - Math.min(2025, year) + 1 }, (_, i) => ({ value: Math.min(2025, year) + i, label: String(Math.min(2025, year) + i) })), year => update({ year }))}
    </div></fieldset>
    <fieldset className="min-w-0"><legend className="mb-3 text-sm font-bold">সময়</legend><div className="grid grid-cols-3 gap-2">
      {select("ঘণ্টা", hour % 12 || 12, Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: pad(i + 1) })), value => update({ hour: value % 12 + (hour >= 12 ? 12 : 0) }))}
      {select("মিনিট", minute, Array.from({ length: 60 }, (_, i) => ({ value: i, label: pad(i) })), minute => update({ minute }))}
      {select("AM / PM", hour >= 12 ? 1 : 0, [{ value: 0, label: "AM" }, { value: 1, label: "PM" }], value => update({ hour: hour % 12 + value * 12 }))}
    </div></fieldset>
  </div>;
}
