"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, Layers3, Search, Users, UserCheck } from "lucide-react";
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
  const active = members.filter(member => member.status === "ACTIVE");
  const options = [...new Set(members.flatMap(member => member.shares == null ? [] : [member.shares]))].sort((a, b) => a - b);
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
        <label className="min-w-0 text-xs font-semibold text-slate-600">শেয়ার কাউন্ট<select className="mt-2 min-h-11 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-2 text-xs text-[#07286d]" value={shares} onChange={event => setShares(event.target.value)}><option value="">সব শেয়ার কাউন্ট</option>{options.map(count => <option key={count} value={count}>{formatNumber(count)} শেয়ার</option>)}</select></label>
        <div className="min-w-0 text-xs font-semibold text-slate-600"><span>রেজিস্ট্রেশন অর্ডার</span><button type="button" onClick={() => setNewest(value => !value)} aria-label={newest ? "নতুন থেকে পুরোনো; ক্লিক করে অর্ডার বদলান" : "পুরোনো থেকে নতুন; ক্লিক করে অর্ডার বদলান"} className="mt-2 flex min-h-11 w-full items-center justify-between gap-1 rounded-xl border border-sky-200 px-2 text-xs text-[#07286d]"><span>{newest ? "নতুন থেকে পুরোনো" : "পুরোনো থেকে নতুন"}</span><span aria-hidden="true">{newest ? "↓" : "↑"}</span></button></div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2"><p role="status" className="text-xs text-slate-500">{!loading && !error && `${formatNumber(filtered.length)} জন ইউজার`}</p><button type="button" className="min-h-11 text-xs font-semibold text-sky-700" onClick={reset}>ফিল্টার রিসেট</button></div>
    </div>
    {loading ? <p role="status" className="py-8 text-center">ইউজার লোড হচ্ছে…</p> : error ? <div role="alert" className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-800">{error}<button type="button" className="ml-3 min-h-11 underline" onClick={() => setRetry(value => value + 1)}>আবার চেষ্টা করুন</button></div> : <>
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        {filtered.map(member => <article key={member.id} className="relative min-w-0 rounded-3xl border border-sky-200/70 bg-white shadow-sm shadow-sky-900/5 transition-shadow hover:shadow-lg hover:shadow-sky-900/10 focus-within:ring-2 focus-within:ring-sky-400">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 rounded-t-3xl bg-gradient-to-br from-sky-200 via-sky-100 to-white" />
          <div className="absolute right-1 top-1 z-20"><UserActions target={member} onChanged={(updated, refreshed) => { setMembers(items => items.map(item => item.id === updated.id ? updated : item)); setNotice(refreshed ? "ইউজার রিফ্রেশ হয়েছে। নতুন তথ্য দেখে আবার অ্যাকশন নির্বাচন করুন।" : updated.status === "ACTIVE" ? "অ্যাক্সেস চালু হয়েছে। " : "অ্যাক্সেস টার্মিনেট হয়েছে। ইউজার আর লগইন করতে পারবেন না।"); setRetry(value => value + 1); }} /></div>
          <Link href={`/admin/users/${member.id}`} className="group relative flex h-full flex-col rounded-3xl px-3 pb-3 pt-14 text-center sm:px-5 sm:pb-4" aria-label={`${member.name}-এর সম্পূর্ণ প্রোফাইল দেখুন`}>
            <span className={`absolute left-3 top-4 inline-flex max-w-[calc(100%_-_3.5rem)] items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ring-1 ring-inset ${member.status === "TERMINATED" ? "bg-amber-50 text-amber-800 ring-amber-200" : "bg-emerald-50 text-emerald-800 ring-emerald-200"}`}><span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${member.status === "TERMINATED" ? "bg-amber-500" : "bg-emerald-500"}`} />{member.status === "TERMINATED" ? "টার্মিনেটেড" : "অ্যাক্টিভ"}</span>
            <UserAvatar />
            <h2 className="mt-3 break-words text-sm font-bold leading-snug sm:text-base">{member.name}</h2>
            <p className="mt-1 break-all text-[11px] leading-relaxed text-slate-500 sm:text-xs">{member.email}</p>
            <dl className="mt-4 flex flex-1 flex-col gap-3">
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-sky-soft px-3 py-3 text-sky-900">
                <dt className="flex items-center gap-1.5 text-xs font-semibold"><Layers3 aria-hidden="true" className="h-4 w-4 shrink-0" />শেয়ার</dt>
                <dd className={member.shares == null ? "text-[10px] font-semibold" : "text-xl font-extrabold tabular-nums"}>{member.shares == null ? "দেওয়া হয়নি" : formatNumber(member.shares)}</dd>
              </div>
              <div className="mb-3 mt-auto text-left">
                <dt className="flex items-center gap-1.5 text-[10px] text-slate-500"><CalendarDays aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />রেজিস্ট্রেশন</dt>
                <dd className="mt-1 text-xs font-medium text-slate-700">{userDate(member.createdAt)}</dd>
              </div>
            </dl>
            <span className="flex min-h-11 items-center justify-between gap-2 border-t border-sky-100 pt-2 text-xs font-semibold text-sky-700 transition-colors group-hover:text-sky-900">প্রোফাইল দেখুন<ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" /></span>
          </Link>
        </article>)}
      </div>
      {!filtered.length && <div className="rounded-3xl border border-sky-100 bg-white p-8 text-center"><p>কোনো ইউজার পাওয়া যায়নি।</p><button type="button" onClick={reset} className="mt-3 min-h-11 text-sm text-sky-700">ফিল্টার রিসেট</button></div>}
    </>}
  </section>;
}
