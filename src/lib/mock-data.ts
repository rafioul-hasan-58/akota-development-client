import type { ProfileUpdates } from "./profile";
export type AccountRole = "user" | "admin";

export function dashboardPath() {
  return "/dashboard";
}

export interface DemoMember extends Partial<ProfileUpdates> {
  createdAt?: string;
  updatedAt?: string;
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
  role: "সক্রিয় শেয়ারহোল্ডার",
  phone: "+880 17XX-XXXXXX",
  email: "member@akotagroup.org",
  memberSince: "জানুয়ারি ২০২৪",
  shares: 2,
  monthlyInstallment: 4000,
  totalDeposited: 144000,
  estimatedProfit: 24800,
  currentMonthPaid: true,
  nextDueDate: "১০ জানুয়ারি ২০২৭",
  nominee: "পারিবারিক নমিনি (১০০%)",
  mobileNumber: "+880 17XX-XXXXXX",
  nomineeName: "পারিবারিক নমিনি",
  purchasedShareCount: 2,
  monthlyInstallmentAmount: 400000,
  membershipNumber: "AKG-2024-018",
};

export const DEMO_ADMIN: DemoMember = {
  ...DEMO_MEMBER,
  id: "AKG-ADMIN-001",
  name: "Akota Administrator",
  membershipNumber: "AKG-ADMIN-001",
  role: "প্রশাসক",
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
    month: "জানুয়ারি ২০২৭",
    amount: 4000,
    status: "Upcoming",
    date: "শেষ সময় ১০ জানুয়ারি ২০২৭",
    method: "বিকাশ / ব্যাংক",
    reference: "Pending",
  },
  {
    id: "DEP-2026-12",
    period: "2026-12",
    month: "ডিসেম্বর ২০২৬",
    amount: 4000,
    status: "Paid",
    date: "৬ ডিসেম্বর ২০২৬",
    method: "বিকাশ",
    reference: "TXN9K42A1",
  },
  {
    id: "DEP-2026-11",
    period: "2026-11",
    month: "নভেম্বর ২০২৬",
    amount: 4000,
    status: "Paid",
    date: "৫ নভেম্বর ২০২৬",
    method: "সিটি ব্যাংক",
    reference: "TXN8P19M7",
  },
  {
    id: "DEP-2026-10",
    period: "2026-10",
    month: "অক্টোবর ২০২৬",
    amount: 4000,
    status: "Paid",
    date: "৮ অক্টোবর ২০২৬",
    method: "বিকাশ",
    reference: "TXN7D83Q4",
  },
  {
    id: "DEP-2026-09",
    period: "2026-09",
    month: "সেপ্টেম্বর ২০২৬",
    amount: 4000,
    status: "Paid",
    date: "৪ সেপ্টেম্বর ২০২৬",
    method: "নগদ",
    reference: "TXN6W22C8",
  },
  {
    id: "DEP-2026-08",
    period: "2026-08",
    month: "আগস্ট ২০২৬",
    amount: 4000,
    status: "Paid",
    date: "৭ আগস্ট ২০২৬",
    method: "সিটি ব্যাংক",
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
    sector: "জমি ও আবাসন",
    allocationPct: 42,
    amount: "৳ ২৪.৫ লাখ",
    status: "Active",
    expectedReturn: "১৪–১৮% / বছর",
    note: "উন্নয়নশীল এলাকায় যৌথভাবে জমি ক্রয়",
  },
  {
    id: "INV-02",
    sector: "ব্যবসা ও বাণিজ্য",
    allocationPct: 26,
    amount: "৳ ১৫.২ লাখ",
    status: "Growing",
    expectedReturn: "১২–১৬% / বছর",
    note: "স্বল্পমেয়াদি পাইকারি ও খুচরা ব্যবসায় অংশীদারত্ব",
  },
  {
    id: "INV-03",
    sector: "কৃষি ও মৎস্য",
    allocationPct: 20,
    amount: "৳ ১১.৬ লাখ",
    status: "Active",
    expectedReturn: "১১–১৫% / বছর",
    note: "মৌসুমি চাষাবাদ ও টেকসই উৎপাদন",
  },
  {
    id: "INV-04",
    sector: "সংরক্ষিত তহবিল",
    allocationPct: 12,
    amount: "৳ ৭.০ লাখ",
    status: "Reserve",
    expectedReturn: "সংরক্ষিত অর্থ",
    note: "জরুরি প্রয়োজন ও সদস্যদের উত্তোলনের তহবিল",
  },
];

export const MONTHLY_GROWTH_BARS = [
  { label: "জুলাই", value: 46, pool: "৳ ৪৮.২ লাখ" },
  { label: "আগস্ট", value: 54, pool: "৳ ৫০.১ লাখ" },
  { label: "সেপ্টেম্বর", value: 63, pool: "৳ ৫২.০ লাখ" },
  { label: "অক্টোবর", value: 72, pool: "৳ ৫৪.৪ লাখ" },
  { label: "নভেম্বর", value: 84, pool: "৳ ৫৬.৩ লাখ" },
  { label: "ডিসেম্বর", value: 96, pool: "৳ ৫৮.৩ লাখ" },
];

export function formatBDT(amount: number | null | undefined): string {
  if (amount == null || !Number.isFinite(amount)) return "দেওয়া হয়নি";
  return `৳ ${amount.toLocaleString("bn-BD", { maximumFractionDigits: 2 })}`;
}
