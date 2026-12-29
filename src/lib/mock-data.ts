export function dashboardPath() {
  return "/dashboard";
}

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
