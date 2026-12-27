export type AccountRole = "user" | "admin";

export function dashboardPath(role: AccountRole) {
  return role === "admin" ? "/admin/dashboard" : "/dashboard";
}

export interface DemoMember {
  accountRole: AccountRole;
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  memberSince: string;
  shares: number;
  monthlyInstallment: number;
  totalDeposited: number;
  estimatedProfit: number;
  currentMonthPaid: boolean;
  nextDueDate: string;
  nominee: string;
}

export const DEMO_MEMBER: DemoMember = {
  accountRole: "user",
  id: "AKG-2024-018",
  name: "Rafioul Sourav",
  role: "Active Shareholder",
  phone: "+880 17XX-XXXXXX",
  email: "member@akotagroup.org",
  memberSince: "January 2024",
  shares: 2,
  monthlyInstallment: 4000,
  totalDeposited: 144000,
  estimatedProfit: 24800,
  currentMonthPaid: true,
  nextDueDate: "Jan 10, 2027",
  nominee: "Family Nominee (100%)",
};

export const DEMO_ADMIN: DemoMember = {
  ...DEMO_MEMBER,
  id: "AKG-ADMIN-001",
  name: "Akota Administrator",
  role: "Administrator",
  accountRole: "admin",
  email: "admin@akotagroup.org",
};

export interface DepositRecord {
  id: string;
  period: string; // YYYY-MM installment month, independent of payment date.
  month: string;
  amount: number;
  status: "Paid" | "Upcoming";
  date: string;
  method: string;
  reference: string;
}

export const DEPOSIT_HISTORY: DepositRecord[] = [
  {
    id: "DEP-2027-01",
    period: "2027-01",
    month: "January 2027",
    amount: 4000,
    status: "Upcoming",
    date: "Due Jan 10, 2027",
    method: "bKash / Bank",
    reference: "Pending",
  },
  {
    id: "DEP-2026-12",
    period: "2026-12",
    month: "December 2026",
    amount: 4000,
    status: "Paid",
    date: "Dec 06, 2026",
    method: "bKash",
    reference: "TXN9K42A1",
  },
  {
    id: "DEP-2026-11",
    period: "2026-11",
    month: "November 2026",
    amount: 4000,
    status: "Paid",
    date: "Nov 05, 2026",
    method: "City Bank",
    reference: "TXN8P19M7",
  },
  {
    id: "DEP-2026-10",
    period: "2026-10",
    month: "October 2026",
    amount: 4000,
    status: "Paid",
    date: "Oct 08, 2026",
    method: "bKash",
    reference: "TXN7D83Q4",
  },
  {
    id: "DEP-2026-09",
    period: "2026-09",
    month: "September 2026",
    amount: 4000,
    status: "Paid",
    date: "Sep 04, 2026",
    method: "Nagad",
    reference: "TXN6W22C8",
  },
  {
    id: "DEP-2026-08",
    period: "2026-08",
    month: "August 2026",
    amount: 4000,
    status: "Paid",
    date: "Aug 07, 2026",
    method: "City Bank",
    reference: "TXN5R61Z2",
  },
];

export interface InvestmentItem {
  id: string;
  sector: string;
  allocationPct: number;
  amount: string;
  status: "Active" | "Growing" | "Reserve";
  expectedReturn: string;
  note: string;
}

export const PORTFOLIO_INVESTMENTS: InvestmentItem[] = [
  {
    id: "INV-01",
    sector: "Land & Real Estate",
    allocationPct: 42,
    amount: "৳ 24.5L",
    status: "Active",
    expectedReturn: "14–18% / yr",
    note: "Joint plot acquisition in growth corridor",
  },
  {
    id: "INV-02",
    sector: "Trade & Commerce",
    allocationPct: 26,
    amount: "৳ 15.2L",
    status: "Growing",
    expectedReturn: "12–16% / yr",
    note: "Short-cycle wholesale & retail partnerships",
  },
  {
    id: "INV-03",
    sector: "Agro & Fishery",
    allocationPct: 20,
    amount: "৳ 11.6L",
    status: "Active",
    expectedReturn: "11–15% / yr",
    note: "Seasonal farming and sustainable harvest pool",
  },
  {
    id: "INV-04",
    sector: "Liquidity Reserve",
    allocationPct: 12,
    amount: "৳ 7.0L",
    status: "Reserve",
    expectedReturn: "Safe Buffer",
    note: "Emergency & member withdrawal safety fund",
  },
];

export const MONTHLY_GROWTH_BARS = [
  { label: "Jul", value: 46, pool: "৳ 48.2L" },
  { label: "Aug", value: 54, pool: "৳ 50.1L" },
  { label: "Sep", value: 63, pool: "৳ 52.0L" },
  { label: "Oct", value: 72, pool: "৳ 54.4L" },
  { label: "Nov", value: 84, pool: "৳ 56.3L" },
  { label: "Dec", value: 96, pool: "৳ 58.3L" },
];

export function formatBDT(amount: number): string {
  return `৳ ${amount.toLocaleString("en-IN")}`;
}
