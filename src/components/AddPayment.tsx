"use client";

import { useEffect, useRef, useState } from "react";
import { Banknote, Building2, CalendarDays, Check, ChevronDown, LockKeyhole, Plus, Search, Smartphone, Wallet } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { errorMessage } from "@/lib/api";
import { usersApi, type UserSummary } from "@/lib/users";
import { formatNumber } from "@/lib/locale";
import { bdt, MONTHS, paymentsApi, type PaymentInput, type PaymentMethod, type PaymentOverview, type PaymentPreview } from "@/lib/payments";
import { dhakaNow, FINE_PER_SHARE, lateMonths, paymentTime, SHARE_PRICE } from "@/lib/payment-calculation";

const panel = "rounded-3xl border border-sky-100 bg-white p-4 shadow-sm shadow-sky-100/40 sm:p-6";
const inputClass = "min-h-12 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100";
const primary = "min-h-12 rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-40";
const METHODS = [
  { value: "CASH", label: "ক্যাশ", icon: Banknote },
  { value: "BKASH", label: "বিকাশ", icon: Smartphone },
  { value: "NOGOD", label: "নগদ", icon: Wallet },
  { value: "BANK", label: "ব্যাংক", icon: Building2 },
] as const;

export function AddPayment() {
  const { user } = useAuth();
  if (!user || !["ADMIN", "SUPER_ADMIN"].includes(user.role)) return <p role="alert">শুধু অ্যাডমিন পেমেন্ট যোগ করতে পারবেন।</p>;
  return <PaymentForm key={user.id} />;
}

