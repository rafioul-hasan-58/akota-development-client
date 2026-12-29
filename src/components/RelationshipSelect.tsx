"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import { NOMINEE_RELATIONSHIPS } from "@/lib/profile";

export function RelationshipSelect({ defaultValue = "", disabled = false }: { defaultValue?: string; disabled?: boolean }) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const options: string[] = ["", ...NOMINEE_RELATIONSHIPS];
  if (defaultValue && !options.includes(defaultValue)) options.push(defaultValue);
  const [active, setActive] = useState(Math.max(0, options.indexOf(defaultValue)));
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = "profile-nomineeRelationship";
  const expanded = open && !disabled;

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [expanded]);

  useEffect(() => {
    if (expanded) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, expanded]);

  function choose(index: number) {
    setValue(options[index]);
    setActive(index);
    setOpen(false);
    button.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (["ArrowDown", "ArrowUp", "Home", "End", "Enter", " ", "Escape"].includes(event.key)) event.preventDefault();
    if (event.key === "Escape" || event.key === "Tab") { setOpen(false); return; }
    if (event.key === "Enter" || event.key === " ") {
      if (expanded) choose(active);
      else { setActive(options.indexOf(value)); setOpen(true); }
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      setOpen(true);
      setActive(event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : Math.max(0, Math.min(options.length - 1, active + (event.key === "ArrowDown" ? 1 : -1))));
    } else if (event.key.length === 1) {
      const index = options.findIndex(option => option.startsWith(event.key));
      if (index >= 0) { setActive(index); setOpen(true); }
    }
  }

  return <div ref={root} className="relative" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <input type="hidden" name="nomineeRelationship" value={value} disabled={disabled} />
    <button ref={button} id={id} type="button" role="combobox" aria-expanded={expanded} aria-controls={`${id}-options`} aria-haspopup="listbox" aria-activedescendant={expanded ? `${id}-option-${active}` : undefined} disabled={disabled} onKeyDown={onKeyDown} onClick={() => { setActive(options.indexOf(value)); setOpen(!open); }} className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border bg-white px-3.5 py-3 text-left text-sm transition focus:outline-none focus:ring-4 focus:ring-sky-100 disabled:cursor-not-allowed ${expanded ? "border-sky-400 ring-4 ring-sky-100" : "border-sky-200 hover:border-sky-400"}`}>
      <span className={value ? "font-medium text-[#07286d]" : "text-slate-400"}>{value || "নির্বাচন করুন"}</span>
      <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 text-sky-600 transition-transform ${expanded ? "rotate-180" : ""}`} />
    </button>
    {expanded && <ul ref={list} id={`${id}-options`} role="listbox" aria-label="নমিনির সঙ্গে সম্পর্ক" className="absolute inset-x-0 top-full z-50 mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-2xl border border-sky-100 bg-white p-1.5 shadow-xl shadow-sky-950/15">
      {options.map((option, index) => <li key={option} id={`${id}-option-${index}`} role="option" aria-selected={value === option} onPointerDown={event => event.preventDefault()} onPointerMove={() => setActive(index)} onClick={() => choose(index)} className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${active === index ? "bg-sky-100 text-sky-900" : value === option ? "bg-sky-50 font-semibold text-sky-700" : "text-slate-600"}`}>
        <span>{option || "নির্বাচন করুন"}</span>{value === option && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-600" />}
      </li>)}
    </ul>}
  </div>;
}
