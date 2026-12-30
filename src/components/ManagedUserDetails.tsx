"use client";
import { BackButton } from "@/components/BackButton";



import { Pencil, Save } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { UserRoleBadge } from "./UserRoleBadge";
import { useAuth } from "./AuthProvider";
import { UserActions, UserAvatar } from "./UserActions";
import { MemberPayments } from "./MemberPayments";
import { errorMessage } from "@/lib/api";
import { PROFILE_TEXT_FIELDS, profilePatch } from "@/lib/profile";
import { formatNumber } from "@/lib/locale";
import { userDate, usersApi, type ManagedUser } from "@/lib/users";

const inputClass = "mt-1 min-h-11 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm";
export function ManagedUserDetails() {
  const { user: actor } = useAuth();
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const [user, setUser] = useState<ManagedUser | null>(null);
  const [editing, setEditing] = useState(params.get("edit") === "1");
  const [activeTab, setActiveTab] = useState<"details" | "deposits">("details");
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
  const canEdit = user && (user.role !== "SUPER_ADMIN" || user.id === actor?.id);
  return <main className="mx-auto w-full max-w-lg space-y-5 px-4 py-6 text-[#07286d]">
    <BackButton href="/admin/users" />
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
    {loading || (!error && user && user.id !== id) ? <p role="status">প্রোফাইল লোড হচ্ছে…</p> : error ? <div role="alert" className="rounded-xl bg-rose-50 p-4">{error}<button type="button" className="ml-2 min-h-11 underline" onClick={() => setRetry(value => value + 1)}>আবার চেষ্টা করুন</button></div> : user && <>
      <section className="relative rounded-3xl border border-sky-100 bg-white p-6 text-center shadow-sm">
        <div className="absolute right-2 top-2"><UserActions target={user} onUpdate={() => { setActiveTab("details"); setEditing(true); }} onChanged={(updated, refreshed) => { setUser(updated); setEditing(false); setNotice(refreshed ? "ইউজার রিফ্রেশ হয়েছে। নতুন তথ্য দেখে আবার অ্যাকশন নির্বাচন করুন।" : updated.role !== user.role ? "ইউজারের রোল আপডেট হয়েছে।" : updated.status === "ACTIVE" ? "অ্যাক্সেস চালু হয়েছে। " : "অ্যাক্সেস টার্মিনেট হয়েছে। ইউজার আর লগইন করতে পারবেন না।"); }} /></div>
        <UserAvatar large /><h1 className="mt-4 break-words text-xl font-extrabold">{user.name}</h1><p className="mt-1 break-all text-sm text-slate-500">{user.email}</p>
        {canEdit && !editing && <button type="button" onClick={() => { setActiveTab("details"); setEditing(true); }} className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-soft px-5 text-sm font-semibold text-sky-800 transition hover:bg-sky-soft-hover"><Pencil aria-hidden="true" className="h-4 w-4" />প্রোফাইল আপডেট</button>}
      </section>
      <div role="tablist" aria-label="সদস্যের তথ্য" className="grid grid-cols-2 gap-2 rounded-2xl bg-sky-50 p-2">
        {(["details", "deposits"] as const).map(tab => <button key={tab} type="button" role="tab" id={`user-${tab}-tab`} aria-controls={`user-${tab}-panel`} aria-selected={activeTab === tab} tabIndex={activeTab === tab ? 0 : -1} onClick={() => setActiveTab(tab)} onKeyDown={event => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === "Home" ? "details" : event.key === "End" ? "deposits" : tab === "details" ? "deposits" : "details";
          setActiveTab(next);
          document.getElementById(`user-${next}-tab`)?.focus();
        }} className={`min-h-11 rounded-xl px-4 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${activeTab === tab ? "bg-sky-700 text-white shadow-sm" : "text-sky-700 hover:bg-sky-100"}`}>{tab === "details" ? "বিস্তারিত তথ্য" : "জমার তথ্য"}</button>)}
      </div>
      <div role="tabpanel" id="user-details-panel" aria-labelledby="user-details-tab" hidden={activeTab !== "details"} className="space-y-5">
      {editing && canEdit ? <UserEditForm key={user.id} user={user} onCancel={() => setEditing(false)} onSaved={updated => { setUser(updated); setEditing(false); setNotice("ইউজারের তথ্য আপডেট হয়েছে।"); }} /> : <>
        {[...new Set(PROFILE_TEXT_FIELDS.map(field => field.section))].map(section => <section key={section} className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm"><h2 className="font-bold">{section}</h2><dl className="mt-4 grid gap-4 sm:grid-cols-2">{PROFILE_TEXT_FIELDS.filter(field => field.section === section).map(field => <Detail key={field.name} label={field.label} value={user[field.name] || "দেওয়া হয়নি"} />)}</dl></section>)}
        <section className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm"><h2 className="font-bold">অ্যাকাউন্ট ডিটেইলস</h2><dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <Detail label="সদস্য নম্বর" value={user.membershipNumber || "দেওয়া হয়নি"} /><Detail label="রোল" value={<UserRoleBadge role={user.role} />} />
          <Detail label="শেয়ার কাউন্ট" value={user.shares == null ? "দেওয়া হয়নি" : formatNumber(user.shares)} />
          <Detail label="রেজিস্ট্রেশন" value={userDate(user.createdAt)} />
        </dl></section>
      </>}
      </div>
      <div role="tabpanel" id="user-deposits-panel" aria-labelledby="user-deposits-tab" hidden={activeTab !== "deposits"}>
        {activeTab === "deposits" && <MemberPayments key={`${actor.id}:${user.id}`} memberId={user.id} memberName={user.name} />}
      </div>
    </>}
  </main>;
}
function Detail({ label, value }: { label: string; value: ReactNode }) { return <div className="min-w-0"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm font-medium">{value}</dd></div>; }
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
  return <form onSubmit={save} className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm"><h2 className="text-lg font-bold">প্রোফাইল আপডেট</h2><p className="mt-2 text-xs text-slate-500">ইমেইল, মেম্বার নম্বর ও রোল পরিবর্তন করা যাবে না। শেয়ার পরিবর্তনে আগের পেমেন্ট বদলাবে না।</p>
    <fieldset disabled={saving} className="mt-5 grid gap-4 disabled:opacity-60 sm:grid-cols-2">
      {PROFILE_TEXT_FIELDS.filter(field => field.name !== "email" && field.name !== "membershipNumber").map(field => <label key={field.name} className="min-w-0 text-xs font-medium text-slate-600">{field.label}{field.type === "textarea" ? <textarea name={field.name} defaultValue={user[field.name] ?? ""} rows={3} maxLength={500} className={inputClass} /> : <input name={field.name} type={field.type} required={field.name === "name"} autoFocus={field.name === "name"} minLength={field.name === "name" ? 2 : undefined} maxLength={field.type === "tel" ? 16 : field.name === "nationalIdNumber" ? 17 : 100} defaultValue={user[field.name] ?? ""} className={inputClass} />}</label>)}
      <label className="min-w-0 text-xs font-medium text-slate-600">শেয়ার কাউন্ট<input name="shares" inputMode="numeric" defaultValue={user.shares ?? ""} className={inputClass} /></label>
      <p className="text-xs text-slate-500 sm:col-span-2">ঐচ্ছিক ঘর খালি করলে আগের তথ্য মুছে যাবে।</p>
      {error && <p role="alert" className="text-sm text-rose-700 sm:col-span-2">{error}</p>}
      <button type="button" onClick={onCancel} className="min-h-11 rounded-xl border border-sky-200">বাতিল</button><button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-700 text-white transition hover:bg-sky-800"><Save aria-hidden="true" className="h-4 w-4" />{saving ? "সংরক্ষণ হচ্ছে…" : "সেভ করুন"}</button>
    </fieldset>
  </form>;
}
