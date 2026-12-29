export type PaymentStatus = "UNPAID" | "PARTIAL" | "PAID";
export type TimingStatus = "PENDING" | "ON_TIME" | "LATE";
export type PaymentMethod = "Cash" | "bKash" | "Nagad" | "Bank";
export type DepositMember = { id: string; name: string; membershipNumber: string; shares: number; monthlyInstallment: number };
// All monetary values crossing the adapter boundary are integer paisa.
export type MonthlyDue = {
  id: string; member: DepositMember; month: string; shares: number; installment: number;
  fine: number; principalPaid: number; finePaid: number; paid: number; balance: number;
  paymentStatus: PaymentStatus; timingStatus: TimingStatus; overdue: boolean; projected: boolean;
};
export type Allocation = { month: string; dueId: string; amount: number };
export type QuotedAllocation = Allocation & { principal: number; fine: number };
export type DepositQuote = { version: string; dues: MonthlyDue[]; allocations: QuotedAllocation[]; principal: number; fine: number; total: number };
export type DepositRequest = { memberId: string; allocations: Allocation[]; totalReceived: number; method: PaymentMethod; paidAt: string; reference: string; notes: string; previewVersion: string; idempotencyKey: string };
export type DepositReceipt = { id: string; member: DepositMember; receiver: { id: string; name: string }; paidAt: string; method: PaymentMethod; allocations: QuotedAllocation[]; principal: number; fine: number; total: number; demo: boolean };
export type DepositFilters = { search: string; month: string; payment: string; timing: string };
export interface DepositAdapter {
  mode: "demo" | "live";
  members(search: string): Promise<DepositMember[]>;
  list(filters: DepositFilters): Promise<MonthlyDue[]>;
  preview(memberId: string, months: string[], paidAt: string, allocations?: Allocation[]): Promise<DepositQuote>;
  record(request: DepositRequest): Promise<DepositReceipt>;
}
export class BalanceChangedError extends Error {}
export const bdt = (paisa: number) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", minimumFractionDigits: 2 }).format(paisa / 100);
export const bangladeshDate = (iso: string) => new Intl.DateTimeFormat("en-BD", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
export const dhakaNow = () => new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 16);
export function paymentInstant(local: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) throw new Error("Enter a valid Bangladesh payment date and time.");
  const date = new Date(`${local}:00+06:00`);
  if (!Number.isFinite(date.getTime())) throw new Error("Invalid payment date.");
  return date.toISOString();
}
export function moneyInput(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return NaN;
  const [whole, fraction = ""] = value.split(".");
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(amount) ? amount : NaN;
}
export function monthRange(start: string, end = start): string[] {
  const valid = (value: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && Number(value.slice(0, 4)) >= 1900 && Number(value.slice(0, 4)) <= 9999;
  if (!valid(start) || !valid(end) || end < start) throw new Error("Choose valid months with the end on or after the start.");
  const result: string[] = [];
  let [year, month] = start.split("-").map(Number);
  while (`${year}-${String(month).padStart(2, "0")}` <= end) {
    result.push(`${year}-${String(month).padStart(2, "0")}`);
    if (result.length > 120) throw new Error("Select at most 120 months at a time.");
    if (++month === 13) { month = 1; year++; }
  }
  return result;
}
