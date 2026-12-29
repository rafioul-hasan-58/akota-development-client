"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth } from "./AuthProvider";
import { errorMessage } from "@/lib/api";
import { usersApi } from "@/lib/users";
import { createMockDepositAdapter } from "@/lib/deposits-mock";
import { BalanceChangedError, bangladeshDate, bdt, dhakaNow, moneyInput, monthRange, paymentInstant, type DepositAdapter, type DepositFilters, type DepositMember, type DepositQuote, type DepositReceipt, type MonthlyDue, type PaymentMethod } from "@/lib/deposits";

const panel = "rounded-3xl border border-sky-100 bg-white p-4 sm:p-6 shadow-sm space-y-4";
const input = "min-h-11 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm text-[#07286d] disabled:bg-slate-100";
const button = "min-h-11 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50";
const secondary = "min-h-11 rounded-xl border border-sky-200 px-4 py-2 text-sm text-sky-800 disabled:opacity-50";
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block space-y-1 text-sm font-medium text-slate-600"><span>{label}</span>{children}</label>; }
function Status({ row }: { row: MonthlyDue }) { return <div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-sky-50 px-2 py-1">{row.paymentStatus}</span><span className={`rounded-full px-2 py-1 ${row.timingStatus === "LATE" ? "bg-amber-100 text-amber-900" : "bg-slate-100"}`}>{row.timingStatus}</span></div>; }

export function MonthlyDeposits() {
  const { user } = useAuth();
  const id = user?.id, name = user?.name, role = user?.role;
  const adapter = useMemo(() => id && name && role ? createMockDepositAdapter({ id, name, role }, async () => {
    const users = await usersApi.listAll();
    return users.filter(user => !user.deletedAt).map(user => ({
      id: user.id, name: user.name, membershipNumber: user.membershipNumber || user.email,
      shares: user.purchasedShareCount ?? 0,
      monthlyInstallment: Math.round((user.monthlyInstallmentAmount ?? 0) * 100),
    })).sort((a, b) => a.name.localeCompare(b.name));
  }) : null, [id, name, role]);
  if (!user || !["ADMIN", "SUPER_ADMIN"].includes(user.role) || !adapter) return <p role="alert">Only admins and super admins can record deposits.</p>;
  return <DepositWorkspace adapter={adapter} />;
}

export function DepositWorkspace({ adapter }: { adapter: DepositAdapter }) {
  const [filters, setFilters] = useState<DepositFilters>({ search: "", month: "", payment: "", timing: "" });
  const [rows, setRows] = useState<MonthlyDue[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [open, setOpen] = useState(false);
  const [receipt, setReceipt] = useState<DepositReceipt | null>(null);
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
    setLoading(true); setListError("");
    adapter.list(filters).then(data => { if (!cancelled) setRows(data); }).catch(error => { if (!cancelled) setListError(errorMessage(error)); }).finally(() => { if (!cancelled) setLoading(false); });
    }, 150);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [adapter, filters, refresh]);
  return <div className="space-y-5 text-[#07286d]">
    <div className="deposit-screen space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-xl font-extrabold">Monthly Deposits</h1><button className={button} onClick={() => { setOpen(true); setReceipt(null); }} disabled={open}>Record deposit</button></div>
      {adapter.mode === "demo" && <p role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><strong>Demo only — payments are not persisted.</strong> User names come from the user list. Demo balances are held in memory and reset when this screen closes. No real deposit API is connected.</p>}
      {open && <DepositForm adapter={adapter} onCancel={() => setOpen(false)} onSuccess={result => { setReceipt(result); setOpen(false); setRefresh(value => value + 1); }} />}
      <section className={panel} aria-label="Monthly deposits list">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Search member"><input className={input} placeholder="Name or membership number" value={filters.search} onChange={event => setFilters({ ...filters, search: event.target.value })} /></Field>
          <Field label="Month"><input className={input} type="month" value={filters.month} onChange={event => setFilters({ ...filters, month: event.target.value })} /></Field>
          <Field label="Payment status"><select className={input} value={filters.payment} onChange={event => setFilters({ ...filters, payment: event.target.value })}><option value="">All payment statuses</option>{["UNPAID", "PARTIAL", "PAID"].map(value => <option key={value}>{value}</option>)}</select></Field>
          <Field label="Timing status"><select className={input} value={filters.timing} onChange={event => setFilters({ ...filters, timing: event.target.value })}><option value="">All timing statuses</option>{["PENDING", "ON_TIME", "LATE"].map(value => <option key={value}>{value}</option>)}</select></Field>
        </div>
        <p className="text-xs text-slate-500">Payment and timing are separate: a deposit can be PAID and LATE.</p>
        {loading ? <p role="status">Loading monthly balances…</p> : listError ? <div role="alert">{listError} <button className={secondary} onClick={() => setRefresh(value => value + 1)}>Retry</button></div> : rows.length === 0 ? <p>No monthly dues match these filters.</p> : <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Monthly balances, scroll horizontally"><table className="w-full text-left text-sm"><thead><tr>{["Member", "Month", "Shares", "Installment", "Fine", "Amount paid", "Remaining", "Payment status", "Timing status"].map(label => <th className="whitespace-nowrap p-3" key={label} scope="col">{label}</th>)}</tr></thead><tbody>{rows.map(row => <tr key={row.id} className="border-t border-sky-100"><td className="min-w-40 p-3">{row.member.name}<small className="block text-slate-500">{row.member.membershipNumber}</small></td>{[row.month, row.shares, bdt(row.installment), bdt(row.fine), bdt(row.paid), bdt(row.balance), row.paymentStatus, row.timingStatus].map((value, index) => <td className="whitespace-nowrap p-3" key={index}>{value}</td>)}</tr>)}</tbody></table></div>}
      </section>
    </div>
    {receipt && <section id="deposit-receipt" className={panel} aria-label="Deposit receipt" tabIndex={-1} ref={element => { element?.focus(); }}>
      <h2 className="text-lg font-bold">{receipt.demo ? "Sample receipt — NOT a persisted payment" : "Deposit receipt"}</h2>
      <dl className="grid gap-3 text-sm">{[["Deposit ID", receipt.id], ["Member", `${receipt.member.name} (${receipt.member.membershipNumber})`], ["Receiving admin", `${receipt.receiver.name} (${receipt.receiver.id})`], ["Payment date (Bangladesh)", bangladeshDate(receipt.paidAt)], ["Payment method", receipt.method], ["Principal", bdt(receipt.principal)], ["Fines", bdt(receipt.fine)], ["Total", bdt(receipt.total)]].map(([label, value]) => <div key={label}><dt className="text-slate-500">{label}</dt><dd className="break-words font-semibold">{value}</dd></div>)}</dl>
      <Breakdown quote={receipt} />
      <button className={`${button} print:hidden`} onClick={() => window.print()}>Print receipt</button>
    </section>}
  </div>;
}

