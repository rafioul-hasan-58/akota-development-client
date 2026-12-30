"use client";

import Link from "next/link";
import { MoreVertical, Pencil, ShieldCheck, UserRound, UserX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";
import { ApiError } from "@/lib/api";
import { canManageUserAccess, canManageUserRole, userActionError, usersApi, type EditableUserRole, type ManagedUser, type UserSummary } from "@/lib/users";

export function UserAvatar({ large = false }: { large?: boolean }) {
  return <div role="img" aria-label="প্রোফাইল ছবি দেওয়া হয়নি" className={`mx-auto flex shrink-0 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-sky-100 to-sky-200 text-sky-700 shadow-sm ring-1 ring-sky-100 ${large ? "h-24 w-24" : "h-16 w-16 sm:h-20 sm:w-20"}`}><UserRound aria-hidden="true" className={large ? "h-12 w-12" : "h-8 w-8 sm:h-10 sm:w-10"} /></div>;
}

export function UserActions({ target, onChanged, onUpdate }: { target: UserSummary; onChanged: (user: ManagedUser, refreshed?: boolean) => void; onUpdate?: () => void }) {
  const { user } = useAuth();
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const [action, setAction] = useState<"terminate" | "reactivate" | "role">("terminate");
  const [role, setRole] = useState<EditableUserRole>(target.role === "ADMIN" ? "ADMIN" : "USER");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const canManage = canManageUserAccess(user, target);
  const canChangeRole = canManageUserRole(user, target);
  useEffect(() => {
    const outside = (event: PointerEvent) => { if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false; };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && menu.current?.open) { menu.current.open = false; trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, []);
  function open(action: "terminate" | "reactivate" | "role") {
    setAction(action); setError("");
    setRole(target.role === "ADMIN" ? "ADMIN" : "USER");
    if (menu.current) menu.current.open = false;
    dialog.current?.showModal();
  }
  async function refreshTarget() {
    const { data } = await usersApi.get(target.id);
    dialog.current?.close();
    setNeedsRefresh(false);
    onChanged(data, true);
  }
  async function confirm() {
    if (!canManage || lock.current) return;
    if (action === "role" && (!canChangeRole || (!needsRefresh && role === target.role))) return;
    lock.current = true; setSaving(true); setError("");
    try {
      if (needsRefresh) { await refreshTarget(); return; }

        const { data } = action === "role" ? await usersApi.setRole(target.id, role) : await usersApi.setStatus(target.id, action === "terminate" ? "TERMINATED" : "ACTIVE");
        dialog.current?.close();
        onChanged(data);
    } catch (cause) {
      setError(userActionError(cause));
      if (cause instanceof ApiError && [403, 404, 409].includes(cause.status)) {
        setNeedsRefresh(true);
        if (cause.status === 409) {
          try { await refreshTarget(); }
          catch (refreshError) { setError(`${userActionError(cause)} ${userActionError(refreshError)}`); }
        }
      }
    }
    finally { lock.current = false; setSaving(false); }
  }
  if (!canManage) return null;
  return <>
    <details ref={menu} className="relative z-10">
      <summary ref={trigger} aria-label={`${target.name}: অ্যাকশন মেনু`} className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full text-slate-500 hover:bg-sky-50 [&::-webkit-details-marker]:hidden"><MoreVertical aria-hidden="true" className="h-5 w-5" /></summary>
      <div className="absolute right-0 top-11 w-44 max-w-[calc(50vw_-_1.5rem)] rounded-2xl border border-sky-100 bg-white p-1.5 text-xs shadow-xl sm:max-w-none sm:text-sm">
        {onUpdate ? <button type="button" disabled={saving} onClick={() => { if (menu.current) menu.current.open = false; onUpdate(); }} className="flex min-h-11 w-full items-center gap-2 rounded-xl bg-sky-soft px-3 text-sky-800 transition hover:bg-sky-soft-hover"><Pencil className="h-4 w-4" aria-hidden="true" />আপডেট</button> : <Link href={`/admin/users/${target.id}?edit=1`} className="flex min-h-11 items-center gap-2 rounded-xl bg-sky-soft px-3 text-sky-800 transition hover:bg-sky-soft-hover"><Pencil className="h-4 w-4" aria-hidden="true" />আপডেট</Link>}
        <button type="button" disabled={saving} onClick={() => open(target.status === "TERMINATED" ? "reactivate" : "terminate")} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-amber-800 hover:bg-amber-50 disabled:opacity-40"><UserX className="h-4 w-4" aria-hidden="true" />{target.status === "TERMINATED" ? "রিঅ্যাক্টিভেট অ্যাক্সেস" : "টার্মিনেট অ্যাক্সেস"}</button>
        {canChangeRole && <button type="button" disabled={saving} onClick={() => open("role")} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sky-800 hover:bg-sky-50 disabled:opacity-40"><ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />রোল আপডেট</button>}
      </div>
    </details>
    <dialog ref={dialog} aria-labelledby={`deactivate-${target.id}`} onCancel={event => { if (saving) event.preventDefault(); }} onClose={() => trigger.current?.focus()} className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md rounded-3xl border border-sky-100 bg-white p-6 text-[#07286d] shadow-xl backdrop:bg-slate-950/40">
      <h2 id={`deactivate-${target.id}`} className="flex items-center gap-2 text-lg font-bold">{action === "role" && <ShieldCheck aria-hidden="true" className="h-5 w-5 text-sky-700" />}{action === "role" ? "রোল আপডেট" : action === "terminate" ? "টার্মিনেট অ্যাক্সেস" : "রিঅ্যাক্টিভেট অ্যাক্সেস"}</h2>
      <p className="mt-3 break-words text-sm">{target.name}</p>
      {action === "role" ? <label className="mt-4 block text-sm font-semibold">নতুন রোল<select disabled={saving || needsRefresh} value={role} onChange={event => setRole(event.target.value as EditableUserRole)} className="mt-2 min-h-12 w-full rounded-xl border border-sky-200 bg-sky-50 px-3 text-sm"><option value="ADMIN">অ্যাডমিন</option><option value="USER">ইউজার</option></select></label> : <p className="mt-2 text-sm text-slate-600">{action === "terminate" ? "এই ইউজার আর লগইন করতে পারবেন না। " : "অ্যাক্সেস আবার চালু হবে। "}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
      <div className="mt-5 flex gap-3"><button autoFocus type="button" disabled={saving} onClick={() => dialog.current?.close()} className="min-h-11 flex-1 rounded-xl border border-sky-200 disabled:opacity-50">বাতিল</button><button type="button" disabled={saving || (action === "role" && !needsRefresh && role === target.role)} onClick={() => void confirm()} className={`min-h-11 flex-1 rounded-xl px-3 text-white disabled:opacity-50 ${action === "role" ? "bg-sky-700" : "bg-rose-700"}`}>{saving ? "অপেক্ষা করুন…" : needsRefresh ? "ইউজার রিফ্রেশ" : "নিশ্চিত করুন"}</button></div>
    </dialog>
  </>;
}
