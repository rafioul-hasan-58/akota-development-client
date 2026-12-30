"use client";

import { useId, useRef } from "react";
import { ChevronDown, Clock3, X } from "lucide-react";
import { PaymentCalendar } from "./PaymentCalendar";

const pad = (value: number) => String(value).padStart(2, "0");

function DateTimePicker({ label, selected, options, onChange }: {
  label: string;
  selected: number;
  options: { value: number; label: string }[];
  onChange: (value: number) => void;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selectedOption = useRef<HTMLButtonElement>(null);
  return <div className="min-w-0">
    <button ref={trigger} type="button" aria-label={`${label}: ${options.find(option => option.value === selected)?.label}`} aria-haspopup="dialog" aria-controls={id} onClick={() => {
      dialog.current?.showModal();
      selectedOption.current?.focus({ preventScroll: true });
      selectedOption.current?.scrollIntoView({ block: "nearest" });
    }} className="flex min-h-16 w-full min-w-0 items-center justify-between gap-1 rounded-xl border border-sky-100 bg-white px-2 py-2 text-[#07286d] shadow-sm shadow-sky-100/40 outline-none transition hover:border-sky-300 focus-visible:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-100 sm:px-3">
      <span className="min-w-0 text-left"><span className="block text-[10px] font-medium text-slate-400">{label}</span><span className="block text-xl font-bold tabular-nums sm:text-2xl">{options.find(option => option.value === selected)?.label}</span></span><ChevronDown aria-hidden="true" className="hidden h-3 w-3 shrink-0 text-sky-500 sm:block" />
    </button>
    <dialog ref={dialog} id={id} aria-labelledby={`${id}-title`} onClose={() => trigger.current?.focus({ preventScroll: true })} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }} className="fixed inset-0 m-auto max-h-[80dvh] w-[calc(100%_-_2rem)] max-w-sm overflow-hidden rounded-2xl border border-sky-100 bg-white p-0 text-[#07286d] shadow-xl backdrop:bg-slate-950/30 backdrop:backdrop-blur-sm">
      <div className="flex max-h-[80dvh] flex-col p-3">
        <div className="mb-2 flex shrink-0 items-center justify-between gap-2"><h2 id={`${id}-title`} className="px-2 text-sm font-bold">{label}</h2><button type="button" aria-label="বন্ধ করুন" onClick={() => dialog.current?.close()} className="flex h-11 w-11 items-center justify-center rounded-xl text-sky-700 hover:bg-sky-50"><X aria-hidden="true" className="h-4 w-4" /></button></div>
        <div className="grid min-h-0 grid-cols-3 gap-2 overflow-y-auto overscroll-contain p-1">{options.map(option => <button ref={option.value === selected ? selectedOption : undefined} key={option.value} type="button" aria-pressed={option.value === selected} onClick={() => { onChange(option.value); dialog.current?.close(); }} className={`min-h-12 rounded-xl border px-2 py-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${option.value === selected ? "border-sky-700 bg-sky-700 text-white" : "border-sky-100 bg-sky-soft hover:border-sky-300"}`}>{option.label}</button>)}</div>
      </div>
    </dialog>
  </div>;
}

export function PaymentDateTime({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [date, time] = value.split("T");
  const [hour, minute] = time.split(":").map(Number);
  const update = (parts: { hour?: number; minute?: number }) => {
    onChange(`${date}T${pad(parts.hour ?? hour)}:${pad(parts.minute ?? minute)}`);
  };
  const select = (label: string, selected: number, options: { value: number; label: string }[], change: (value: number) => void) => <DateTimePicker label={label} selected={selected} options={options} onChange={change} />;
  return <div className="space-y-4">
    <PaymentCalendar value={date} onChange={date => onChange(`${date}T${time}`)} />
    <div className="min-w-0 rounded-2xl border border-sky-100 bg-sky-50/50 p-3"><div className="mb-3 flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-xs font-semibold"><Clock3 aria-hidden="true" className="h-4 w-4 text-sky-600" />সময়</span><span className="text-[10px] text-slate-400">বাংলাদেশ সময়</span></div><div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_3rem] items-center gap-2">
      {select("ঘণ্টা", hour % 12 || 12, Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: pad(i + 1) })), value => update({ hour: value % 12 + (hour >= 12 ? 12 : 0) }))}
      <span aria-hidden="true" className="text-xl font-semibold text-sky-300">:</span>
      {select("মিনিট", minute, Array.from({ length: 60 }, (_, i) => ({ value: i, label: pad(i) })), minute => update({ minute }))}
      <div role="group" aria-label="AM / PM" className="grid gap-1 rounded-xl bg-sky-100/60 p-1">{["AM", "PM"].map((label, index) => <button key={label} type="button" aria-pressed={Number(hour >= 12) === index} onClick={() => update({ hour: hour % 12 + index * 12 })} className={`min-h-11 rounded-lg text-[11px] font-bold outline-none transition focus-visible:ring-2 focus-visible:ring-sky-400 ${Number(hour >= 12) === index ? "bg-sky-700 text-white shadow-sm" : "text-sky-700 hover:bg-white/60"}`}>{label}</button>)}</div>
    </div></div>
  </div>;
}
