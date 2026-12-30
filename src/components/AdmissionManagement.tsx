"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Banknote, Building2, Check, ChevronLeft, ChevronRight, Pencil, Plus, ReceiptText, RefreshCw, Save, Search, Smartphone, Trash2, Wallet } from "lucide-react";
import { ApiError, errorMessage } from "@/lib/api";
import { admissionInput, admissionLocalTime, admissionsApi, recentAdmissions, type Admission, type AdmissionInput, type AdmissionPayment, type RecentAdmissionPayment } from "@/lib/admissions";
import { bdt, type PaymentMethod } from "@/lib/payments";
import { formatNumber, displayDate } from "@/lib/locale";
import { usersApi, type UserSummary } from "@/lib/users";
import { BackButton } from "./BackButton";
import { useAuth } from "./AuthProvider";
import { AdmissionMemberPicker } from "./AdmissionMemberPicker";
import { PaymentDateTime } from "./PaymentDateTime";
import { dhakaNow } from "@/lib/payment-calculation";

const panel = "rounded-2xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/50";
const action = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-800 disabled:opacity-50";
const softAction = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-soft px-3 text-xs font-semibold text-sky-800 transition hover:bg-sky-soft-hover disabled:opacity-50";
const input = "mt-1 min-h-11 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm text-[#07286d]";
const methods: Record<PaymentMethod, string> = { CASH: "ক্যাশ", BKASH: "বিকাশ", NOGOD: "নগদ", BANK: "ব্যাংক" };
const methodOptions = [
  { value: "CASH", icon: Banknote },
  { value: "BKASH", icon: Smartphone },
  { value: "NOGOD", icon: Wallet },
  { value: "BANK", icon: Building2 },
] as const;
const pageSize = 6;

export function AdmissionManagement() {
  const { user } = useAuth();
  if (user?.accountRole !== "admin") return <p role="alert">শুধু অ্যাডমিন অ্যাডমিশন পেমেন্ট পরিচালনা করতে পারবেন।</p>;
  return <AdmissionList key={user.id} />;
}

