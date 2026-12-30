"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ClipboardList, HandCoins, LayoutGrid, Menu, PieChart, ReceiptText, Settings, Users, X } from "lucide-react";
import type { AdminTab } from "@/components/AdminDashboardClient";

export const ADMIN_LINKS = [
  { id: "overview", label: "ওভারভিউ", icon: LayoutGrid },
  { id: "members", label: "ইউজার ম্যানেজমেন্ট", icon: Users },
  { id: "deposits", label: "মাসিক ডিপোজিট", icon: ReceiptText },
  { id: "admissions", label: "অ্যাডমিশন ম্যানেজমেন্ট", icon: ClipboardList },
  { id: "investments", label: "ইনভেস্টমেন্ট ম্যানেজমেন্ট", icon: PieChart },
  { id: "loans", label: "লোন ম্যানেজমেন্ট", icon: HandCoins },
  { id: "settings", label: "সেটিংস", icon: Settings },
] as const;

export const adminTabHref = (tab: AdminTab) => tab === "members" ? "/admin/users" : tab === "admissions" ? "/admin/admissions" : tab === "deposits" ? "/admin/deposits" : `/dashboard?admin=${tab}`;

export function AdminMenu({ active }: { active: AdminTab | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const previousOverflow = useRef("");
  const close = () => dialog.current?.close();
  useEffect(() => () => { document.body.style.overflow = previousOverflow.current; }, []);
  return <>
    <button ref={trigger} type="button" aria-label="অ্যাডমিন মেনু খুলুন" aria-haspopup="dialog" aria-controls="admin-menu" onClick={() => { previousOverflow.current = document.body.style.overflow; dialog.current?.showModal(); document.body.style.overflow = "hidden"; }} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-soft text-sky-800 hover:bg-sky-soft-hover"><Menu aria-hidden="true" className="h-5 w-5" /></button>
    <dialog id="admin-menu" ref={dialog} aria-labelledby="admin-menu-title" onClick={event => { if (event.target === event.currentTarget) close(); }} onClose={() => { document.body.style.overflow = previousOverflow.current; trigger.current?.focus(); }} className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-slate-950/35 backdrop:backdrop-blur-sm">
      <div className="flex h-full w-[min(85vw,320px)] flex-col overflow-y-auto bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3"><h2 id="admin-menu-title" className="text-lg font-bold text-[#07286d]">অ্যাডমিন কার্যক্রম</h2><button type="button" autoFocus onClick={close} aria-label="অ্যাডমিন মেনু বন্ধ করুন" className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-sky-50"><X aria-hidden="true" className="h-5 w-5" /></button></div>
        <p className="mt-2 text-sm text-slate-500">ড্যাশবোর্ড থেকে গ্রুপ পরিচালনা করুন।</p>
        <nav aria-label="প্রশাসন" className="mt-7 space-y-2">{ADMIN_LINKS.map(({ id, label, icon: Icon }) => <Link key={id} href={adminTabHref(id)} aria-current={active === id ? "page" : undefined} onClick={close} className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold ${active === id ? "bg-gradient-to-r from-sky-500 via-sky-600 to-blue-700 text-white shadow-md shadow-sky-200/60" : "text-slate-600 hover:bg-sky-50"}`}><Icon aria-hidden="true" className="h-5 w-5" />{label}</Link>)}</nav>
        <p className="mt-auto pt-8 text-xs leading-relaxed text-slate-400">নিচের মেনুতে আপনার ওভারভিউ, জমা ও প্রোফাইল পাবেন।</p>
      </div>
    </dialog>
  </>;
}
