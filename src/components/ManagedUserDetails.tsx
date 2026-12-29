"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "./AuthProvider";
import { UserActions, UserAvatar } from "./UserActions";
import { errorMessage } from "@/lib/api";
import { PROFILE_TEXT_FIELDS, profilePatch } from "@/lib/profile";
import { formatNumber } from "@/lib/locale";
import { bdt } from "@/lib/deposits";
import { userDate, usersApi, type ManagedUser } from "@/lib/users";

const inputClass = "mt-1 min-h-11 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm";
export function ManagedUserDetails() {
  const { user: actor } = useAuth();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const [user, setUser] = useState<ManagedUser | null>(null);
  const [editing, setEditing] = useState(params.get("edit") === "1");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [notice, setNotice] = useState("");
  const allowed = actor?.accountRole === "admin";
  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true); setError("");
      usersApi.get(id).then(({ data }) => { if (!cancelled) setUser(data); }).catch(cause => { if (!cancelled) setError(errorMessage(cause)); }).finally(() => { if (!cancelled) setLoading(false); });
    }, 0);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [allowed, actor?.id, id, retry]);
  if (!allowed) return <p role="alert">শুধু অ্যাডমিনদের জন্য।</p>;
  const canEdit = user && !user.deletedAt && (user.role !== "SUPER_ADMIN" || user.id === actor?.id);
  return <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 text-[#07286d]">
    <Link href="/admin/users" className="inline-flex min-h-11 items-center text-sm font-semibold text-sky-700">← ইউজার ম্যানেজমেন্ট</Link>
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
    {loading ? <p role="status">প্রোফাইল লোড হচ্ছে…</p> : error ? <div role="alert" className="rounded-xl bg-rose-50 p-4">{error}<button type="button" className="ml-2 min-h-11 underline" onClick={() => setRetry(value => value + 1)}>আবার চেষ্টা করুন</button></div> : user && <>
      <section className="relative rounded-3xl border border-sky-100 bg-white p-6 text-center shadow-sm">
        <div className="absolute right-2 top-2"><UserActions target={user} onUpdate={() => setEditing(true)} onDeleted={() => router.replace("/admin/users")} onChanged={(updated, refreshed) => { setUser(updated); setEditing(false); setNotice(refreshed ? "ইউজার রিফ্রেশ হয়েছে। নতুন তথ্য দেখে আবার অ্যাকশন নির্বাচন করুন।" : updated.status === "ACTIVE" ? "অ্যাক্সেস চালু হয়েছে। ইউজারকে আবার সাইন ইন করতে হবে।" : "অ্যাক্সেস টার্মিনেট হয়েছে। ইউজার আর লগইন করতে পারবেন না।"); }} /></div>
        <UserAvatar large /><h1 className="mt-4 break-words text-xl font-extrabold">{user.name}</h1><p className="mt-1 break-all text-sm text-slate-500">{user.email}</p>
        {user.deletedAt && <p className="mt-3 text-sm text-rose-700">এই অ্যাকাউন্ট বন্ধ করা হয়েছে।</p>}
        {!user.deletedAt && <p className={`mt-3 text-sm font-semibold ${user.status === "TERMINATED" ? "text-amber-800" : "text-emerald-700"}`}>{user.status === "TERMINATED" ? "টার্মিনেটেড — লগইন বন্ধ" : "অ্যাক্টিভ"}</p>}
        {canEdit && !editing && <button type="button" onClick={() => setEditing(true)} className="mt-4 min-h-11 rounded-xl bg-sky-700 px-5 text-sm font-semibold text-white">প্রোফাইল আপডেট</button>}
      </section>
      {editing && canEdit ? <UserEditForm key={user.id + user.updatedAt} user={user} onCancel={() => setEditing(false)} onSaved={updated => { setUser(updated); setEditing(false); setNotice("ইউজারের তথ্য আপডেট হয়েছে।"); }} /> : <>
        {[...new Set(PROFILE_TEXT_FIELDS.map(field => field.section))].map(section => <section key={section} className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm"><h2 className="font-bold">{section}</h2><dl className="mt-4 grid gap-4 sm:grid-cols-2">{PROFILE_TEXT_FIELDS.filter(field => field.section === section).map(field => <Detail key={field.name} label={field.label} value={user[field.name] || "দেওয়া হয়নি"} />)}</dl></section>)}
        <section className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm"><h2 className="font-bold">অ্যাকাউন্ট ডিটেইলস</h2><dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <Detail label="ইউজার আইডি" value={user.id} /><Detail label="রোল" value={user.role} />
          <Detail label="শেয়ার কাউন্ট" value={user.purchasedShareCount == null ? "দেওয়া হয়নি" : formatNumber(user.purchasedShareCount)} />
          <Detail label="মাসিক কিস্তি" value={user.monthlyInstallmentAmount == null ? "দেওয়া হয়নি" : bdt(user.monthlyInstallmentAmount)} />
          <Detail label="রেজিস্ট্রেশন" value={userDate(user.createdAt)} /><Detail label="সর্বশেষ আপডেট" value={userDate(user.updatedAt)} />
          {user.deletedAt && <><Detail label="অ্যাকাউন্ট বন্ধের তারিখ" value={userDate(user.deletedAt)} /><Detail label="বন্ধ করেছেন (অ্যাডমিন আইডি)" value={user.deletedBy ?? "দেওয়া হয়নি"} /></>}
        </dl></section>
      </>}
    </>}
  </main>;
}
function Detail({ label, value }: { label: string; value: string }) { return <div className="min-w-0"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm font-medium">{value}</dd></div>; }
function UserEditForm({ user, onCancel, onSaved }: { user: ManagedUser; onCancel: () => void; onSaved: (user: ManagedUser) => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true; setSaving(true); setError("");
    try {
      const patch = profilePatch(new FormData(event.currentTarget), user, true);
      if (!Object.keys(patch).length) { onCancel(); return; }
      const { data } = await usersApi.update(user.id, patch);
      onSaved(data);
    } catch (cause) { setError(errorMessage(cause)); }
    finally { lock.current = false; setSaving(false); }
  }
  return <form onSubmit={save} className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm"><h2 className="text-lg font-bold">প্রোফাইল আপডেট</h2><p className="mt-2 text-xs text-slate-500">ইমেইল, মেম্বার নম্বর ও রোল পরিবর্তন করা যাবে না। শেয়ার পরিবর্তনে আগের ডিপোজিট শিডিউল বদলাবে না।</p>
    <fieldset disabled={saving} className="mt-5 grid gap-4 disabled:opacity-60 sm:grid-cols-2">
      {PROFILE_TEXT_FIELDS.filter(field => field.name !== "email" && field.name !== "membershipNumber").map(field => <label key={field.name} className="min-w-0 text-xs font-medium text-slate-600">{field.label}{field.type === "textarea" ? <textarea name={field.name} defaultValue={user[field.name] ?? ""} rows={3} maxLength={500} className={inputClass} /> : <input name={field.name} type={field.type} required={field.name === "name"} autoFocus={field.name === "name"} minLength={field.name === "name" ? 2 : undefined} maxLength={field.type === "tel" ? 16 : field.name === "nationalIdNumber" ? 17 : 100} defaultValue={user[field.name] ?? ""} className={inputClass} />}</label>)}
      <label className="min-w-0 text-xs font-medium text-slate-600">শেয়ার কাউন্ট<input name="purchasedShareCount" inputMode="numeric" defaultValue={user.purchasedShareCount ?? ""} className={inputClass} /></label>
      <label className="min-w-0 text-xs font-medium text-slate-600">মাসিক কিস্তি (৳)<input name="monthlyInstallmentAmount" inputMode="decimal" defaultValue={user.monthlyInstallmentAmount == null ? "" : (user.monthlyInstallmentAmount / 100).toFixed(2)} className={inputClass} /></label>
      <p className="text-xs text-slate-500 sm:col-span-2">ঐচ্ছিক ঘর খালি করলে আগের তথ্য মুছে যাবে।</p>
      {error && <p role="alert" className="text-sm text-rose-700 sm:col-span-2">{error}</p>}
      <button type="button" onClick={onCancel} className="min-h-11 rounded-xl border border-sky-200">বাতিল</button><button type="submit" className="min-h-11 rounded-xl bg-sky-700 text-white">{saving ? "সংরক্ষণ হচ্ছে…" : "সেভ করুন"}</button>
    </fieldset>
  </form>;
}
