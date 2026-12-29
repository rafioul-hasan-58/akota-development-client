"use client";

import Link from "next/link";
import { Search, Users, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import { UserActions, UserAvatar } from "./UserActions";
import { errorMessage } from "@/lib/api";
import { formatNumber } from "@/lib/locale";
import { filterUsers, userDate, usersApi, type UserSummary } from "@/lib/users";

export function UserManagement() {
  const { user } = useAuth();
  const [members, setMembers] = useState<UserSummary[]>([]);
  const [search, setSearch] = useState("");
  const [shares, setShares] = useState("");
  const [newest, setNewest] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [retry, setRetry] = useState(0);
  const allowed = user?.accountRole === "admin";
  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true); setError("");
      usersApi.listAll().then(data => { if (!cancelled) setMembers(data); }).catch(cause => { if (!cancelled) setError(errorMessage(cause)); }).finally(() => { if (!cancelled) setLoading(false); });
    }, 0);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [allowed, user?.id, retry]);
  if (!allowed) return <p role="alert">শুধু অ্যাডমিনদের জন্য।</p>;
  const active = members.filter(member => !member.deletedAt && member.status === "ACTIVE");
  const options = [...new Set(members.filter(member => !member.deletedAt).flatMap(member => member.purchasedShareCount == null ? [] : [member.purchasedShareCount]))].sort((a, b) => a - b);
  const filtered = filterUsers(members, search, shares, newest);
  const reset = () => { setSearch(""); setShares(""); setNewest(true); };
  return <section className="space-y-5 text-[#07286d]" aria-labelledby="user-management-heading">
    <div className="flex flex-wrap items-center justify-between gap-2"><h1 id="user-management-heading" className="text-xl font-extrabold">ইউজার ম্যানেজমেন্ট</h1><button type="button" className="min-h-11 px-2 text-xs font-semibold text-sky-700" disabled={loading} onClick={() => setRetry(value => value + 1)}>রিফ্রেশ</button></div>
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-3xl bg-gradient-to-br from-sky-500 to-[#07286d] p-4 text-white shadow-sm"><div className="flex items-center gap-2"><Users aria-hidden="true" className="h-5 w-5 shrink-0" /><p className="text-xs font-semibold">টোটাল ইউজার</p></div><p className="mt-3 text-3xl font-extrabold">{loading || error ? "—" : formatNumber(members.length)}</p></div>
      <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-800"><div className="flex items-center gap-2"><UserCheck aria-hidden="true" className="h-5 w-5 shrink-0" /><p className="text-xs font-semibold">অ্যাক্টিভ ইউজার</p></div><p className="mt-3 text-3xl font-extrabold">{loading || error ? "—" : formatNumber(active.length)}</p></div>
    </div>
    <div className="rounded-3xl border border-sky-100 bg-white p-4 shadow-sm">
      <label className="flex items-center gap-2 rounded-xl border border-sky-200 px-3"><Search className="h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" /><input aria-label="ইউজার সার্চ" value={search} onChange={event => setSearch(event.target.value)} placeholder="নাম, ইমেইল বা মেম্বার নম্বর" className="min-h-11 w-full min-w-0 bg-transparent text-sm" /></label>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="min-w-0 text-xs font-semibold text-slate-600">শেয়ার কাউন্ট<select className="mt-2 min-h-11 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-2 text-xs text-[#07286d]" value={shares} onChange={event => setShares(event.target.value)}><option value="">সব শেয়ার কাউন্ট</option><option value="unset">দেওয়া হয়নি</option>{options.map(count => <option key={count} value={count}>{formatNumber(count)} শেয়ার</option>)}</select></label>
        <div className="min-w-0 text-xs font-semibold text-slate-600"><span>রেজিস্ট্রেশন অর্ডার</span><button type="button" onClick={() => setNewest(value => !value)} aria-label={newest ? "নতুন থেকে পুরোনো; ক্লিক করে অর্ডার বদলান" : "পুরোনো থেকে নতুন; ক্লিক করে অর্ডার বদলান"} className="mt-2 flex min-h-11 w-full items-center justify-between gap-1 rounded-xl border border-sky-200 px-2 text-xs text-[#07286d]"><span>{newest ? "নতুন থেকে পুরোনো" : "পুরোনো থেকে নতুন"}</span><span aria-hidden="true">{newest ? "↓" : "↑"}</span></button></div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2"><p role="status" className="text-xs text-slate-500">{!loading && !error && `${formatNumber(filtered.length)} জন ইউজার`}</p><button type="button" className="min-h-11 text-xs font-semibold text-sky-700" onClick={reset}>ফিল্টার রিসেট</button></div>
    </div>
    {loading ? <p role="status" className="py-8 text-center">ইউজার লোড হচ্ছে…</p> : error ? <div role="alert" className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-800">{error}<button type="button" className="ml-3 min-h-11 underline" onClick={() => setRetry(value => value + 1)}>আবার চেষ্টা করুন</button></div> : <>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {filtered.map(member => <article key={member.id} className="relative min-w-0 rounded-3xl border border-sky-100 bg-white shadow-sm transition-shadow hover:shadow-md focus-within:ring-2 focus-within:ring-sky-300">
          <div className="absolute right-1 top-1"><UserActions target={member} onDeleted={() => { setNotice(`${member.name}-এর অ্যাকাউন্ট ডিলিট হয়েছে। আর্থিক ইতিহাস সংরক্ষিত আছে।`); setRetry(value => value + 1); }} onChanged={(updated, refreshed) => { setMembers(items => items.map(item => item.id === updated.id ? updated : item)); setNotice(refreshed ? "ইউজার রিফ্রেশ হয়েছে। নতুন তথ্য দেখে আবার অ্যাকশন নির্বাচন করুন।" : updated.status === "ACTIVE" ? "অ্যাক্সেস চালু হয়েছে। ইউজারকে আবার সাইন ইন করতে হবে।" : "অ্যাক্সেস টার্মিনেট হয়েছে। ইউজার আর লগইন করতে পারবেন না।"); setRetry(value => value + 1); }} /></div>
          <Link href={`/admin/users/${member.id}`} className="block h-full rounded-3xl px-3 pb-5 pt-12 text-center sm:px-5" aria-label={`${member.name}-এর সম্পূর্ণ প্রোফাইল দেখুন`}>
            <UserAvatar />
            <h2 className="mt-3 break-words text-sm font-bold sm:text-base">{member.name}</h2>
            <p className="mt-1 break-all text-[11px] text-slate-500 sm:text-xs">{member.email}</p>
            <p className={`mt-2 text-[11px] font-semibold ${member.status === "TERMINATED" ? "text-amber-800" : "text-emerald-700"}`}>{member.status === "TERMINATED" ? "টার্মিনেটেড" : "অ্যাক্টিভ"}</p>
            <p className="mt-4 rounded-xl bg-sky-50 px-2 py-2 text-xs font-semibold text-sky-800">শেয়ার: {member.purchasedShareCount == null ? "দেওয়া হয়নি" : formatNumber(member.purchasedShareCount)}</p>
            <p className="mt-3 text-[10px] leading-relaxed text-slate-500 sm:text-xs">রেজিস্ট্রেশন<span className="mt-1 block">{userDate(member.createdAt)}</span></p>
          </Link>
        </article>)}
      </div>
      {!filtered.length && <div className="rounded-3xl border border-sky-100 bg-white p-8 text-center"><p>কোনো ইউজার পাওয়া যায়নি।</p><button type="button" onClick={reset} className="mt-3 min-h-11 text-sm text-sky-700">ফিল্টার রিসেট</button></div>}
    </>}
  </section>;
}
