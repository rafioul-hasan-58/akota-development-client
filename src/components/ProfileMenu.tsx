"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardList, LayoutGrid, LogOut, ReceiptText, Settings, ShieldCheck, UserRound, Users } from "lucide-react";
import { useAuth, type SessionUser } from "./AuthProvider";
import { errorMessage } from "@/lib/api";

const ROLE_LABELS = { USER: "সদস্য", ADMIN: "অ্যাডমিন", SUPER_ADMIN: "সুপার অ্যাডমিন" };
const MEMBER_LINKS = [
  { href: "/dashboard/profile", label: "প্রোফাইল", icon: UserRound },
  { href: "/dashboard/overview", label: "ওভারভিউ", icon: LayoutGrid },
];
const ADMIN_LINKS = [
  { href: "/admin/users", label: "ইউজার ম্যানেজমেন্ট", icon: Users },
  { href: "/admin/deposits", label: "মাসিক ডিপোজিট", icon: ReceiptText },
  { href: "/admin/admissions", label: "অ্যাডমিশন ম্যানেজমেন্ট", icon: ClipboardList },
  { href: "/dashboard?admin=settings", label: "সেটিংস", icon: Settings },
];

export function ProfileMenu({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const container = useRef<HTMLDivElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const lock = useRef(false);
  const { logout } = useAuth();
  const router = useRouter();
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const initials = user.name.trim().split(/\s+/).map(part => Array.from(part)[0]).slice(0, 2).join("").toLocaleUpperCase();
  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";
  const links = isAdmin ? [...MEMBER_LINKS, ...ADMIN_LINKS] : MEMBER_LINKS;
  const close = () => setOpen(false);
  const avatar = "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-sky-600 to-[#0a3b9e] font-bold text-white";

  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus({ preventScroll: true }); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  async function signOut() {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try { await logout(); router.replace("/login"); }
    catch (cause) { setError(errorMessage(cause)); }
    finally { lock.current = false; setBusy(false); }
  }

  return <div ref={container} className="relative" onBlur={event => { if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) close(); }}>
    <button ref={trigger} type="button" aria-label={`${user.name} — প্রোফাইল মেনু খুলুন`} aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)} className="relative rounded-full p-0.5 ring-2 ring-sky-200 transition hover:ring-sky-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500">
      <span aria-hidden="true" className={`${avatar} h-10 w-10 text-sm shadow-sm shadow-sky-200`}>{initials || <UserRound className="h-5 w-5" />}</span>
      <span aria-hidden="true" className="absolute -right-0.5 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
    </button>
    {open && <div id={id} role="dialog" aria-labelledby={`${id}-title`} className="absolute right-0 top-full z-50 mt-3 max-h-[calc(100dvh-7rem)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-[22px] border border-sky-100 bg-white text-[#07286d] shadow-[0_18px_60px_-12px_rgba(7,40,109,0.25)]">
      <div className="flex items-start gap-3 px-4 py-5">
        <div aria-hidden="true" className={`${avatar} h-11 w-11 text-sm ring-2 ring-sky-100 ring-offset-2`}>{initials || <UserRound className="h-5 w-5" />}</div>
        <div className="min-w-0 flex-1"><h2 id={`${id}-title`} className="break-words text-sm font-bold leading-snug">{user.name}</h2>
        <p className="mt-1 break-all text-[11px] leading-relaxed text-slate-400">{user.email}</p>
        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-sky-700 px-2 py-0.5 text-[10px] font-semibold text-white"><ShieldCheck aria-hidden="true" className="h-3 w-3" />{ROLE_LABELS[user.role]}</span></div>
      </div>
      <nav aria-label="প্রোফাইলের দ্রুত নেভিগেশন" className="mx-4 border-t border-slate-100 py-2">
        {links.map(({ href, label, icon: Icon }, index) => <Link ref={index === 0 ? firstLink : undefined} key={href} href={href} onClick={close} className="flex min-h-11 items-center gap-3 rounded-xl px-2 py-2 text-xs font-semibold text-slate-600 transition hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-2 focus-visible:outline-sky-500"><Icon aria-hidden="true" className={`h-4 w-4 shrink-0 ${["text-violet-500", "text-sky-600", "text-amber-500", "text-emerald-500", "text-slate-400"][index]}`} />{label}</Link>)}
      </nav>
      <div className="mx-4 border-t border-slate-100 py-2">
        {error && <p role="alert" className="px-2 py-2 text-xs text-rose-600">{error}</p>}
        <button type="button" disabled={busy} onClick={() => void signOut()} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-2 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-400 disabled:opacity-50"><LogOut aria-hidden="true" className="h-4 w-4" />{busy ? "অপেক্ষা করুন…" : "লগআউট"}</button>
      </div>
    </div>}
  </div>;
}
