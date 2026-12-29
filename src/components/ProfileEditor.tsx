"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { RelationshipSelect } from "@/components/RelationshipSelect";
import { Pencil, Save } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { PROFILE_TEXT_FIELDS, profilePatch } from "@/lib/profile";
import { errorMessage } from "@/lib/api";
import { formatBDT } from "@/lib/mock-data";
import { displayDate, formatNumber } from "@/lib/locale";

const inputClass = "min-h-11 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm text-[#07286d] focus:outline-none focus:ring-4 focus:ring-sky-100";
const editable = PROFILE_TEXT_FIELDS.filter(field => field.name !== "email" && field.name !== "membershipNumber");
export function ProfileEditor({ children }: { children: ReactNode }) {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() { setEditing(false); setError(""); requestAnimationFrame(() => trigger.current?.focus()); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || saving) return;
    setError("");
    try {
      const patch = profilePatch(new FormData(event.currentTarget), user, user.role === "ADMIN");
      if (!Object.keys(patch).length) { close(); return; }
      setSaving(true);
      setMessage(await updateProfile(patch));
      close();
    } catch (cause) { setError(errorMessage(cause)); }
    finally { setSaving(false); }
  }
  if (!user) return null;
  const membership = [["ইমেইল", user.email], ["সদস্য নম্বর", user.membershipNumber || "দেওয়া হয়নি"], ["শেয়ার", user.purchasedShareCount == null ? "দেওয়া হয়নি" : formatNumber(user.purchasedShareCount)], ["মাসিক কিস্তি", user.monthlyInstallmentAmount == null ? "দেওয়া হয়নি" : formatBDT(user.monthlyInstallmentAmount / 100)], ["তৈরির তারিখ", displayDate(user.createdAt)], ["সর্বশেষ হালনাগাদ", displayDate(user.updatedAt)]];
  return <div className="w-full">
    {!editing && <><button ref={trigger} type="button" aria-label="প্রোফাইল হালনাগাদ করুন" onClick={() => { setEditing(true); setMessage(""); }} className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full text-sky-700 hover:bg-sky-50"><Pencil className="h-4 w-4" /></button>{children}<dl className="mt-5 divide-y divide-sky-100 text-left">{editable.filter(field => field.name !== "name").map(field => <div key={field.name} className="py-3"><dt className="text-xs text-slate-500">{field.label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm text-[#07286d]">{user[field.name] || "দেওয়া হয়নি"}</dd></div>)}</dl></>}
    {message && <p role="status" className="my-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
    {editing && <form onSubmit={submit} className="space-y-4 text-left"><h2 className="font-bold text-[#07286d]">প্রোফাইল হালনাগাদ</h2><fieldset disabled={saving} className="space-y-4 disabled:opacity-60">{editable.map(field => <div key={field.name}><label htmlFor={`profile-${field.name}`} className="mb-1 block text-sm text-slate-600">{field.label}{field.name === "name" ? " *" : ""}</label>{field.name === "nomineeRelationship" ? <RelationshipSelect defaultValue={user.nomineeRelationship ?? ""} disabled={saving} /> : field.type === "textarea" ? <textarea id={`profile-${field.name}`} name={field.name} rows={3} defaultValue={user[field.name] ?? ""} maxLength={500} className={inputClass} /> : <input id={`profile-${field.name}`} name={field.name} type={field.type} required={field.name === "name"} minLength={field.name === "name" ? 2 : undefined} maxLength={field.type === "tel" ? 16 : field.name === "nationalIdNumber" ? 17 : 100} autoFocus={field.name === "name"} defaultValue={user[field.name] ?? ""} className={inputClass} />}</div>)}<div><label htmlFor="profile-purchasedShareCount" className="mb-1 block text-sm text-slate-600">মোট শেয়ার</label><input id="profile-purchasedShareCount" name="purchasedShareCount" type="text" inputMode="numeric" maxLength={10} defaultValue={user.purchasedShareCount ?? ""} disabled={user.role !== "ADMIN"} className={inputClass} /></div><p className="text-xs text-slate-500">ঐচ্ছিক ঘর খালি করলে আগের তথ্য মুছে যাবে। ইমেইল পরিবর্তন করা যাবে না; শেয়ার ও সদস্যপদের তথ্য অ্যাডমিন পরিচালনা করেন।</p>{error && <p role="alert" className="text-sm text-rose-700">{error}</p>}<div className="grid grid-cols-2 gap-2"><button type="button" onClick={close} className="min-h-11 rounded-xl border border-sky-200">বাতিল</button><button type="submit" className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-700 text-white"><Save className="h-4 w-4" />{saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ"}</button></div></fieldset></form>}
    <dl className="mt-5 divide-y divide-sky-100 rounded-2xl bg-sky-50 p-4 text-left">{membership.map(([label, value]) => <div key={label} className="py-2"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 break-words text-sm font-semibold text-[#07286d]">{value}</dd></div>)}</dl>
  </div>;
}
