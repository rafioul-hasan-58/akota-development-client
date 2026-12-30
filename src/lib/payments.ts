import { api } from './api';

export type PaymentMethod = 'CASH' | 'BKASH' | 'NOGOD' | 'BANK';
export type Payment = {
  id: string; userId: string; year: number; month: number; shares: number;
  amount: number; fine: number; method: PaymentMethod; paidOn: string; receivedBy: string;
};
export type PaymentOverview = {
  user: { id: string; name: string; membershipNumber: string | null; shares: number };
  year: number; sharePrice: number; monthlyAmount: number; totalDeposits: number; totalFund: number;
  paidMonths: number; totalAmount: number; totalFine: number;
  months: { month: number; paid: boolean; payment: Payment | null }[];
};
// The admin Add Payment screen can select the shares snapshotted on this payment.
export type PaymentInput = { userId: string; year: number; months: number[]; method: PaymentMethod; paidOn: string; fine?: number };
export type PaymentPreview = { items: Omit<Payment, 'id' | 'receivedBy'>[]; total: number; sharePrice: number };
export type RecentPayment = Payment & {
  createdAt: string;
  user: { id: string; name: string; membershipNumber: string | null };
};
export type RecentPaymentsPage = { items: RecentPayment[]; total: number; page: number; limit: number; totalPages: number };
export const paymentsApi = {
  recent: (year?: number, page = 1, limit = 20) => api<RecentPaymentsPage>(`/payments/recent?page=${page}&limit=${limit}${year === undefined ? '' : `&year=${year}`}`),
  own: (year: number) => api<PaymentOverview>(`/payments/me?year=${year}`),
  member: (userId: string, year: number) => api<PaymentOverview>(`/payments/members/${encodeURIComponent(userId)}?year=${year}`),
  preview: (body: PaymentInput) => api<PaymentPreview>('/payments/preview', 'POST', body),
  create: (body: PaymentInput) => api<{ payments: Payment[]; total: number }>('/payments', 'POST', body),
  delete: (id: string) => api<Payment>(`/payments/${encodeURIComponent(id)}`, 'DELETE'),
};
export const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
export const bdt = (value: number) => new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(value);
