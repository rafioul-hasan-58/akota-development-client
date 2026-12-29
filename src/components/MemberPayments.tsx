"use client";

import { useEffect, useState } from 'react';
import { errorMessage } from '@/lib/api';
import { bdt, MONTHS, paymentsApi, type PaymentOverview } from '@/lib/payments';

export function MemberPayments() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [overview, setOverview] = useState<PaymentOverview | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let cancelled = false;
    paymentsApi.own(year).then(({ data }) => { if (!cancelled) { setOverview(data); setError(''); } }).catch(cause => { if (!cancelled) setError(errorMessage(cause)); });
    return () => { cancelled = true; };
  }, [year, retry]);
  const current = overview?.year === year ? overview : null;
  return <section className="space-y-4 rounded-3xl border border-sky-100 bg-white p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold text-[#07286d]">মাসিক পেমেন্ট</h2><label>বছর <input aria-label="পেমেন্টের বছর" type="number" min={1900} max={9999} value={year} onChange={event => { const n = Number(event.target.value); if (n >= 1900 && n <= 9999) { setYear(n); setError(''); } }} className="w-24 rounded-lg border p-2" /></label></div>
    {error ? <p role="alert" className="text-rose-700">{error} <button className="underline" onClick={() => setRetry(n => n + 1)}>আবার চেষ্টা</button></p> : !current ? <p role="status">লোড হচ্ছে…</p> : <>
      <p>{current.paidMonths}/12 মাস পরিশোধিত · মূল টাকা {bdt(current.totalAmount)} · জরিমানা {bdt(current.totalFine)}</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{current.months.map(({ month, paid }) => <div key={month} className={`rounded-xl border p-3 text-center text-sm ${paid ? 'border-emerald-300 bg-emerald-100 text-emerald-900' : 'border-slate-200 bg-slate-50 text-slate-600'}`}><span aria-hidden="true">{paid ? '✓ ' : '○ '}</span>{MONTHS[month - 1]}<span className="block text-xs">{paid ? 'পরিশোধিত' : 'অপরিশোধিত'}</span></div>)}</div>
      <ul className="divide-y divide-sky-100">{current.months.flatMap(({ payment }) => payment ? [<li key={payment.id} className="py-3 text-sm"><strong>{MONTHS[payment.month - 1]} · {bdt(payment.amount + payment.fine)}</strong><p>{payment.shares} শেয়ার · {payment.method} · {new Date(payment.paidOn).toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka' })}</p></li>] : [])}</ul>
    </>}
  </section>;
}
