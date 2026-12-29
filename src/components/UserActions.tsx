"use client";

import Link from "next/link";
import { MoreVertical, Pencil, Trash2, UserRound, UserX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";
import { errorMessage } from "@/lib/api";
import { usersApi, type UserSummary } from "@/lib/users";

export function UserAvatar({ large = false }: { large?: boolean }) {
  return <div role="img" aria-label="প্রোফাইল ছবি দেওয়া হয়নি" className={`mx-auto flex shrink-0 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-sky-100 to-sky-200 text-sky-700 shadow-sm ring-1 ring-sky-100 ${large ? "h-24 w-24" : "h-16 w-16 sm:h-20 sm:w-20"}`}><UserRound aria-hidden="true" className={large ? "h-12 w-12" : "h-8 w-8 sm:h-10 sm:w-10"} /></div>;
}

export function UserActions({ target, onDeactivated, onUpdate }: { target: UserSummary; onDeactivated: (id: string, deletedAt: string) => void; onUpdate?: () => void }) {
  const { user } = useAuth();
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const [action, setAction] = useState<"delete" | "terminate">("delete");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const canEdit = !target.deletedAt && (target.role !== "SUPER_ADMIN" || target.id === user?.id);
  const canDeactivate = !target.deletedAt && target.id !== user?.id && target.role !== "SUPER_ADMIN";
  useEffect(() => {
    const outside = (event: PointerEvent) => { if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false; };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && menu.current?.open) { menu.current.open = false; trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, []);
  function open(action: "delete" | "terminate") {
    setAction(action); setError("");
    if (menu.current) menu.current.open = false;
    dialog.current?.showModal();
  }
  async function confirm() {
    if (!canDeactivate || lock.current) return;
    lock.current = true; setSaving(true); setError("");
    try {
      const { data } = await usersApi.deactivate(target.id);
      dialog.current?.close();
      onDeactivated(target.id, data.deletedAt);
    } catch (cause) { setError(errorMessage(cause)); }
    finally { lock.current = false; setSaving(false); }
  }
  return <>
    <details ref={menu} className="relative z-10">
      <summary ref={trigger} aria-label={`${target.name}: অ্যাকশন মেনু`} className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full text-slate-500 hover:bg-sky-50 [&::-webkit-details-marker]:hidden"><MoreVertical aria-hidden="true" className="h-5 w-5" /></summary>
      <div className="absolute right-0 top-11 w-36 rounded-2xl border border-sky-100 bg-white p-1.5 text-sm shadow-xl">
        {canEdit ? onUpdate ? <button type="button" onClick={() => { if (menu.current) menu.current.open = false; onUpdate(); }} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sky-800 hover:bg-sky-50"><Pencil className="h-4 w-4" aria-hidden="true" />আপডেট</button> : <Link href={`/admin/users/${target.id}?edit=1`} className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sky-800 hover:bg-sky-50"><Pencil className="h-4 w-4" aria-hidden="true" />আপডেট</Link> : <span className="flex min-h-11 items-center gap-2 px-3 text-slate-400"><Pencil className="h-4 w-4" aria-hidden="true" />আপডেট</span>}
        <button type="button" disabled={!canDeactivate} onClick={() => open("delete")} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-rose-700 hover:bg-rose-50 disabled:opacity-40"><Trash2 className="h-4 w-4" aria-hidden="true" />ডিলিট</button>
        <button type="button" disabled={!canDeactivate} onClick={() => open("terminate")} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-amber-800 hover:bg-amber-50 disabled:opacity-40"><UserX className="h-4 w-4" aria-hidden="true" />টার্মিনেট</button>
      </div>
    </details>
    <dialog ref={dialog} aria-labelledby={`deactivate-${target.id}`} onCancel={event => { if (saving) event.preventDefault(); }} onClose={() => trigger.current?.focus()} className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md rounded-3xl border border-sky-100 bg-white p-6 text-[#07286d] shadow-xl backdrop:bg-slate-950/40">
      <h2 id={`deactivate-${target.id}`} className="text-lg font-bold">{action === "delete" ? "ইউজার ডিলিট" : "ইউজার টার্মিনেট"}</h2>
      <p className="mt-3 break-words text-sm">{target.name}-এর অ্যাকাউন্ট বন্ধ করবেন?</p>
      <p className="mt-2 text-sm text-slate-600">অ্যাকাউন্টে লগইন বন্ধ হবে এবং চলমান সেশন বাতিল হবে। ডিলিট ও টার্মিনেট উভয় ক্ষেত্রেই আর্থিক রেকর্ড সংরক্ষিত থাকবে।</p>
      {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
      <div className="mt-5 flex gap-3"><button autoFocus type="button" disabled={saving} onClick={() => dialog.current?.close()} className="min-h-11 flex-1 rounded-xl border border-sky-200 disabled:opacity-50">বাতিল</button><button type="button" disabled={saving} onClick={() => void confirm()} className="min-h-11 flex-1 rounded-xl bg-rose-700 px-3 text-white disabled:opacity-50">{saving ? "সংরক্ষণ হচ্ছে…" : "নিশ্চিত করুন"}</button></div>
    </dialog>
  </>;
}