function Breakdown({ quote }: { quote: Pick<DepositQuote, "allocations"> }) { return <ul className="space-y-2 text-sm">{quote.allocations.filter(row => row.amount > 0).map(row => <li key={row.month} className="rounded-xl bg-sky-50 p-3"><strong>{row.month}: {bdt(row.amount)}</strong><p>Principal {bdt(row.principal)} · Fine {bdt(row.fine)}</p></li>)}</ul>; }

function DepositForm({ adapter, onCancel, onSuccess }: { adapter: DepositAdapter; onCancel: () => void; onSuccess: (receipt: DepositReceipt) => void }) {
  const [members, setMembers] = useState<DepositMember[]>([]);
  const [member, setMember] = useState<DepositMember | null>(null);
  const [memberLoading, setMemberLoading] = useState(true);
  const [memberError, setMemberError] = useState("");
  const [memberRetry, setMemberRetry] = useState(0);
  const [start, setStart] = useState(dhakaNow().slice(0, 7));
  const [end, setEnd] = useState("");
  const [months, setMonths] = useState<string[]>([]);
  const [quote, setQuote] = useState<DepositQuote | null>(null);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [received, setReceived] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("Cash");
  const [paidAt, setPaidAt] = useState(dhakaNow);
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState(false);
  const [quoted, setQuoted] = useState(false);
  const lock = useRef(false);
  const key = useRef<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
    setMemberLoading(true); setMemberError("");
    adapter.members("").then(data => { if (!cancelled) setMembers(data); }).catch(error => { if (!cancelled) setMemberError(errorMessage(error)); }).finally(() => { if (!cancelled) setMemberLoading(false); });
    }, 150);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [adapter, memberRetry]);
  function invalidate() { setReview(false); setQuoted(false); key.current = null; }
  async function loadPreview(nextMonths: string[], reset: boolean) {
    if (!member || lock.current) return;
    lock.current = true; setBusy(true); setError(""); invalidate();
    try {
      const next = await adapter.preview(member.id, nextMonths, paymentInstant(paidAt));
      setQuote(next); setMonths(nextMonths);
      setAmounts(previous => Object.fromEntries(next.dues.map(row => [row.month, reset || previous[row.month] === undefined ? (row.balance / 100).toFixed(2) : previous[row.month]])));
    } catch (cause) { setError(errorMessage(cause)); }
    finally { lock.current = false; setBusy(false); }
  }
  const total = months.reduce((sum, month) => sum + moneyInput(amounts[month] ?? ""), 0);
  const receivedPaisa = moneyInput(received);
  const invalidAllocation = !quote || months.length === 0 || quote.dues.some(row => !Number.isFinite(moneyInput(amounts[row.month] ?? "")) || moneyInput(amounts[row.month] ?? "") > row.balance);
  const matches = Number.isFinite(total) && total > 0 && receivedPaisa === total;
  async function reviewDeposit() {
    if (!member || !quote || invalidAllocation || !matches || lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try {
      const next = await adapter.preview(member.id, months, paymentInstant(paidAt), quote.dues.map(row => ({ month: row.month, dueId: row.id, amount: moneyInput(amounts[row.month]) })));
      if (next.version !== quote.version) { setQuote(next); setQuoted(false); setError("Balances or fines changed. Review the refreshed balances and allocations, then review again."); return; }
      setQuote(next); setQuoted(true); setReview(true); key.current = crypto.randomUUID();
    } catch (cause) {
      setError(errorMessage(cause));
      if (cause instanceof BalanceChangedError) { try { setQuote(await adapter.preview(member.id, months, paymentInstant(paidAt))); } catch (refreshError) { setError(errorMessage(refreshError)); } }
    } finally { lock.current = false; setBusy(false); }
  }
  async function confirm() {
    if (!member || !quote || !review || !quoted || !key.current || lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try {
      const result = await adapter.record({ memberId: member.id, allocations: quote.allocations.map(({ month, dueId, amount }) => ({ month, dueId, amount })), totalReceived: receivedPaisa, method, paidAt: paymentInstant(paidAt), reference: reference.trim(), notes: notes.trim(), previewVersion: quote.version, idempotencyKey: key.current });
      onSuccess(result);
    } catch (cause) {
      setError(errorMessage(cause));
      if (cause instanceof BalanceChangedError) {
        invalidate();
        try { setQuote(await adapter.preview(member.id, months, paymentInstant(paidAt))); } catch (refreshError) { setError(errorMessage(refreshError)); }
      }
    } finally { lock.current = false; setBusy(false); }
  }
  return <section className={panel} aria-label="Record deposit">
    <h2 className="text-lg font-bold">{review ? "Review deposit" : "Record deposit"}</h2>
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
    {busy && <p role="status">{review ? "Saving deposit…" : "Loading preview…"}</p>}
    <fieldset disabled={busy} className="min-w-0 space-y-4 disabled:opacity-60">
      {!review ? <>
        <Field label="Name">
          <select className={input} value={member?.id ?? ""} disabled={memberLoading || !!memberError || !members.length} onChange={event => {
            setMember(members.find(item => item.id === event.target.value) ?? null);
            setMonths([]); setQuote(null); setAmounts({}); setReceived(""); setError(""); invalidate();
          }}>
            <option value="">{memberLoading ? "Loading users..." : "Select a user"}</option>
            {members.map(item => <option key={item.id} value={item.id}>{item.name} ({item.membershipNumber})</option>)}
          </select>
        </Field>
        {memberLoading ? <p role="status">Loading users...</p> : memberError ? <p role="alert">{memberError} <button className={secondary} onClick={() => setMemberRetry(value => value + 1)}>Retry</button></p> : !members.length && <p>No users found.</p>}
        {member && <>
          <div className="rounded-xl bg-sky-50 p-3 text-sm"><strong>{member.name}</strong><p>{member.membershipNumber} · {member.shares} shares</p><p>Standard monthly installment: {bdt(member.monthlyInstallment)}</p></div>
          <Field label="Actual payment date/time (Bangladesh, UTC+06:00)"><input type="datetime-local" className={input} value={paidAt} onChange={event => { setPaidAt(event.target.value); setQuote(null); invalidate(); }} /></Field>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="Month / range start"><input type="month" className={input} value={start} onChange={event => setStart(event.target.value)} /></Field><Field label="Range end (optional)"><input type="month" className={input} value={end} onChange={event => setEnd(event.target.value)} /></Field></div>
          <div className="flex flex-wrap gap-2"><button className={secondary} onClick={() => { try { const next = [...new Set([...months, ...monthRange(start, end || start)])].sort(); if (next.length > 120) throw new Error("Select at most 120 months."); void loadPreview(next, false); } catch (cause) { setError(errorMessage(cause)); } }}>{end ? "Add range" : "Add month"}</button><button className={secondary} disabled={!months.length} onClick={() => void loadPreview(months, false)}>Refresh balances</button></div>
          <p className="text-xs text-slate-500">Duplicate months are ignored. Share snapshots, installments, fines and allocation splits come from the service preview. Fully paid months cannot receive payments.</p>
          {!quote && months.length > 0 && <p role="status">Refresh balances for the selected payment date before continuing.</p>}
          {quote && <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Payment allocations, scroll horizontally"><table className="w-full text-left text-sm"><thead><tr>{["Month", "Shares", "Installment", "Fine", "Already paid", "Balance", "Apply payment (BDT)", "Remove"].map(label => <th className="whitespace-nowrap p-2" key={label} scope="col">{label}</th>)}</tr></thead><tbody>{quote.dues.map(row => <tr key={row.month} className="border-t border-sky-100"><td className="min-w-36 p-2"><strong>{row.month}</strong><Status row={row} />{row.overdue && <p className="text-amber-800">Overdue</p>}{row.balance === 0 && <p>Fully paid</p>}{row.projected && <p>Future preview</p>}</td>{[row.shares, bdt(row.installment), bdt(row.fine), bdt(row.paid), bdt(row.balance)].map((value, index) => <td className="whitespace-nowrap p-2" key={index}>{value}</td>)}<td className="min-w-40 p-2"><input aria-label={`Apply payment for ${row.month} in BDT`} className={input} inputMode="decimal" value={amounts[row.month] ?? ""} disabled={row.balance === 0} onChange={event => { setAmounts({ ...amounts, [row.month]: event.target.value }); invalidate(); }} />{(!Number.isFinite(moneyInput(amounts[row.month] ?? "")) || moneyInput(amounts[row.month] ?? "") > row.balance) && <p className="text-xs text-rose-700">Enter 0 to {bdt(row.balance)}, up to 2 decimals.</p>}</td><td className="p-2"><button aria-label={`Remove ${row.month}`} className={secondary} onClick={() => void loadPreview(months.filter(month => month !== row.month), false)}>Remove</button></td></tr>)}</tbody></table></div>}
          <Field label="Total amount received (BDT)"><input className={input} inputMode="decimal" value={received} onChange={event => { setReceived(event.target.value); invalidate(); }} /></Field>
          <Field label="Payment method"><select className={input} value={method} onChange={event => { setMethod(event.target.value as PaymentMethod); invalidate(); }}>{["Cash", "bKash", "Nagad", "Bank"].map(value => <option key={value}>{value}</option>)}</select></Field>
          <Field label="Transaction reference (optional)"><input className={input} maxLength={120} value={reference} onChange={event => { setReference(event.target.value); invalidate(); }} /></Field>
          <Field label="Notes (optional)"><textarea className={input} rows={3} maxLength={1000} value={notes} onChange={event => { setNotes(event.target.value); invalidate(); }} /></Field>
        </>}
      </> : <><p className="font-semibold">{member?.name} · {member?.membershipNumber}</p><p className="text-sm">{method} · {bangladeshDate(paymentInstant(paidAt))} (Bangladesh)</p>{reference && <p className="break-words text-sm">Reference: {reference}</p>}{notes && <p className="whitespace-pre-wrap break-words text-sm">Notes: {notes}</p>}{quote && <Breakdown quote={quote} />}</>}
      {member && <div className="space-y-2 rounded-2xl bg-sky-50 p-4 text-sm" aria-live="polite">
        <p>Total installment allocation: <strong>{quoted && quote ? bdt(quote.principal) : "Calculated on review"}</strong></p>
        <p>Total fine allocation: <strong>{quoted && quote ? bdt(quote.fine) : "Calculated on review"}</strong></p>
        <p>Total allocated: <strong>{Number.isFinite(total) ? bdt(total) : "Enter valid allocations"}</strong></p>
        <p>Amount received: <strong>{Number.isFinite(receivedPaisa) ? bdt(receivedPaisa) : "Enter amount received"}</strong></p>
        <p>Unallocated difference: <strong>{Number.isFinite(total) && Number.isFinite(receivedPaisa) ? bdt(receivedPaisa - total) : "—"}</strong></p>
        {!matches && <p className="text-rose-800">Amount received must exactly equal the allocated total, greater than zero. Adjust the received amount or monthly allocations.</p>}
      </div>}
      <div className="flex flex-wrap gap-2">{review ? <><button className={secondary} onClick={invalidate}>Edit deposit</button><button className={button} onClick={() => void confirm()}>Confirm deposit</button></> : <><button className={secondary} onClick={onCancel}>Cancel</button><button className={button} disabled={!member || invalidAllocation || !matches} onClick={() => void reviewDeposit()}>Review deposit</button></>}</div>
    </fieldset>
  </section>;
}
