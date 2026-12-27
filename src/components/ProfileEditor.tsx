"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Pencil, Save, UserRound } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { PROFILE_TEXT_FIELDS, parseProfileNumber, type ProfileUpdates } from "@/lib/profile";
import { formatBDT } from "@/lib/mock-data";
import { displayDate } from "@/lib/locale";

const inputClass = "min-h-11 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm text-[#07286d] focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-100";
const SECTIONS = ["আবেদনকারীর তথ্য", "ঠিকানা", "সদস্যপদ ও শেয়ার", "নমিনির তথ্য"];

export function ProfileEditor({ children }: { children: ReactNode }) {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  function closeEditor() {
    setEditing(false);
    setError("");
    requestAnimationFrame(() => triggerRef.current?.focus());
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const textFields = Object.fromEntries(PROFILE_TEXT_FIELDS.map(field => [field.name, String(data.get(field.name) ?? "").trim() || null]));
      const updates = {
        ...textFields,
        name: String(data.get("name") ?? "").trim(),
        email: String(data.get("email") ?? "").trim(),
        purchasedShareCount: parseProfileNumber(String(data.get("purchasedShareCount") ?? "")),
        monthlyInstallmentAmountPaisa: parseProfileNumber(String(data.get("monthlyInstallmentAmount") ?? ""), true),
      } as ProfileUpdates;
      if (!updateProfile(updates)) {
        setError("সংরক্ষণ করা যায়নি। নাম, ইমেইল ও সংখ্যাগুলো যাচাই করুন এবং ব্রাউজারের স্টোরেজ চালু রাখুন।");
        return;
      }
      setMessage("এই ব্রাউজারের ডেমো সেশনে প্রোফাইল হালনাগাদ হয়েছে।");
      closeEditor();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "সঠিক তথ্য লিখুন।");
    }
  }
  if (!user) return null;
  return <div className="flex w-full flex-col items-center">
    {!editing && <button ref={triggerRef} type="button" aria-label="প্রোফাইল হালনাগাদ করুন" title="প্রোফাইল হালনাগাদ করুন" onClick={() => { setMessage(""); setError(""); setEditing(true); }} className="absolute top-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-sky-700 hover:bg-sky-50"><Pencil aria-hidden="true" className="h-4 w-4" /></button>}
    {!editing && <>{children}<dl className="mt-5 w-full divide-y divide-sky-100 rounded-2xl bg-sky-50/50 text-left">{PROFILE_TEXT_FIELDS.filter(field => !["name", "email", "mobileNumber", "nomineeName"].includes(field.name)).map(field => <div key={field.name} className="px-4 py-3 text-sm"><dt className="text-slate-500">{field.label}</dt><dd className="mt-1 whitespace-pre-wrap break-words font-semibold text-[#07286d]">{user[field.name] || "দেওয়া হয়নি"}</dd></div>)}<div className="px-4 py-3 text-sm"><dt className="text-slate-500">মাসিক কিস্তি</dt><dd className="mt-1 font-semibold text-[#07286d]">{user.monthlyInstallmentAmountPaisa == null ? "দেওয়া হয়নি" : formatBDT(user.monthlyInstallmentAmountPaisa / 100)}</dd></div></dl></>}
    {message && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">{message}</p>}
    {editing && <form onSubmit={handleSubmit} className="w-full space-y-5 text-left">
      <div className="flex items-start gap-3 border-b border-sky-100 pb-4"><UserRound className="h-6 w-6 shrink-0 text-sky-700" /><div><h2 className="font-bold text-[#07286d]">প্রোফাইল হালনাগাদ</h2><p className="mt-1 text-xs text-slate-500">তারকাচিহ্নিত তথ্য আবশ্যক। অন্যান্য তথ্য ঐচ্ছিক।</p></div></div>
      {SECTIONS.map(section => <fieldset key={section} className="space-y-3"><legend className="mb-3 font-semibold text-sky-800">{section}</legend>{PROFILE_TEXT_FIELDS.filter(field => field.section === section).map(field => <div key={field.name}><label htmlFor={`profile-${field.name}`} className="mb-1.5 block text-sm text-slate-600">{field.label}{"required" in field && " *"}</label>{field.type === "textarea" ? <textarea id={`profile-${field.name}`} name={field.name} defaultValue={user[field.name] ?? ""} rows={3} maxLength={1000} className={inputClass} /> : <input id={`profile-${field.name}`} name={field.name} type={field.type} defaultValue={user[field.name] ?? ""} required={"required" in field} autoFocus={field.name === "name"} autoComplete={field.name === "name" ? "name" : field.name === "email" ? "email" : "off"} maxLength={field.type === "tel" ? 40 : 254} className={inputClass} />}</div>)}
      {section === "সদস্যপদ ও শেয়ার" && <><div><label htmlFor="profile-shares" className="mb-1.5 block text-sm text-slate-600">ক্রয়কৃত শেয়ারের সংখ্যা</label><input id="profile-shares" name="purchasedShareCount" inputMode="numeric" defaultValue={user.purchasedShareCount ?? ""} className={inputClass} /></div><div><label htmlFor="profile-installment" className="mb-1.5 block text-sm text-slate-600">মাসিক কিস্তির পরিমাণ (টাকা)</label><input id="profile-installment" name="monthlyInstallmentAmount" inputMode="decimal" defaultValue={user.monthlyInstallmentAmountPaisa == null ? "" : (user.monthlyInstallmentAmountPaisa / 100).toFixed(2)} aria-describedby="installment-hint" className={inputClass} /><p id="installment-hint" className="mt-1 text-xs text-slate-500">যেমন: ২০০০.৫০ টাকা। সর্বোচ্চ দুই ঘর দশমিক।</p></div></>}
      </fieldset>)}
      <dl className="space-y-2 rounded-xl bg-sky-50 p-3 text-xs text-slate-600">
        <div><dt>অ্যাকাউন্ট আইডি</dt><dd className="break-all font-semibold">{user.id}</dd></div>
        <div><dt>ভূমিকা</dt><dd>{user.accountRole === "admin" ? "অ্যাডমিন" : "সদস্য"}</dd></div>
        <div><dt>তৈরির তারিখ</dt><dd>{displayDate(user.createdAt)}</dd></div>
        <div><dt>সর্বশেষ হালনাগাদ</dt><dd>{displayDate(user.updatedAt)}</dd></div>
      </dl>
      <p className="text-xs leading-relaxed text-slate-500">তথ্য এই ব্রাউজারের ডেমো সেশনে থাকবে; লগআউট করলে মুছে যাবে।</p>
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <div className="grid grid-cols-2 gap-2"><button type="button" onClick={closeEditor} className="min-h-11 rounded-xl border border-sky-200 text-sm font-semibold text-slate-600">বাতিল</button><button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-700 text-sm font-semibold text-white"><Save className="h-4 w-4" />সংরক্ষণ করুন</button></div>
    </form>}
  </div>;
}