function AdmissionList() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; members: UserSummary[]; items: RecentAdmissionPayment[]; failed: string[]; error: string } | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [memberId, setMemberId] = useState("");
  const [paymentId, setPaymentId] = useState<string>();
  const [busy, setBusy] = useState(false);
  const current = result?.attempt === attempt ? result : null;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const members = await usersApi.listAll();
        if (cancelled) return;
        const { items, failed } = await recentAdmissions(members, () => cancelled);
        if (!cancelled) setResult({ attempt, members, items, failed, error: "" });
      } catch (cause) {
        if (!cancelled) setResult({ attempt, members: [], items: [], failed: [], error: errorMessage(cause) });
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [attempt]);

  const members = current?.members ?? [];
  const query = search.trim().toLowerCase();
  const matches = (member: UserSummary) => `${member.name} ${member.email} ${member.membershipNumber ?? ""}`.toLowerCase().includes(query);
  const records = (current?.items ?? []).filter(item => matches(item.member));
  const pages = Math.max(1, Math.ceil(records.length / pageSize));
  const currentPage = Math.min(page, pages);
  const selected = members.find(member => member.id === memberId);
  const open = (member?: UserSummary, payment?: AdmissionPayment) => {
    setMemberId(member?.id ?? ""); setPaymentId(payment?.id); setSearch(""); setAdding(true);
  };

  return <section className="space-y-4 text-[#07286d]" aria-labelledby="admissions-title">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 id="admissions-title" className="text-xl font-extrabold">অ্যাডমিশন ম্যানেজমেন্ট</h1><p className="mt-1 text-xs text-slate-500">ভর্তি পেমেন্ট ও বকেয়া হিসাব</p></div>
      {!adding && <button type="button" onClick={() => open()} disabled={!current || !!current.error} className={action}><Plus aria-hidden="true" className="h-4 w-4" />পেমেন্ট যোগ করুন</button>}
    </div>
    {!current ? <p role="status" className="py-8 text-center text-sm">অ্যাডমিশনের তথ্য লোড হচ্ছে…</p> : current.error ? <div role="alert" className={panel}><p className="text-sm text-rose-700">{current.error}</p><button type="button" className={softAction + " mt-3"} onClick={() => setAttempt(value => value + 1)}>আবার চেষ্টা করুন</button></div> : adding ? <>
      <BackButton disabled={busy} onClick={() => { setAdding(false); setSearch(""); setAttempt(value => value + 1); }} />
      <div className={panel}>
        <AdmissionMemberPicker members={members} value={memberId} disabled={busy} onChange={id => { setMemberId(id); setPaymentId(undefined); }} />
      </div>
      {selected && <AdmissionMember key={`${selected.id}:${paymentId ?? "new"}`} member={selected} initialPaymentId={paymentId} onBusy={setBusy} />}
    </> : <>
      {current.failed.length > 0 && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">{formatNumber(current.failed.length)} জন সদস্যের তথ্য লোড হয়নি। নিচের তালিকা অসম্পূর্ণ; রিফ্রেশ করে আবার চেষ্টা করুন।</p>}
      <div className={panel}>
        <div className="flex items-center justify-between gap-2"><h2 className="text-sm font-bold">সাম্প্রতিক অ্যাডমিশন পেমেন্ট</h2><button type="button" onClick={() => setAttempt(value => value + 1)} className={softAction} aria-label="অ্যাডমিশন তালিকা রিফ্রেশ করুন"><RefreshCw aria-hidden="true" className="h-4 w-4" /></button></div>
        <label className="mt-3 flex items-center gap-2 rounded-xl border border-sky-200 px-3"><Search aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-600" /><input aria-label="অ্যাডমিশন পেমেন্ট খুঁজুন" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} className="min-h-11 w-full min-w-0 text-sm" placeholder="নাম, ইমেইল বা সদস্য নম্বর" /></label>
        {!records.length ? <div className="py-8 text-center text-sm text-slate-500"><ReceiptText aria-hidden="true" className="mx-auto mb-2 h-8 w-8 text-sky-300" />{current.failed.length ? "লোড হওয়া তথ্যে কোনো পেমেন্ট নেই।" : "কোনো অ্যাডমিশন পেমেন্ট পাওয়া যায়নি।"}</div> : <ul className="mt-4 space-y-3">{records.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(payment => <li key={payment.id} className="rounded-2xl bg-sky-50/60 p-3">
          <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words text-sm font-bold">{payment.member.name}</p><p className="mt-1 break-all text-[11px] text-slate-500">{payment.member.membershipNumber ?? payment.member.email}</p></div><p className="shrink-0 text-sm font-extrabold text-sky-800">{bdt(payment.amount)}</p></div>
          <PaymentMeta payment={payment} />
          <button type="button" onClick={() => open(payment.member, payment)} className={softAction + " mt-3"}><Pencil aria-hidden="true" className="h-4 w-4" />বিস্তারিত / আপডেট</button>
        </li>)}</ul>}
        {pages > 1 && <nav aria-label="অ্যাডমিশন পেমেন্টের পৃষ্ঠা" className="mt-4 flex items-center justify-between gap-2"><button type="button" aria-label="আগের পৃষ্ঠা" className={softAction} disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft aria-hidden="true" className="h-4 w-4" /></button><span className="text-xs">{formatNumber(currentPage)} / {formatNumber(pages)}</span><button type="button" aria-label="পরের পৃষ্ঠা" className={softAction} disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}><ChevronRight aria-hidden="true" className="h-4 w-4" /></button></nav>}
      </div>
    </>}
  </section>;
}

