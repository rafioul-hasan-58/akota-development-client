import { BalanceChangedError, monthRange, type DepositAdapter, type DepositMember, type MonthlyDue, type DepositReceipt, type DepositRequest } from "./deposits";

// Isolated demonstration service. No network writes or persistent storage.
export function createMockDepositAdapter(receiver: { id: string; name: string; role: string }, loadMembers?: () => Promise<DepositMember[]>): DepositAdapter {
  let members: DepositMember[] = [
    { id: "demo-1", name: "Demo Member — Ayesha", membershipNumber: "DEMO-001", shares: 3, monthlyInstallment: 600000 },
    { id: "demo-2", name: "Demo Member — Karim", membershipNumber: "DEMO-002", shares: 2, monthlyInstallment: 400000 },
  ];
  const ledger = new Map<string, { shares: number; principalPaid: number; finePaid: number; late: boolean }>();
  const receipts = new Map<string, { request: string; receipt: DepositReceipt }>();
  let revision = 0;
  const currentMonth = () => new Date(Date.now() + 21600000).toISOString().slice(0, 7);
  if (!loadMembers) {
    ledger.set(`demo-1:${currentMonth()}`, { shares: 3, principalPaid: 200000, finePaid: 0, late: false });
    ledger.set(`demo-2:${currentMonth()}`, { shares: 2, principalPaid: 400000, finePaid: 0, late: false });
  }
  let membersPromise: Promise<void> | undefined;
  async function ensureMembers() {
    if (!loadMembers) return;
    membersPromise ??= loadMembers().then(data => { members = data; }).catch(error => { membersPromise = undefined; throw error; });
    await membersPromise;
  }
  function authorize() { if (!["ADMIN", "SUPER_ADMIN"].includes(receiver.role)) throw new Error("Only admins and super admins can record deposits."); }
  function due(memberId: string, month: string, paidAt: string): MonthlyDue {
    monthRange(month);
    const member = members.find(item => item.id === memberId);
    if (!member) throw new Error("Member not found.");
    if (!Number.isFinite(Date.parse(paidAt))) throw new Error("Invalid payment date.");
    const existing = ledger.get(`${memberId}:${month}`);
    const shares = existing?.shares ?? member.shares;
    const installment = member.monthlyInstallment;
    const principalPaid = existing?.principalPaid ?? 0;
    const finePaid = existing?.finePaid ?? 0;
    // Demo-only assumption: a month becomes overdue at the next month's start in Dhaka.
    const paymentMonth = new Date(Date.parse(paidAt) + 21600000).toISOString().slice(0, 7);
    const overdue = month < paymentMonth && principalPaid < installment;
    const late = overdue || !!existing?.late;
    const fine = late ? shares * 20000 : 0;
    const paid = principalPaid + finePaid;
    const balance = installment + fine - paid;
    return { id: `demo:${memberId}:${month}`, member, month, shares, installment, fine, principalPaid, finePaid, paid, balance, overdue, projected: month > currentMonth(), paymentStatus: balance === 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID", timingStatus: late ? "LATE" : paid > 0 ? "ON_TIME" : "PENDING" };
  }
  const adapter: DepositAdapter = {
    mode: "demo",
    async members(search) { authorize(); await ensureMembers(); return members.filter(member => `${member.name} ${member.membershipNumber}`.toLowerCase().includes(search.trim().toLowerCase())); },
    async list(filters) {
      authorize();
      await ensureMembers();
      const month = filters.month || currentMonth();
      const keys = new Set(members.map(member => `${member.id}:${month}`));
      if (!filters.month) for (const key of ledger.keys()) keys.add(key);
      return [...keys].map(key => { const [id, month] = key.split(":"); return due(id, month, new Date().toISOString()); }).filter(row => `${row.member.name} ${row.member.membershipNumber}`.toLowerCase().includes(filters.search.toLowerCase()) && (!filters.payment || row.paymentStatus === filters.payment) && (!filters.timing || row.timingStatus === filters.timing));
    },
    async preview(memberId, months, paidAt, requested) {
      authorize();
      await ensureMembers();
      if (new Set(months).size !== months.length || months.length > 120) throw new Error("Select unique months, up to 120.");
      const dues = months.map(month => due(memberId, month, paidAt));
      const allocations = dues.map(row => {
        const input = requested?.find(item => item.month === row.month);
        const amount = requested ? input?.amount ?? 0 : row.balance;
        if (input && input.dueId !== row.id) throw new Error("Invalid due ID.");
        if (!Number.isSafeInteger(amount) || amount < 0 || amount > row.balance) throw new BalanceChangedError("An allocation exceeds the current balance. Refresh and review the preview.");
        // Demo allocation policy: principal first. Live backend must return its own split.
        const principal = Math.min(amount, row.installment - row.principalPaid);
        return { month: row.month, dueId: row.id, amount, principal, fine: amount - principal };
      });
      return { version: JSON.stringify([revision, dues]), dues, allocations, principal: allocations.reduce((sum, row) => sum + row.principal, 0), fine: allocations.reduce((sum, row) => sum + row.fine, 0), total: allocations.reduce((sum, row) => sum + row.amount, 0) };
    },
    async record(request: DepositRequest) {
      authorize();
      const prior = receipts.get(request.idempotencyKey);
      if (prior) {
        if (prior.request !== JSON.stringify(request)) throw new Error("Duplicate key used for a different payment.");
        return prior.receipt;
      }
      if (!request.idempotencyKey || !["Cash", "bKash", "Nagad", "Bank"].includes(request.method)) throw new Error("Invalid payment details.");
      const quote = await adapter.preview(request.memberId, request.allocations.map(item => item.month), request.paidAt, request.allocations);
      // Another call may have completed while preview was awaited.
      const completed = receipts.get(request.idempotencyKey);
      if (completed) {
        if (completed.request !== JSON.stringify(request)) throw new Error("Duplicate key used for a different payment.");
        return completed.receipt;
      }
      if (JSON.parse(quote.version)[0] !== revision) throw new BalanceChangedError("Balances changed while saving. Refresh and review again.");
      if (quote.version !== request.previewVersion) throw new BalanceChangedError("Balances or fines changed. Review updated totals before confirming.");
      if (!Number.isSafeInteger(request.totalReceived) || request.totalReceived <= 0 || quote.total !== request.totalReceived) throw new Error("Amount received must equal the positive allocated total.");
      for (const row of quote.dues) {
        const allocation = quote.allocations.find(item => item.month === row.month)!;
        if (!allocation.amount) continue;
        ledger.set(`${request.memberId}:${row.month}`, { shares: row.shares, principalPaid: row.principalPaid + allocation.principal, finePaid: row.finePaid + allocation.fine, late: row.timingStatus === "LATE" });
      }
      revision++;
      const receipt: DepositReceipt = { id: `DEMO-${revision}`, member: quote.dues[0].member, receiver: { id: receiver.id, name: receiver.name }, paidAt: request.paidAt, method: request.method, allocations: quote.allocations.filter(item => item.amount > 0), principal: quote.principal, fine: quote.fine, total: quote.total, demo: true };
      receipts.set(request.idempotencyKey, { request: JSON.stringify(request), receipt });
      return receipt;
    },
  };
  return adapter;
}
