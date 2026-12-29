export const NOMINEE_RELATIONSHIPS = ["বাবা","মা","স্ত্রী","ভাই","বোন","ছেলে","মেয়ে"] as const;

export const PROFILE_TEXT_FIELDS = [
  { name: "name", label: "আবেদনকারীর নাম (ইংরেজিতে)", section: "আবেদনকারীর তথ্য", required: true, type: "text" },
  { name: "email", label: "ইমেইল", section: "আবেদনকারীর তথ্য", required: true, type: "email" },
  { name: "fatherName", label: "পিতার নাম", section: "আবেদনকারীর তথ্য", type: "text" },
  { name: "motherName", label: "মাতার নাম", section: "আবেদনকারীর তথ্য", type: "text" },
  { name: "occupation", label: "পেশা", section: "আবেদনকারীর তথ্য", type: "text" },
  { name: "mobileNumber", label: "মোবাইল নম্বর", section: "আবেদনকারীর তথ্য", type: "tel" },
  { name: "nationalIdNumber", label: "জাতীয় পরিচয়পত্র নম্বর", section: "আবেদনকারীর তথ্য", type: "text" },
  { name: "permanentAddress", label: "স্থায়ী ঠিকানা", section: "ঠিকানা", type: "textarea" },
  { name: "presentAddress", label: "বর্তমান ঠিকানা", section: "ঠিকানা", type: "textarea" },
  { name: "membershipNumber", label: "সদস্য নম্বর", section: "সদস্যপদ ও শেয়ার", type: "text" },
  { name: "nomineeName", label: "নমিনির নাম", section: "নমিনির তথ্য", type: "text" },
  { name: "nomineeRelationship", label: "নমিনির সঙ্গে সম্পর্ক", section: "নমিনির তথ্য", type: "text" },
  { name: "nomineeMobileNumber", label: "নমিনির মোবাইল নম্বর", section: "নমিনির তথ্য", type: "tel" },
] as const;

type TextKey = (typeof PROFILE_TEXT_FIELDS)[number]["name"];
export type ProfileUpdates = { name: string; email: string } & Record<Exclude<TextKey, "name" | "email">, string | null> & {
  purchasedShareCount: number | null;
  monthlyInstallmentAmount: number | null;
};

export function latinDigits(value: string): string {
  return value.replace(/[০-৯]/g, digit => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));
}

// Decimal string parsing avoids floating point rounding and keeps Prisma Int bounds.
export function parseProfileNumber(value: string, money = false): number | null {
  const text = latinDigits(value.trim());
  if (!text) return null;
  if (!(money ? /^\d+(\.\d{1,2})?$/ : /^\d+$/).test(text)) throw new Error("সঠিক অঋণাত্মক সংখ্যা লিখুন। টাকার ক্ষেত্রে সর্বোচ্চ দুই ঘর দশমিক ব্যবহার করুন।");
  const [whole, fraction = ""] = text.split(".");
  const result = money ? Number(whole) * 100 + Number(fraction.padEnd(2, "0")) : Number(whole);
  if (!Number.isSafeInteger(result) || result > 2147483647) throw new Error("সংখ্যাটি সংরক্ষণের সীমা অতিক্রম করেছে।");
  return result;
}

export function validProfile(updates: ProfileUpdates): boolean {
  return !!updates.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email.trim()) &&
    [updates.purchasedShareCount, updates.monthlyInstallmentAmount].every(value => value === null || (Number.isInteger(value) && value >= 0 && value <= 2147483647));
}

export function profilePatch(data: FormData, original: Partial<ProfileUpdates>, admin = false): Partial<Omit<ProfileUpdates, "email">> {
  const patch: Partial<Omit<ProfileUpdates, "email">> = {};
  for (const field of PROFILE_TEXT_FIELDS) {
    if (field.name === "email" || (!admin && field.name === "membershipNumber") || !data.has(field.name)) continue;
    const raw = String(data.get(field.name) ?? "").trim();
    const value = ["mobileNumber", "nomineeMobileNumber", "nationalIdNumber"].includes(field.name) ? latinDigits(raw) : raw;
    const normalized = value || null;
    if (normalized === (original[field.name] ?? null)) continue;
    const max = field.type === "textarea" ? 500 : field.name === "membershipNumber" ? 50 : 100;
    if (field.name === "name" && value.length < 2) throw new Error("নাম অন্তত ২ অক্ষরের হতে হবে।");
    if (value.length > max) throw new Error(`${field.label}: সর্বোচ্চ ${max} অক্ষর লিখুন।`);
    if (value && field.type === "tel" && !/^\+?\d{7,15}$/.test(value)) throw new Error(`${field.label}: ৭–১৫টি সংখ্যা লিখুন; শুরুতে + থাকতে পারে।`);
    if (value && field.name === "nationalIdNumber" && !/^(\d{10}|\d{13}|\d{17})$/.test(value)) throw new Error("জাতীয় পরিচয়পত্র নম্বর ১০, ১৩ বা ১৭ সংখ্যার হতে হবে।");
    if (field.name === "name") patch.name = value;
    else patch[field.name] = normalized;
  }
  if (admin) {
    if (data.has("purchasedShareCount")) {
      const value = parseProfileNumber(String(data.get("purchasedShareCount") ?? ""));
      if (value !== (original.purchasedShareCount ?? null)) patch.purchasedShareCount = value;
    }
    if (data.has("monthlyInstallmentAmount")) {
      const value = parseProfileNumber(String(data.get("monthlyInstallmentAmount") ?? ""), true);
      if (value !== (original.monthlyInstallmentAmount ?? null)) patch.monthlyInstallmentAmount = value;
    }
  }
  return patch;
}