function AdmissionMember({ member, initialPaymentId, onBusy }: { member: UserSummary; initialPaymentId?: string; onBusy: (busy: boolean) => void }) {
  const [data, setData] = useState<Admission | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(initialPaymentId);
  const [version, setVersion] = useState(0);
  const [deleting, setDeleting] = useState<AdmissionPayment | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const deleteTrigger = useRef<HTMLButtonElement | null>(null);
  const lock = useRef(false);
  useEffect(() => {
    let cancelled = false;
    admissionsApi.member(member.id).then(({ data }) => { if (!cancelled) setData(data); }).catch(cause => { if (!cancelled) setError(errorMessage(cause)); }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [member.id]);

  async function refresh() {
    setLoading(true); setData(null);
    try {
      const { data } = await admissionsApi.member(member.id);
      setData(data); setVersion(value => value + 1);
    } finally { setLoading(false); }
  }
  async function retry() {
    setError(""); onBusy(true);
    try { await refresh(); } catch (cause) { setError(errorMessage(cause)); }
    finally { onBusy(false); }
  }
  async function mutate(operation: () => Promise<unknown>) {
    if (lock.current || !data || loading) return;
    lock.current = true; setBusy(true); onBusy(true); setError(""); setNotice("");
    let saved = false;
    try {
      await operation(); saved = true;
      setEditingId(undefined); dialog.current?.close(); setDeleting(null);
      await refresh();
      setNotice("পেমেন্ট সংরক্ষিত হয়েছে। বকেয়া হিসাব হালনাগাদ করা হয়েছে।");
    } catch (cause) {
      dialog.current?.close();
      if (saved) {
        setError("পরিবর্তন সংরক্ষিত হয়েছে, কিন্তু নতুন হিসাব লোড হয়নি। আবার পেমেন্ট দেবেন না; তথ্য রিফ্রেশ করুন।");
      } else if (cause instanceof ApiError && cause.status === 409) {
        setError("হিসাব পরিবর্তিত হয়েছে। নতুন তথ্য যাচাই করে আবার চেষ্টা করুন।");
        try { await refresh(); } catch (refreshError) { setError(`নতুন তথ্য লোড হয়নি। ${errorMessage(refreshError)}`); }
      } else { setError(errorMessage(cause)); }
    } finally { lock.current = false; setBusy(false); onBusy(false); }
  }
  const editing = data?.history.find(payment => payment.id === editingId);

  return <div className="space-y-4">
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
    {loading ? <p role="status" className="py-5 text-center text-sm">অ্যাডমিশনের হিসাব লোড হচ্ছে…</p> : !data ? <button type="button" className={softAction} onClick={() => void retry()}>তথ্য রিফ্রেশ করুন</button> : <>
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 p-4 text-white"><div><p className="text-xs">অ্যাডমিশন বকেয়া / ঋণ</p><p className="mt-1 text-2xl font-extrabold">{bdt(data.remainingAmount)}</p></div><Wallet aria-hidden="true" className="h-8 w-8" /></div>
      {editingId && !editing && <div role="status" className="text-sm text-amber-800"><p>পেমেন্টটি আর পাওয়া যাচ্ছে না। নতুন হিসাব দেখানো হচ্ছে।</p><button type="button" className={softAction + " mt-2"} onClick={() => setEditingId(undefined)}>নতুন পেমেন্ট</button></div>}
      {(!editingId || editing) && <AdmissionEntryForm key={`${version}:${editing?.id ?? "new"}`} remaining={data.remainingAmount} original={editing} disabled={busy} inactive={member.status !== "ACTIVE"} onCancel={() => setEditingId(undefined)} onSubmit={body => mutate(() => editing ? admissionsApi.update(member.id, editing.id, body) : admissionsApi.create(member.id, body as AdmissionInput))} />}
      <section className={panel}><h2 className="text-sm font-bold">পেমেন্টের ইতিহাস</h2>{!data.history.length ? <p className="mt-3 text-xs text-slate-500">এখনো কোনো অ্যাডমিশন পেমেন্ট নেই।</p> : <ul className="mt-3 divide-y divide-sky-100">{data.history.map(payment => <li key={payment.id} className="py-3 first:pt-0 last:pb-0"><div className="flex items-center justify-between gap-2"><p className="font-bold text-sky-800">{bdt(payment.amount)}</p><span className="text-xs text-slate-500">{methods[payment.method]}</span></div><PaymentMeta payment={payment} /><div className="mt-2 flex gap-2"><button type="button" disabled={busy} className={softAction} onClick={() => { setEditingId(payment.id); setError(""); setNotice(""); }}><Pencil aria-hidden="true" className="h-4 w-4" />আপডেট</button><button type="button" disabled={busy} onClick={event => { deleteTrigger.current = event.currentTarget; setDeleting(payment); dialog.current?.showModal(); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-rose-50 px-3 text-xs font-semibold text-rose-700 disabled:opacity-50"><Trash2 aria-hidden="true" className="h-4 w-4" />মুছুন</button></div></li>)}</ul>}</section>
    </>}
    <dialog ref={dialog} aria-labelledby="delete-admission-title" onCancel={event => { if (busy) event.preventDefault(); }} onClose={() => deleteTrigger.current?.focus()} className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-sm rounded-2xl border border-sky-100 bg-white p-5 text-[#07286d] shadow-xl backdrop:bg-slate-950/40">
      <h2 id="delete-admission-title" className="font-bold">পেমেন্ট মুছে ফেলবেন?</h2><p className="mt-3 text-sm">{deleting ? bdt(deleting.amount) : ""} মুছে দিলে এই টাকা আবার বকেয়া হিসাবে যোগ হবে।</p><div className="mt-4 flex gap-2"><button type="button" autoFocus disabled={busy} className={softAction} onClick={() => dialog.current?.close()}>বাতিল</button><button type="button" disabled={busy || !deleting} onClick={() => { if (deleting) void mutate(() => admissionsApi.delete(member.id, deleting.id)); }} className="min-h-11 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white disabled:opacity-50">{busy ? "অপেক্ষা করুন…" : "মুছুন"}</button></div>
    </dialog>
  </div>;
}

function AdmissionEntryForm({ remaining, original, disabled, inactive, onCancel, onSubmit }: { remaining: number; original?: AdmissionPayment; disabled: boolean; inactive: boolean; onCancel: () => void; onSubmit: (body: Partial<AdmissionInput>) => Promise<void> }) {
  const [amount, setAmount] = useState(original ? String(original.amount) : "");
  const [method, setMethod] = useState<PaymentMethod>(original?.method ?? "CASH");
  const [paidOn, setPaidOn] = useState(() => original ? admissionLocalTime(original.paidOn) : dhakaNow());
  const [dateChanged, setDateChanged] = useState(false);
  const [error, setError] = useState("");
  const blocked = !original && (inactive || remaining === 0);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (disabled || blocked) return;
    try {
      const body = admissionInput(amount, method, original || dateChanged ? paidOn : "", remaining, original);
      if (!Object.keys(body).length) { setError("কোনো তথ্য পরিবর্তন করা হয়নি।"); return; }
      await onSubmit(body);
    } catch (cause) { setError(errorMessage(cause)); }
  }
  return <form onSubmit={submit} className={panel}>
    <h2 className="text-sm font-bold">{original ? "অ্যাডমিশন পেমেন্ট আপডেট" : "অ্যাডমিশন পেমেন্ট যোগ করুন"}</h2>
    {blocked && <p className="mt-3 text-xs text-slate-500">{inactive ? "নতুন পেমেন্টের জন্য সদস্যের অ্যাক্সেস সক্রিয় থাকতে হবে।" : "অ্যাডমিশনের সম্পূর্ণ টাকা পরিশোধ করা হয়েছে।"}</p>}
    <fieldset disabled={disabled || blocked} className="mt-3 space-y-3 disabled:opacity-50">
      <label className="block text-xs font-semibold">টাকার পরিমাণ<input autoFocus={!!original} className={input} inputMode="numeric" required maxLength={8} value={amount} onChange={event => setAmount(event.target.value)} placeholder="যেমন: 5000" /><span className="mt-1 block text-[11px] font-normal text-slate-500">সর্বোচ্চ {bdt(remaining + (original?.amount ?? 0))}</span></label>
      <fieldset className="min-w-0"><legend className="mb-2 text-xs font-semibold">পেমেন্টের মাধ্যম</legend>
        <div className="grid grid-cols-2 gap-2">{methodOptions.map(({ value, icon: Icon }) => <label key={value} className="relative min-w-0 cursor-pointer">
          <input type="radio" name="admission-method" value={value} checked={method === value} onChange={() => setMethod(value)} className="peer sr-only" />
          <span className="flex min-h-16 items-center gap-2 rounded-xl border border-sky-100 bg-white p-2.5 text-sky-800 transition peer-checked:border-sky-500 peer-checked:bg-sky-soft peer-focus-visible:ring-2 peer-focus-visible:ring-sky-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed sm:p-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50"><Icon aria-hidden="true" className="h-4 w-4" /></span>
            <span className="min-w-0 flex-1 text-xs font-semibold">{methods[value]}</span>
            {method === value && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-700" />}
          </span>
        </label>)}</div>
      </fieldset>
      <fieldset className="min-w-0"><legend className="mb-2 text-xs font-semibold">পেমেন্টের তারিখ ও সময় (বাংলাদেশ)</legend>
        <PaymentDateTime value={paidOn} onChange={value => { setPaidOn(value); setDateChanged(true); }} />
        {!original && <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><p className="text-[11px] text-slate-500">{dateChanged ? "নির্বাচিত তারিখ ও সময় ব্যবহার হবে।" : "সময় পরিবর্তন না করলে বর্তমান সময় ব্যবহার হবে।"}</p>{dateChanged && <button type="button" className={softAction} onClick={() => { setPaidOn(dhakaNow()); setDateChanged(false); }}>বর্তমান সময়</button>}</div>}
      </fieldset>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <div className="flex flex-wrap gap-2"><button type="submit" className={action}><Save aria-hidden="true" className="h-4 w-4" />{disabled ? "সংরক্ষণ হচ্ছে…" : original ? "আপডেট সংরক্ষণ" : "পেমেন্ট সংরক্ষণ"}</button>{original && <button type="button" onClick={onCancel} className={softAction}>বাতিল</button>}</div>
    </fieldset>
  </form>;
}

function PaymentMeta({ payment }: { payment: AdmissionPayment }) {
  return <div className="mt-2 text-[11px] leading-relaxed text-slate-500"><p>{displayDate(payment.paidOn)} · {methods[payment.method]}</p><p className="break-words">গ্রহণ করেছেন: {payment.receiver?.name ?? "তথ্য নেই"}</p></div>;
}
