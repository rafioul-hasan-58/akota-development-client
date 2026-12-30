"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { admissionsApi, type Admission } from "@/lib/admissions";
import { errorMessage } from "@/lib/api";
import { bdt } from "@/lib/payments";
import { useAuth } from "./AuthProvider";

export function AdmissionLoanCard() {
  const { user } = useAuth();
  return user ? <LoanBalance key={user.id} /> : null;
}

function LoanBalance() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; data: Admission | null; error: string } | null>(null);
  const current = result?.attempt === attempt ? result : null;
  useEffect(() => {
    const refresh = () => setAttempt(value => value + 1);
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);
  useEffect(() => {
    let cancelled = false;
    admissionsApi.own().then(({ data }) => {
      if (!cancelled) setResult({ attempt, data, error: "" });
    }).catch(cause => {
      if (!cancelled) setResult({ attempt, data: null, error: errorMessage(cause) });
    });
    return () => { cancelled = true; };
  }, [attempt]);
  return <div className="min-w-0 rounded-2xl border border-rose-100 bg-rose-50/40 p-4 shadow-sm shadow-rose-100/60" aria-busy={!current}>
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600"><Wallet aria-hidden="true" className="h-4.5 w-4.5" /></div>
    <p className="mt-3 text-[11.5px] font-medium text-rose-700">ঋণ</p>
    <p className="mt-0.5 break-words text-lg font-extrabold text-rose-600">{current?.data ? bdt(current.data.remainingAmount) : "—"}</p>
    {!current ? <p role="status" className="mt-1 text-[11px] text-slate-500">হিসাব লোড হচ্ছে…</p> : current.error ? <div role="alert"><p className="mt-1 text-[11px] text-rose-700">{current.error}</p><button type="button" onClick={() => setAttempt(value => value + 1)} className="min-h-11 text-xs font-semibold text-rose-700 underline">আবার চেষ্টা করুন</button></div> : <p className="mt-1 text-[11px] text-slate-500">অ্যাডমিশনের বকেয়া টাকা</p>}
  </div>;
}
