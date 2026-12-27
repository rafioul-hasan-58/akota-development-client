"use client";

import { useEffect, useRef } from "react";
import { LayoutGrid, Menu, PieChart, ReceiptText, Settings, Users, X } from "lucide-react";
import type { AdminTab } from "@/components/AdminDashboardClient";

export const ADMIN_LINKS = [
  { id: "overview", label: "Admin overview", icon: LayoutGrid },
  { id: "members", label: "User management", icon: Users },
  { id: "deposits", label: "Deposit reviews", icon: ReceiptText },
  { id: "investments", label: "Group investments", icon: PieChart },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

export function AdminMenu({ active, onSelect }: { active: AdminTab | null; onSelect: (tab: AdminTab) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const previousOverflow = useRef("");
  const close = () => dialog.current?.close();
  useEffect(() => () => { document.body.style.overflow = previousOverflow.current; }, []);
  return <>
    <button ref={trigger} type="button" aria-label="Open admin menu" aria-haspopup="dialog" aria-controls="admin-menu" onClick={() => { previousOverflow.current = document.body.style.overflow; dialog.current?.showModal(); document.body.style.overflow = "hidden"; }} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-800 hover:bg-sky-100"><Menu aria-hidden="true" className="h-5 w-5" /></button>
    <dialog id="admin-menu" ref={dialog} aria-labelledby="admin-menu-title" onClick={event => { if (event.target === event.currentTarget) close(); }} onClose={() => { document.body.style.overflow = previousOverflow.current; trigger.current?.focus(); }} className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-slate-950/35 backdrop:backdrop-blur-sm">
      <div className="flex h-full w-[min(85vw,320px)] flex-col overflow-y-auto bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3"><h2 id="admin-menu-title" className="text-lg font-bold text-[#07286d]">Admin tools</h2><button type="button" autoFocus onClick={close} aria-label="Close admin menu" className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-sky-50"><X aria-hidden="true" className="h-5 w-5" /></button></div>
        <p className="mt-2 text-sm text-slate-500">Manage your community from your dashboard.</p>
        <nav aria-label="Administration" className="mt-7 space-y-2">{ADMIN_LINKS.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-current={active === id ? "page" : undefined} onClick={() => { onSelect(id); close(); }} className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold ${active === id ? "bg-[#07286d] text-white" : "text-slate-600 hover:bg-sky-50"}`}><Icon aria-hidden="true" className="h-5 w-5" />{label}</button>)}</nav>
        <p className="mt-auto pt-8 text-xs leading-relaxed text-slate-400">Your personal overview, deposits, and profile remain available in the bottom navigation.</p>
      </div>
    </dialog>
  </>;
}
