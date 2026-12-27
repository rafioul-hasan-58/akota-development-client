export const statusLabels: Record<string, string> = {
  Paid: "পরিশোধিত", Upcoming: "আসন্ন", Pending: "অপেক্ষমাণ", Active: "সক্রিয়",
  Approved: "অনুমোদিত", Rejected: "প্রত্যাখ্যাত", Growing: "বর্ধনশীল", Reserve: "সংরক্ষিত", "No record": "তথ্য নেই",
};
export const formatNumber = (value: number | string) => String(value).replace(/\d/g, digit => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
export function displayStatus(value: string) { return statusLabels[value] ?? value; }
export function displayDate(value?: string) {
  if (!value) return "দেওয়া হয়নি";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("bn-BD", { year: "numeric", month: "long", day: "numeric" });
}
