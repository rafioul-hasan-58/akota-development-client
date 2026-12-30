"use client";

import { useId, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { MONTHS } from "@/lib/payments";
import { formatNumber } from "@/lib/locale";
import { dhakaNow } from "@/lib/payment-calculation";

const WEEKDAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2";

export function PaymentCalendar({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const [year, month, day] = value.split("-").map(Number);
  const [view, setView] = useState({ year, month });
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const today = dhakaNow().slice(0, 10);
  const offset = new Date(Date.UTC(view.year, view.month - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(view.year, view.month, 0)).getUTCDate();
  const dateFor = (day: number) => `${view.year}-${String(view.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const choose = (date: string) => { onChange(date); dialog.current?.close(); };
  const move = (delta: number) => {
    const next = new Date(Date.UTC(view.year, view.month - 1 + delta, 1));
    setView({ year: next.getUTCFullYear(), month: next.getUTCMonth() + 1 });
  };

  return <>
    <button ref={trigger} type="button" aria-haspopup="dialog" aria-controls={id} aria-label={`তারিখ: ${formatNumber(day)} ${MONTHS[month - 1]} ${formatNumber(year)}`} onClick={() => { setView({ year, month }); dialog.current?.showModal(); }} className={`flex min-h-20 w-full items-center gap-3 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-4 text-left transition hover:border-sky-300 ${focusRing}`}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm shadow-sky-100"><CalendarDays aria-hidden="true" className="h-5 w-5" /></span>
      <span className="min-w-0 flex-1"><span className="block text-[11px] font-medium text-slate-500">তারিখ</span><span className="mt-1 block text-sm font-bold text-[#07286d]">{formatNumber(day)} {MONTHS[month - 1]} {formatNumber(year)}</span></span>
      <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-500" />
    </button>
    <dialog ref={dialog} id={id} aria-labelledby={`${id}-title`} onClose={() => trigger.current?.focus({ preventScroll: true })} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-sm overflow-y-auto overscroll-contain rounded-3xl border border-sky-100 bg-white p-3 text-[#07286d] shadow-2xl backdrop:bg-slate-950/30 backdrop:backdrop-blur-sm sm:p-4">
      <div className="flex items-center justify-between"><h2 id={`${id}-title`} className="flex items-center gap-2 text-sm font-bold"><CalendarDays aria-hidden="true" className="h-4 w-4 text-sky-600" />তারিখ নির্বাচন</h2><button type="button" aria-label="বন্ধ করুন" onClick={() => dialog.current?.close()} className={`flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 hover:bg-sky-50 ${focusRing}`}><X aria-hidden="true" className="h-4 w-4" /></button></div>
      <div className="my-3 flex items-center justify-between gap-2 rounded-2xl bg-sky-50/70 p-1.5">
        <button type="button" disabled={view.year === 1900 && view.month === 1} aria-label="আগের মাস" onClick={() => move(-1)} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700 disabled:opacity-30 ${focusRing}`}><ChevronLeft aria-hidden="true" className="h-4 w-4" /></button>
        <p aria-live="polite" className="text-sm font-bold">{MONTHS[view.month - 1]} {formatNumber(view.year)}</p>
        <button type="button" disabled={view.year === 9999 && view.month === 12} aria-label="পরের মাস" onClick={() => move(1)} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700 disabled:opacity-30 ${focusRing}`}><ChevronRight aria-hidden="true" className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">{WEEKDAYS.map(name => <span key={name} className="py-2 text-[10px] font-medium text-slate-400">{name}</span>)}{Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}{Array.from({ length: days }, (_, i) => {
        const date = dateFor(i + 1);
        const selected = date === value;
        return <button type="button" key={date} aria-label={`${formatNumber(i + 1)} ${MONTHS[view.month - 1]} ${formatNumber(view.year)}`} aria-pressed={selected} aria-current={date === today ? "date" : undefined} onClick={() => choose(date)} className={`min-h-11 rounded-xl text-sm font-semibold transition ${focusRing} ${selected ? "bg-sky-700 text-white shadow-md shadow-sky-200" : date === today ? "bg-sky-100 text-sky-700 ring-1 ring-inset ring-sky-200" : "hover:bg-sky-50"}`}>{formatNumber(i + 1)}</button>;
      })}</div>
      <div className="mt-4 border-t border-sky-100 pt-3"><button type="button" onClick={() => choose(today)} className={`min-h-11 w-full rounded-xl bg-sky-soft text-sm font-semibold text-sky-700 hover:bg-sky-soft-hover ${focusRing}`}>আজ</button></div>
    </dialog>
  </>;
}
