"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { UserSummary } from "@/lib/users";

export function AdmissionMemberPicker({ members, value, disabled, onChange }: {
  members: UserSummary[];
  value: string;
  disabled: boolean;
  onChange: (id: string) => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = members.find(member => member.id === value);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const option = list.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')[active];
    option?.focus({ preventScroll: true });
    option?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function show(last = false) {
    if (disabled || !members.length) return;
    const selectedIndex = members.findIndex(member => member.id === value);
    setActive(selectedIndex >= 0 ? selectedIndex : last ? members.length - 1 : 0);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return <div ref={root} className="min-w-0" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  }}>
    <p id={`${id}-label`} className="mb-2 text-xs font-semibold">সদস্য নির্বাচন করুন</p>
    <button ref={trigger} type="button" disabled={disabled || !members.length} aria-labelledby={`${id}-label ${id}-value`} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} onClick={() => open ? close() : show()} onKeyDown={event => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); show(event.key === "ArrowUp"); }
    }} className="flex min-h-12 w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-2 text-left text-sm text-[#07286d] transition hover:border-sky-400 disabled:opacity-50">
      <span id={`${id}-value`} className="min-w-0">
        <span className="block break-words font-semibold">{selected?.name ?? "সদস্য নির্বাচন করুন"}</span>
        {selected && <span className="mt-0.5 block break-all text-[11px] text-slate-500">{selected.membershipNumber ?? selected.email}{selected.status === "TERMINATED" ? " · টার্মিনেটেড" : ""}</span>}
      </span>
      <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 text-sky-600 transition-transform ${open ? "rotate-180" : ""}`} />
    </button>
    {open && <div ref={list} id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className="mt-2 max-h-[min(16rem,40dvh)] w-full min-w-0 space-y-1 overflow-y-auto overscroll-contain rounded-xl border border-sky-200 bg-white p-1.5 shadow-sm" onKeyDown={event => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
      else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        setActive(index => event.key === "Home" ? 0 : event.key === "End" ? members.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + members.length) % members.length);
      }
    }}>
      {members.map((member, index) => <button key={member.id} type="button" role="option" aria-selected={member.id === value} tabIndex={-1} onFocus={() => setActive(index)} onClick={() => { onChange(member.id); close(); }} className={`flex min-h-12 w-full min-w-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${member.id === value ? "bg-sky-soft text-sky-900" : "text-[#07286d] hover:bg-sky-50 focus:bg-sky-50"}`}>
        <span className="min-w-0"><span className="block break-words text-sm font-semibold">{member.name}</span><span className="mt-0.5 block break-all text-[11px] text-slate-500">{member.membershipNumber ?? member.email}{member.status === "TERMINATED" ? " · টার্মিনেটেড" : ""}</span></span>
        {member.id === value && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-700" />}
      </button>)}
    </div>}
    {!members.length && <p className="mt-3 text-xs text-slate-500">কোনো সদস্য পাওয়া যায়নি।</p>}
  </div>;
}
