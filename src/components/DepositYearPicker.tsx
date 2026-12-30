"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, Check, ChevronDown } from "lucide-react";

export function DepositYearPicker({ value, onChange }: { value: number; onChange: (year: number) => void }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    selected.current?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return <div ref={container} className="relative" onBlur={event => { if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }} onKeyDown={event => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } }}>
    <button ref={trigger} type="button" aria-label={`বছর: ${value}`} aria-expanded={open} aria-haspopup="dialog" aria-controls={id} onClick={() => setOpen(current => !current)} className="flex min-h-11 items-center gap-2.5 rounded-2xl border border-sky-200 bg-white px-3.5 py-2 text-sm font-bold text-sky-800 shadow-sm shadow-sky-100/60 transition hover:border-sky-400 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"><CalendarDays aria-hidden="true" className="h-4 w-4 text-sky-500" />{value}<ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 text-sky-500 transition-transform ${open ? "rotate-180" : ""}`} /></button>
    {open && <div id={id} role="dialog" aria-label="বছর নির্বাচন" className="absolute right-0 top-full z-30 mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-2xl border border-sky-100 bg-white p-3 shadow-xl shadow-sky-950/10"><p className="mb-2 px-1 text-xs font-semibold text-slate-400">বছর নির্বাচন</p><div className="grid grid-cols-3 gap-2">{[2027, 2028, 2029, 2030, 2031, 2032].map(year => <button ref={year === value ? selected : undefined} key={year} type="button" aria-pressed={year === value} onClick={() => { onChange(year); setOpen(false); trigger.current?.focus(); }} className={`flex min-h-12 items-center justify-center gap-1 rounded-xl border text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${year === value ? "border-sky-700 bg-sky-700 text-white shadow-sm" : "border-sky-100 bg-sky-50/60 text-sky-800 hover:border-sky-300"}`}>{year}{year === value && <Check aria-hidden="true" className="h-3 w-3" />}</button>)}</div></div>}
  </div>;
}