function PaymentForm() {
  const [members, setMembers] = useState<UserSummary[]>([]);
  const [memberLoading, setMemberLoading] = useState(true);
  const [memberError, setMemberError] = useState("");
  const [memberRetry, setMemberRetry] = useState(0);
  const [userId, setUserId] = useState("");
  const [search, setSearch] = useState("");
  const initialYear = Number(dhakaNow().slice(0, 4));
  const [year, setYear] = useState(initialYear);
  const [lastYear, setLastYear] = useState(initialYear + 2);
  const [months, setMonths] = useState<number[]>([]);
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [paidOn, setPaidOn] = useState(dhakaNow);
  const [fineOverride, setFineOverride] = useState<{ key: string; value: string } | null>(null);
  const [overview, setOverview] = useState<{ key: string; data: PaymentOverview } | null>(null);
  const [gridError, setGridError] = useState("");
  const [retry, setRetry] = useState(0);
  const [confirmation, setConfirmation] = useState<{ input: PaymentInput; quote: PaymentPreview } | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const picker = useRef<HTMLDetailsElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const saveButton = useRef<HTMLButtonElement>(null);
  const gridKey = `${userId}:${year}:${retry}`;

  useEffect(() => {
    let cancelled = false;
    usersApi.listAll().then(data => {
      if (!cancelled) setMembers(data.filter(member => member.role === "USER" && member.status === "ACTIVE").sort((a, b) => a.name.localeCompare(b.name, "bn")));
    }).catch(cause => { if (!cancelled) setMemberError(errorMessage(cause)); }).finally(() => { if (!cancelled) setMemberLoading(false); });
    return () => { cancelled = true; };
  }, [memberRetry]);
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    paymentsApi.member(userId, year).then(({ data }) => {
      if (!cancelled) {
        setOverview({ key: gridKey, data }); setGridError("");
        setMonths(selected => selected.filter(month => !data.months.some(item => item.month === month && item.paid)));
      }
    }).catch(cause => { if (!cancelled) setGridError(errorMessage(cause)); });
    return () => { cancelled = true; };
  }, [userId, year, gridKey]);
  useEffect(() => { if (confirmation) dialog.current?.showModal(); else dialog.current?.close(); }, [confirmation]);

  const current = overview?.key === gridKey ? overview.data : null;
  const member = members.find(item => item.id === userId);
  const memberShares = current?.user.shares ?? member?.shares ?? 1;
  const shares = memberShares;
  const date = paymentTime(paidOn);
  const late = lateMonths(year, months, date);
  const fineKey = JSON.stringify([userId, year, months, shares, paidOn]);
  const calculatedFine = late.length * shares * FINE_PER_SHARE;
  const fineText = late.length && fineOverride?.key === fineKey ? fineOverride.value : String(calculatedFine);
  const fineValid = /^\d+$/.test(fineText) && Number(fineText) <= 2147483647;
  const fine = late.length ? Number(fineText) : 0;
  const total = months.length * shares * (current?.sharePrice ?? SHARE_PRICE) + (fineValid ? fine : 0);
  const canSave = !!current && !!userId && months.length > 0 && !!date && fineValid && shares >= 1 && months.every(month => current.months.some(item => item.month === month && !item.paid)) && !busy;
  const filteredMembers = members.filter(item => `${item.name} ${item.membershipNumber ?? ""}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  function invalidate() { setConfirmation(null); setError(""); setNotice(""); setFineOverride(null); }
  function refreshGrid() { setGridError(""); setRetry(value => value + 1); }
  async function review() {
    if (!canSave || !date || lock.current) return;
    lock.current = true; setBusy(true); setError(""); setNotice("");
    const input: PaymentInput = { userId, year, months: [...months], method, paidOn: date.toISOString(), fine };
    try {
      const { data } = await paymentsApi.preview(input);
      if (data.total !== total || data.items.length !== months.length || data.items.some(item => item.shares !== shares)) throw new Error("হিসাব পরিবর্তিত হয়েছে। তথ্য রিফ্রেশ করে আবার চেষ্টা করুন।");
      setConfirmation({ input, quote: data });
    } catch (cause) { setError(errorMessage(cause)); refreshGrid(); }
    finally { lock.current = false; setBusy(false); }
  }
  async function save() {
    if (!confirmation || lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try {
      const fresh = (await paymentsApi.preview(confirmation.input)).data;
      if (JSON.stringify(fresh) !== JSON.stringify(confirmation.quote)) {
        setConfirmation({ input: confirmation.input, quote: fresh });
        setError("হিসাব বদলেছে। নতুন হিসাব দেখে আবার নিশ্চিত করুন।"); return;
      }
      const { data } = await paymentsApi.create(confirmation.input);
      setNotice(`${bdt(data.total)} পেমেন্ট সফলভাবে সংরক্ষিত হয়েছে।`);
      setMonths([]); setFineOverride(null); setConfirmation(null); refreshGrid();
    } catch (cause) {
      setError(`${errorMessage(cause)} মাসের তথ্য রিফ্রেশ করা হচ্ছে; আবার দেওয়ার আগে পরিশোধিত মাস যাচাই করুন।`);
      setConfirmation(null); refreshGrid();
    } finally { lock.current = false; setBusy(false); }
  }
  async function remove(id: string, month: number) {
    if (lock.current || !window.confirm(`${MONTHS[month - 1]} মাসের ভুল পেমেন্ট মুছবেন?`)) return;
    lock.current = true; setBusy(true); setError("");
    try { await paymentsApi.delete(id); setNotice("পেমেন্ট মুছে ফেলা হয়েছে।"); setMonths([]); refreshGrid(); }
    catch (cause) { setError(errorMessage(cause)); }
    finally { lock.current = false; setBusy(false); }
  }

  return <section className="space-y-5 pb-5 text-[#07286d]" aria-labelledby="add-payment-title">
    <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700"><Wallet className="h-6 w-6" /></span><div><h1 id="add-payment-title" className="text-xl font-extrabold">পেমেন্ট যোগ করুন</h1><p className="mt-1 text-xs text-slate-500">সদস্যের মাসিক জমা সহজেই গ্রহণ করুন</p></div></div>
    {notice && <p role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
    {error && !confirmation && <p role="alert" className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
    <fieldset disabled={busy || !!confirmation} className="min-w-0 space-y-5 disabled:opacity-70">
      <div className={panel}>
        <h2 className="mb-3 text-sm font-bold">১. সদস্য নির্বাচন</h2>
        <details ref={picker} className="relative" onKeyDown={event => { if (event.key === "Escape" && picker.current) { picker.current.open = false; picker.current.querySelector("summary")?.focus(); } }}>
          <summary className={`${inputClass} flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden`}><span>{member ? <><strong className="block">{member.name}</strong><small className="text-slate-500">{member.membershipNumber ?? "সদস্য নম্বর দেওয়া হয়নি"}</small></> : "সদস্য নির্বাচন করুন"}</span><ChevronDown className="h-4 w-4 shrink-0" /></summary>
          <div className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-sky-100 bg-white p-3 shadow-xl">
            <label className="relative block"><Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" /><input aria-label="নাম বা সদস্য নম্বর দিয়ে খুঁজুন" className={`${inputClass} pl-9`} value={search} onChange={event => setSearch(event.target.value)} placeholder="নাম বা সদস্য নম্বর দিয়ে খুঁজুন" /></label>
            <div className="mt-2 max-h-60 overflow-y-auto">{memberLoading ? <p role="status" className="p-3 text-sm">সদস্য লোড হচ্ছে…</p> : memberError ? <p role="alert" className="p-3 text-sm text-rose-700">{memberError} <button type="button" className="min-h-11 underline" onClick={() => { setMemberLoading(true); setMemberError(""); setMemberRetry(value => value + 1); }}>আবার চেষ্টা করুন</button></p> : filteredMembers.length === 0 ? <p className="p-3 text-sm text-slate-500">কোনো সদস্য পাওয়া যায়নি।</p> : filteredMembers.map(item => <button type="button" key={item.id} aria-pressed={item.id === userId} className={`flex min-h-14 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left hover:bg-sky-50 ${userId === item.id ? "bg-sky-50" : ""}`} onClick={() => {
              setUserId(item.id); setMonths([]); setGridError(""); setSearch(""); invalidate();
              if (picker.current) { picker.current.open = false; picker.current.querySelector("summary")?.focus(); }
            }}><span><strong className="block text-sm">{item.name}</strong><small className="text-slate-500">{item.membershipNumber ?? "সদস্য নম্বর দেওয়া হয়নি"}</small></span>{item.id === userId && <Check className="h-4 w-4 text-sky-600" />}</button>)}</div>
          </div>
        </details>
      </div>

      <div className={`${panel} space-y-5`}>
        <fieldset><legend className="mb-3 text-sm font-bold">২. বছর নির্বাচন</legend><label className="mb-3 block text-xs">অন্য বছর<input type="number" min={1900} max={9999} value={year} className={inputClass} onChange={event => { const value = Number(event.target.value); if (Number.isInteger(value) && value >= 1900 && value <= 9999) { setYear(value); setMonths([]); setGridError(""); invalidate(); } }} /></label><div className="flex gap-2 overflow-x-auto pb-2">{Array.from({ length: lastYear - (initialYear - 1) + 1 }, (_, index) => initialYear - 1 + index).map(value => <button type="button" key={value} aria-pressed={year === value} onClick={() => { setYear(value); setMonths([]); setGridError(""); invalidate(); }} className={`min-h-12 min-w-20 rounded-xl border px-4 text-base font-bold ${value === year ? "border-sky-700 bg-sky-700 text-white shadow-md shadow-sky-100" : "border-sky-100 bg-sky-50/50"}`}>{formatNumber(value)}</button>)}<button type="button" disabled={lastYear >= 9999} aria-label="আরও বছর দেখুন" onClick={() => setLastYear(value => Math.min(9999, value + 3))} className="flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-dashed border-sky-200"><Plus className="h-5 w-5" /></button></div></fieldset>
        <div><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-bold">৩. মাস নির্বাচন</h2><span className="rounded-full bg-sky-50 px-3 py-1 text-xs text-sky-700">{formatNumber(months.length)}টি নির্বাচিত</span></div>
          {gridError ? <p role="alert" className="mb-3 text-sm text-rose-700">{gridError} <button type="button" className="min-h-11 underline" onClick={refreshGrid}>আবার চেষ্টা করুন</button></p> : userId && !current ? <p role="status" className="mb-3 text-sm text-slate-500">মাসের তথ্য লোড হচ্ছে…</p> : !userId && <p className="mb-3 text-xs text-slate-500">মাস বেছে নিতে আগে সদস্য নির্বাচন করুন।</p>}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{MONTHS.map((name, index) => {
            const month = index + 1, paid = current?.months.some(item => item.month === month && item.paid), selected = months.includes(month);
            return <button type="button" key={month} disabled={!current || paid} aria-pressed={selected} aria-label={`${name}: ${paid ? "পরিশোধিত, লক করা" : selected ? "নির্বাচিত" : "নির্বাচন করুন"}`} onClick={() => { setMonths(values => values.includes(month) ? values.filter(value => value !== month) : [...values, month].sort((a, b) => a - b)); invalidate(); }} className={`relative flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border px-1 py-3 transition ${paid ? "border-emerald-200 bg-emerald-50 text-emerald-700" : selected ? "border-sky-600 bg-sky-600 text-white shadow-md shadow-sky-100" : "border-sky-100 bg-slate-50/70 hover:border-sky-300 disabled:opacity-40"}`}>
              {paid || selected ? <Check className="h-4 w-4" /> : <CalendarDays className="h-4 w-4 opacity-50" />}<strong className="text-xs sm:text-sm">{name}</strong><span className="text-[10px]">{paid ? "পরিশোধিত" : selected ? "নির্বাচিত" : "নির্বাচন করুন"}</span>{paid && <LockKeyhole aria-hidden="true" className="absolute right-2 top-2 h-3 w-3 opacity-60" />}
            </button>;
          })}</div><p className="mt-3 text-xs leading-relaxed text-slate-500">একসঙ্গে একাধিক মাস বেছে নিন। সবুজ মাসের পেমেন্ট আগেই দেওয়া হয়েছে।</p>
        </div>
      </div>

      <section className={panel}><h2 className="mb-3 text-sm font-bold">৪. মাসিক পরিমাণ</h2><p className="text-lg font-bold">{formatNumber(shares)} শেয়ার × {bdt(current?.sharePrice ?? SHARE_PRICE)} = {bdt(shares * (current?.sharePrice ?? SHARE_PRICE))}</p><p className="mt-2 text-xs text-slate-500">সদস্যের বর্তমান শেয়ার অনুযায়ী প্রতি মাসের পরিমাণ নির্ধারিত হবে।</p></section>
      <div className={`${panel} space-y-5`}>
        <fieldset><legend className="mb-3 text-sm font-bold">৫. পেমেন্টের মাধ্যম</legend><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{METHODS.map(({ value, label, icon: Icon }) => <label key={value} className={`flex min-h-20 cursor-pointer items-center gap-2 rounded-2xl border p-3 ${method === value ? "border-sky-500 bg-sky-50" : "border-sky-100"}`}><input type="radio" name="method" value={value} checked={method === value} onChange={() => { setMethod(value); setError(""); setNotice(""); }} className="h-4 w-4 accent-sky-700" /><span><Icon className="mb-1 h-5 w-5 text-sky-700" /><strong className="text-xs">{label}</strong></span></label>)}</div></fieldset>
        <label className="block space-y-2"><span className="text-sm font-bold">৬. পেমেন্টের তারিখ ও সময়</span><input type="datetime-local" className={inputClass} value={paidOn} onChange={event => { setPaidOn(event.target.value); invalidate(); }} /><span className="block text-xs leading-relaxed text-slate-500">বাংলাদেশ সময় · প্রতি মাসের প্রথম শুক্রবার সন্ধ্যা ৭টার পরে প্রতি শেয়ারে ৳২০০ জরিমানা।</span></label>
        {!date && <p role="alert" className="text-xs text-rose-700">সঠিক তারিখ ও সময় দিন।</p>}
        {late.length > 0 && <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4"><label className="block space-y-2"><span className="text-sm font-bold">মোট জরিমানা (৳)</span><input inputMode="numeric" className={inputClass} value={fineText} onChange={event => { setFineOverride({ key: fineKey, value: event.target.value }); setError(""); }} /></label><p className="text-xs leading-relaxed text-amber-900">বিলম্বিত মাস: {late.map(month => MONTHS[month - 1]).join(", ")}। হিসাব: {formatNumber(late.length)} × {formatNumber(shares)} শেয়ার × ৳২০০ = {bdt(calculatedFine)}। প্রয়োজনে মোট জরিমানা বদলাতে পারেন।</p>{!fineValid && <p role="alert" className="text-xs text-rose-700">শূন্য বা ধনাত্মক পূর্ণ টাকায় জরিমানা দিন।</p>}</div>}
      </div>
    </fieldset>
    {current && current.paidMonths > 0 && <details className={panel}><summary className="cursor-pointer text-sm font-bold">সংরক্ষিত পেমেন্ট ({formatNumber(current.paidMonths)})</summary><ul className="mt-3 divide-y divide-sky-100">{current.months.flatMap(({ payment }) => payment ? [<li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"><span>{MONTHS[payment.month - 1]} · {bdt(payment.amount + payment.fine)}</span><button type="button" disabled={busy || !!confirmation} className="min-h-11 text-rose-700 underline" onClick={() => void remove(payment.id, payment.month)}>ভুল পেমেন্ট মুছুন</button></li>] : [])}</ul></details>}
    <div className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 rounded-2xl border border-sky-200 bg-white/95 p-4 shadow-xl shadow-sky-900/10 backdrop-blur-lg">
      <div className="flex flex-wrap items-center justify-between gap-3"><div aria-live="polite"><p className="text-[11px] text-slate-500">{formatNumber(months.length)} মাস × {bdt(shares * SHARE_PRICE)} + {fineValid ? bdt(fine) : "—"} জরিমানা</p><p className="mt-1 text-xl font-extrabold">মোট {fineValid ? bdt(total) : "—"}</p></div><button ref={saveButton} type="button" className={primary} disabled={!canSave || !!confirmation} onClick={() => void review()}>{busy ? "অপেক্ষা করুন…" : "সংরক্ষণ করুন"}</button></div>
    </div>
    <dialog ref={dialog} aria-labelledby="payment-confirm-title" onCancel={event => { if (busy) event.preventDefault(); else setConfirmation(null); }} onClose={() => { setConfirmation(null); saveButton.current?.focus(); }} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl bg-white p-6 text-[#07286d] shadow-2xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm">
      {confirmation && <><h2 id="payment-confirm-title" className="text-lg font-bold">পেমেন্ট নিশ্চিত করুন</h2><p className="mt-2 font-semibold">{member?.name}</p><p className="text-xs text-slate-500">{member?.membershipNumber} · {formatNumber(confirmation.input.year)}</p><ul className="my-4 divide-y divide-sky-100">{confirmation.quote.items.map(item => <li key={item.month} className="flex justify-between gap-2 py-2 text-sm"><span>{MONTHS[item.month - 1]}</span><span>{bdt(item.amount)} + {bdt(item.fine)}</span></li>)}</ul><p className="text-xs text-slate-500">{METHODS.find(item => item.value === confirmation.input.method)?.label} · {new Date(confirmation.input.paidOn).toLocaleString("bn-BD", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" })}</p><p className="mt-3 text-xl font-extrabold">মোট {bdt(confirmation.quote.total)}</p>{error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}<div className="mt-6 flex gap-3"><button autoFocus type="button" disabled={busy} onClick={() => setConfirmation(null)} className="min-h-12 flex-1 rounded-xl border border-sky-200 px-3 text-sm">ফিরে যান</button><button type="button" disabled={busy} onClick={() => void save()} className={`${primary} flex-1`}>{busy ? "সংরক্ষণ হচ্ছে…" : "নিশ্চিত করুন"}</button></div></>}
    </dialog>
  </section>;
}
