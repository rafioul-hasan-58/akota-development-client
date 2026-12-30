import { api } from "./api";
import { paymentTime } from "./payment-calculation";
import type { PaymentMethod } from "./payments";
import type { UserSummary } from "./users";

export type AdmissionPayment = {
  id: string;
  amount: number;
  method: PaymentMethod;
  paidOn: string;
  receivedBy: string;
  receiver: { id: string; name: string } | null;
};
export type Admission = { userId: string; remainingAmount: number; history: AdmissionPayment[] };
export type AdmissionInput = { amount: number; method?: PaymentMethod; paidOn?: string };
export type RecentAdmissionPayment = AdmissionPayment & { member: UserSummary };
const memberPath = (userId: string) => `/admissions/members/${encodeURIComponent(userId)}`;
export const admissionsApi = {
  own: () => api<Admission>("/admissions/me"),
  member: (userId: string) => api<Admission>(memberPath(userId)),
  create: (userId: string, input: AdmissionInput) => api<Admission>(`${memberPath(userId)}/history`, "POST", input),
  update: (userId: string, id: string, input: Partial<AdmissionInput>) => api<Admission>(`${memberPath(userId)}/history/${encodeURIComponent(id)}`, "PATCH", input),
  delete: (userId: string, id: string) => api<Admission>(`${memberPath(userId)}/history/${encodeURIComponent(id)}`, "DELETE"),
};

export const admissionLocalTime = (iso: string) => new Date(Date.parse(iso) + 6 * 60 * 60 * 1000).toISOString().slice(0, 16);

// Only changed fields are sent when correcting a payment; its receiver is server-owned.
export function admissionInput(amountText: string, method: PaymentMethod, localTime: string, remaining: number, original?: AdmissionPayment): Partial<AdmissionInput> {
  const normalized = amountText.trim().replace(/[০-৯]/g, digit => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));
  const amount = Number(normalized);
  if (!/^\d+$/.test(normalized) || !Number.isSafeInteger(amount) || amount <= 0) throw new Error("সঠিক পূর্ণসংখ্যায় টাকার পরিমাণ দিন।");
  if (amount > 29500) throw new Error("একটি পেমেন্ট সর্বোচ্চ ২৯,৫০০ টাকা হতে পারে।");
  if (amount > remaining + (original?.amount ?? 0)) throw new Error("পেমেন্ট বকেয়া টাকার চেয়ে বেশি হতে পারবে না।");
  if (!["CASH", "BKASH", "NOGOD", "BANK"].includes(method)) throw new Error("সঠিক পেমেন্টের মাধ্যম নির্বাচন করুন।");
  const body: Partial<AdmissionInput> = {};
  if (!original || amount !== original.amount) body.amount = amount;
  if (!original || method !== original.method) body.method = method;
  if (original && !localTime) throw new Error("পেমেন্টের তারিখ ও সময় দিন।");
  if (localTime && (!original || localTime !== admissionLocalTime(original.paidOn))) {
    const paidOn = paymentTime(localTime);
    if (!paidOn) throw new Error("সঠিক তারিখ ও সময় দিন।");
    body.paidOn = paidOn.toISOString();
  }
  return body;
}

// No organization-wide admission feed exists yet. Bound requests while combining histories.
// Keep partial failures explicit instead of presenting an incomplete list as an empty one.
export async function recentAdmissions(members: UserSummary[], cancelled: () => boolean = () => false) {
  let next = 0;
  const items: RecentAdmissionPayment[] = [];
  const failed: string[] = [];
  await Promise.all(Array.from({ length: Math.min(4, members.length) }, async () => {
    while (!cancelled()) {
      const member = members[next++];
      if (!member) return;
      try {
        const { data } = await admissionsApi.member(member.id);
        for (const payment of data.history) items.push({ ...payment, member });
      } catch {
        failed.push(member.name);
      }
    }
  }));
  // Mongo ObjectIds are creation-ordered, including payments entered with an older paidOn.
  items.sort((a, b) => b.id.localeCompare(a.id));
  return { items, failed };
}
